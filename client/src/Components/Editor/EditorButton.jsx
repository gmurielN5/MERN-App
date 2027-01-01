import React from 'react';
import Tooltip from '../Utils/Tooltip/Tooltip';

// An icon button for the editor menus
const EditorButton = ({
  label,
  icon: Icon,
  active,
  onClick,
  className = '',
}) => (
  <Tooltip text={label} placement="top">
    <button
      type="button"
      className={`editor-button ${className}`}
      aria-label={label}
      aria-pressed={active}
      // Keep the cursor and the selected text in the editor
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      <Icon size={18} />
    </button>
  </Tooltip>
);

export default EditorButton;
