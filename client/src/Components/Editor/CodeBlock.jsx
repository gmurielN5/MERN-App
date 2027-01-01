import React from 'react';
import {
  NodeViewContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
} from '@tiptap/react';
import TiptapCodeBlock from '@tiptap/extension-code-block';
import { XLg } from 'react-bootstrap-icons';
import EditorButton from './EditorButton';

const CodeBlockView = ({ editor, node, getPos }) => {
  // Each line of code becomes a normal paragraph
  const turnIntoText = () => {
    const from = getPos();
    const paragraphs = node.textContent.split('\n').map((line) => ({
      type: 'paragraph',
      content: line ? [{ type: 'text', text: line }] : [],
    }));
    editor
      .chain()
      .insertContentAt({ from, to: from + node.nodeSize }, paragraphs)
      .focus(from + 1)
      .run();
  };

  return (
    <NodeViewWrapper className="code-block">
      <pre>
        {node.textContent === '' ? (
          <span className="code-hint" contentEditable={false}>
            Write some code…
          </span>
        ) : null}
        <NodeViewContent as="code" />
      </pre>
      <div className="code-remove" contentEditable={false}>
        <EditorButton
          label="Turn back into text"
          icon={XLg}
          onClick={turnIntoText}
        />
      </div>
    </NodeViewWrapper>
  );
};

// A code block with a button to go back to normal text
const CodeBlock = TiptapCodeBlock.extend({
  addNodeView() {
    return ReactNodeViewRenderer(CodeBlockView);
  },
});

export default CodeBlock;
