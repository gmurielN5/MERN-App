import React, { useRef, useState } from 'react';
import { Tooltip as BaseTooltip } from 'reactstrap';

// Shows a short label when its children are hovered or focused:
// <Tooltip text="Home"><House /></Tooltip>
const Tooltip = ({ text, placement = 'right', children }) => {
  const [isOpen, setOpen] = useState(false);
  const target = useRef(null);
  const show = () => setOpen(true);
  const hide = () => setOpen(false);

  return (
    <>
      <span
        ref={target}
        className="d-inline-block"
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        // A click can make the button disappear, leaving the label behind
        onClick={hide}
      >
        {children}
      </span>
      <BaseTooltip
        target={target}
        placement={placement}
        isOpen={isOpen}
        trigger="manual"
      >
        {text}
      </BaseTooltip>
    </>
  );
};

export default Tooltip;
