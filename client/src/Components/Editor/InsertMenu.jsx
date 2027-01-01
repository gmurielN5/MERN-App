import React, { useEffect, useRef, useState } from 'react';
import { useEditorState } from '@tiptap/react';
import { getEmbedUrlFromYoutubeUrl } from '@tiptap/extension-youtube';
import { FloatingMenu } from '@tiptap/react/menus';
import {
  CodeSlash,
  Hr,
  Image,
  PlayBtn,
  PlusLg,
  XLg,
} from 'react-bootstrap-icons';
import EditorButton from './EditorButton';
import UrlInput from './UrlInput';
import {
  endsWithEmptyLine,
  goToLastLine,
  insertBlock,
  isOnEmptyLine,
} from './commands';
import { IMAGE_TYPES } from '../../util';

const OPTIONS = { placement: 'left', offset: 8, flip: false, shift: false };

// A channel or search page is on YouTube too, but has nothing to play
const isYoutubeVideo = (url) => Boolean(getEmbedUrlFromYoutubeUrl({ url }));

const ADD_LABEL = 'Add an image, video or code';

// The "+" button next to an empty line. When the cursor is somewhere else, it
// waits at the end of the article, so there is always a way to add a block.
const InsertMenu = ({ editor, onImage }) => {
  const [isOpen, setOpen] = useState(false);
  const [isAddingVideo, setAddingVideo] = useState(false);
  const fileInput = useRef(null);
  const { isAtCursor, isLastLineEmpty } = useEditorState({
    editor,
    selector: ({ editor }) => ({
      isAtCursor: editor.isFocused && isOnEmptyLine(editor.state),
      isLastLineEmpty: endsWithEmptyLine(editor.state),
    }),
  });

  const close = () => {
    setOpen(false);
    setAddingVideo(false);
  };

  // Moving to another line or typing closes the menu
  useEffect(() => {
    editor.on('selectionUpdate', close);
    return () => editor.off('selectionUpdate', close);
  }, [editor]);

  const openAtEnd = () => {
    editor.chain().focus().command(goToLastLine).run();
    setOpen(true);
  };

  const handleFile = (e) => {
    const [file] = e.target.files;
    e.target.value = ''; // so the same file can be chosen again
    close();
    if (file) onImage(file);
  };

  return (
    <>
      {/* Outside the menu, which disappears while the file window is open */}
      <input
        ref={fileInput}
        type="file"
        accept={IMAGE_TYPES.join()}
        aria-label="Image for the article"
        className="d-none"
        onChange={handleFile}
      />
      {isAtCursor || isOpen ? null : (
        <div className={`insert-at-end ${isLastLineEmpty ? 'same-line' : ''}`}>
          <EditorButton
            label={ADD_LABEL}
            icon={PlusLg}
            className="round"
            onClick={openAtEnd}
          />
        </div>
      )}
      <FloatingMenu
        editor={editor}
        shouldShow={({ view, state }) =>
          view.hasFocus() && isOnEmptyLine(state)
        }
        options={OPTIONS}
        updateDelay={0}
        className="insert-menu"
      >
        <EditorButton
          label={isOpen ? 'Close menu' : ADD_LABEL}
          icon={isOpen ? XLg : PlusLg}
          className="round"
          onClick={() => (isOpen ? close() : setOpen(true))}
        />
        {isOpen ? (
          <div className="insert-items">
            {isAddingVideo ? (
              <UrlInput
                label="Paste a YouTube link and press Enter"
                onSubmit={(src) =>
                  isYoutubeVideo(src) &&
                  insertBlock(editor, { type: 'youtube', attrs: { src } })
                }
                onClose={close}
              />
            ) : (
              <>
                <EditorButton
                  label="Image"
                  icon={Image}
                  className="round"
                  onClick={() => fileInput.current.click()}
                />
                <EditorButton
                  label="YouTube video"
                  icon={PlayBtn}
                  className="round"
                  onClick={() => setAddingVideo(true)}
                />
                <EditorButton
                  label="Code block"
                  icon={CodeSlash}
                  className="round"
                  onClick={() => {
                    editor.chain().focus().setCodeBlock().run();
                    close();
                  }}
                />
                <EditorButton
                  label="Divider"
                  icon={Hr}
                  className="round"
                  onClick={() => {
                    insertBlock(editor, { type: 'horizontalRule' });
                    close();
                  }}
                />
              </>
            )}
          </div>
        ) : null}
      </FloatingMenu>
    </>
  );
};

export default InsertMenu;
