import React, { useState } from 'react';
import { useEditorState } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import {
  Link45deg,
  ListOl,
  ListUl,
  Quote,
  TypeBold,
  TypeH2,
  TypeH3,
  TypeItalic,
} from 'react-bootstrap-icons';
import EditorButton from './EditorButton';
import UrlInput from './UrlInput';

const BUTTONS = [
  {
    label: 'Bold',
    icon: TypeBold,
    isActive: (editor) => editor.isActive('bold'),
    run: (chain) => chain.toggleBold(),
  },
  {
    label: 'Italic',
    icon: TypeItalic,
    isActive: (editor) => editor.isActive('italic'),
    run: (chain) => chain.toggleItalic(),
  },
  {
    label: 'Large heading',
    icon: TypeH2,
    isActive: (editor) => editor.isActive('heading', { level: 2 }),
    run: (chain) => chain.toggleHeading({ level: 2 }),
  },
  {
    label: 'Small heading',
    icon: TypeH3,
    isActive: (editor) => editor.isActive('heading', { level: 3 }),
    run: (chain) => chain.toggleHeading({ level: 3 }),
  },
  {
    label: 'Quote',
    icon: Quote,
    isActive: (editor) => editor.isActive('blockquote'),
    run: (chain) => chain.toggleBlockquote(),
  },
  {
    label: 'List',
    icon: ListUl,
    isActive: (editor) => editor.isActive('bulletList'),
    run: (chain) => chain.toggleBulletList(),
  },
  {
    label: 'Numbered list',
    icon: ListOl,
    isActive: (editor) => editor.isActive('orderedList'),
    run: (chain) => chain.toggleOrderedList(),
  },
];

const hasTextSelected = ({ editor, state }) =>
  !state.selection.empty &&
  !editor.isActive('codeBlock') &&
  state.doc.textBetween(state.selection.from, state.selection.to).trim() !== '';

// The toolbar above selected text
const FormatMenu = ({ editor }) => {
  const [isAddingLink, setAddingLink] = useState(false);
  const { active, href } = useEditorState({
    editor,
    selector: ({ editor }) => ({
      active: BUTTONS.map((button) => button.isActive(editor)),
      href: editor.getAttributes('link').href,
    }),
  });

  const toggleLink = () => {
    if (href) editor.chain().focus().unsetLink().run();
    else setAddingLink(true);
  };

  const addLink = (url) => {
    // "example.com" means "https://example.com"
    const address = /^[a-z]+:/i.test(url) ? url : `https://${url}`;
    return (
      url !== '' && editor.chain().focus().setLink({ href: address }).run()
    );
  };

  return (
    <BubbleMenu
      editor={editor}
      shouldShow={hasTextSelected}
      options={{ placement: 'top', onHide: () => setAddingLink(false) }}
      className="format-menu"
    >
      {isAddingLink ? (
        <UrlInput
          label="Paste a link and press Enter"
          onSubmit={addLink}
          onClose={() => setAddingLink(false)}
        />
      ) : (
        <>
          {BUTTONS.map(({ label, icon, run }, index) => (
            <EditorButton
              key={label}
              label={label}
              icon={icon}
              active={active[index]}
              onClick={() => run(editor.chain().focus()).run()}
            />
          ))}
          <EditorButton
            label={href ? 'Remove link' : 'Link'}
            icon={Link45deg}
            active={Boolean(href)}
            onClick={toggleLink}
          />
        </>
      )}
    </BubbleMenu>
  );
};

export default FormatMenu;
