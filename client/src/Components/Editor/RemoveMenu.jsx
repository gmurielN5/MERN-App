import React from 'react';
import { BubbleMenu } from '@tiptap/react/menus';
import { Trash } from 'react-bootstrap-icons';
import EditorButton from './EditorButton';

const isBlockSelected = ({ state }) =>
  ['image', 'youtube', 'horizontalRule'].includes(
    state.selection.node?.type.name,
  );

// Appears above a selected image, video or divider
const RemoveMenu = ({ editor }) => (
  <BubbleMenu
    editor={editor}
    pluginKey="removeMenu"
    shouldShow={isBlockSelected}
    className="format-menu"
  >
    <EditorButton
      label="Remove"
      icon={Trash}
      onClick={() => editor.chain().focus().deleteSelection().run()}
    />
  </BubbleMenu>
);

export default RemoveMenu;
