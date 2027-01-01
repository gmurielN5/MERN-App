import React, { useRef } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Youtube from '@tiptap/extension-youtube';
import { Placeholder } from '@tiptap/extensions';
import CodeBlock from './CodeBlock';
import FormatMenu from './FormatMenu';
import InsertMenu from './InsertMenu';
import RemoveMenu from './RemoveMenu';
import { goToLastLine, insertBlock } from './commands';

// What writers can add. The server removes anything else from the HTML, so
// keep this in step with server/utils/articleBody.js
const EXTENSIONS = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    link: { openOnClick: false },
    codeBlock: false, // replaced by ours
  }),
  CodeBlock,
  Image,
  Youtube.configure({ nocookie: true }),
  Placeholder.configure({
    // Code blocks have their own hint
    placeholder: ({ node }) =>
      node.type.name === 'codeBlock' ? '' : 'Tell your story…',
  }),
];

// Plain text from before the editor existed: an empty line starts a paragraph
const fromPlainText = (text) => ({
  type: 'doc',
  content: text.split(/\r?\n\s*\n/).map((paragraph) => ({
    type: 'paragraph',
    content: paragraph
      .split(/\r?\n/)
      .flatMap((line, index) => [
        ...(index > 0 ? [{ type: 'hardBreak' }] : []),
        ...(line ? [{ type: 'text', text: line }] : []),
      ]),
  })),
});

const initialContent = (article) => {
  if (!article?.body) return '';
  return article.bodyText === undefined
    ? fromPlainText(article.body)
    : article.body;
};

// The editor adds an empty last line by itself: that is not a change
const withoutLastLine = (html) => html.replace(/(<p><\/p>)+$/, '');

const imagesIn = (data) =>
  [...(data?.files ?? [])].filter((file) => file.type.startsWith('image/'));

// `onChange` receives the HTML. `uploadImage` returns the address of the
// uploaded file, or nothing when the upload failed.
const RichTextEditor = ({ article, onChange, uploadImage }) => {
  const lastText = useRef('');
  const editor = useEditor({
    extensions: EXTENSIONS,
    content: initialContent(article),
    editorProps: {
      attributes: {
        class: 'rich-text',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': 'Story',
      },
      handlePaste: (view, event) => {
        // Text copied from a page or document can include a picture of itself
        if (event.clipboardData?.types.includes('text/html')) return false;
        return addImages(imagesIn(event.clipboardData));
      },
      handleDrop: (view, event, slice, isMovingContent) => {
        if (isMovingContent) return false;
        const images = imagesIn(event.dataTransfer);
        const target = view.posAtCoords({
          left: event.clientX,
          top: event.clientY,
        });
        if (images.length && target) {
          editor.commands.setTextSelection(target.pos);
        }
        return addImages(images);
      },
    },
    onCreate: ({ editor }) => {
      lastText.current = withoutLastLine(editor.getHTML());
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      if (withoutLastLine(html) === lastText.current) return;
      lastText.current = withoutLastLine(html);
      onChange(html);
    },
  });

  const addImage = async (file) => {
    const src = await uploadImage(file);
    if (src && !editor.isDestroyed) {
      insertBlock(editor, { type: 'image', attrs: { src, alt: '' } });
    }
  };

  // Returns true when there is something to add, so the editor does nothing else
  const addImages = (files) => {
    files.reduce(
      (previous, file) => previous.then(() => addImage(file)),
      Promise.resolve(),
    );
    return files.length > 0;
  };

  // The empty space under the text continues the article
  const handleMouseDown = (e) => {
    if (e.target !== e.currentTarget) return;
    e.preventDefault();
    editor.chain().focus().command(goToLastLine).run();
  };

  return (
    <div className="editor" onMouseDown={handleMouseDown}>
      <div className="position-relative">
        <EditorContent editor={editor} />
        <InsertMenu editor={editor} onImage={addImage} />
        <FormatMenu editor={editor} />
        <RemoveMenu editor={editor} />
      </div>
    </div>
  );
};

export default RichTextEditor;
