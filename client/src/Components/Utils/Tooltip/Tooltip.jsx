import React, { useRef } from 'react';
import { UncontrolledTooltip } from 'reactstrap';

// Shows a short label when its children are hovered or focused:
// <Tooltip text="Home"><House /></Tooltip>
const Tooltip = ({ text, placement = 'right', children }) => {
  const target = useRef(null);

  return (
    <>
      <span ref={target} className="d-inline-block">
        {children}
      </span>
      <UncontrolledTooltip target={target} placement={placement}>
        {text}
      </UncontrolledTooltip>
    </>
  );
};

export default Tooltip;
