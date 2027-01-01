import { TextSelection } from '@tiptap/pm/state';

const isEmptyLine = (node) =>
  node?.type.name === 'paragraph' && node.content.size === 0;

// True when the cursor is on an empty line, outside lists and quotes
export const isOnEmptyLine = ({ selection }) =>
  selection.empty &&
  selection.$from.depth === 1 &&
  isEmptyLine(selection.$from.parent);

export const endsWithEmptyLine = ({ doc }) => isEmptyLine(doc.lastChild);

// Puts the cursor on an empty line at this position, adding one if needed
const goToEmptyLine = (tr, pos) => {
  if (!isEmptyLine(tr.doc.nodeAt(pos))) {
    tr.insert(pos, tr.doc.type.schema.nodes.paragraph.create());
  }
  tr.setSelection(TextSelection.create(tr.doc, pos + 1)).scrollIntoView();
  return true;
};

// For editor.chain().command(...)
export const goToLastLine = ({ tr }) => {
  const { lastChild, content } = tr.doc;
  return goToEmptyLine(
    tr,
    isEmptyLine(lastChild) ? content.size - lastChild.nodeSize : content.size,
  );
};

// Chrome remembers where the cursor was before the block was added, and would
// put the next letters there. Setting the cursor again makes it look afresh.
const refreshCursor = (editor) =>
  requestAnimationFrame(() => {
    const selection = window.getSelection();
    const { anchorNode, anchorOffset } = selection;
    if (editor.isDestroyed || !editor.view.dom.contains(anchorNode)) return;
    selection.removeAllRanges();
    selection.collapse(anchorNode, anchorOffset);
  });

// Adds an image, video or divider: in place of the current line if it is
// empty, otherwise after it. Writing then continues on the line below.
export const insertBlock = (editor, block) => {
  const isInserted = editor
    .chain()
    .focus()
    .command(({ tr }) => {
      const { $from, to } = tr.selection;
      const node = tr.doc.type.schema.nodeFromJSON(block);
      let start = $from.depth > 0 ? $from.after(1) : to;
      const end = start;
      if (isOnEmptyLine(tr)) start = $from.before(1);
      tr.replaceWith(start, end, node);
      return goToEmptyLine(tr, start + node.nodeSize);
    })
    .run();
  refreshCursor(editor);
  return isInserted;
};
