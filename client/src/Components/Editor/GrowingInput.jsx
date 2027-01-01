import React, { useLayoutEffect, useRef } from 'react';

// A text field that looks like the final text and grows with it
const GrowingInput = ({ label, value, onChange, className }) => {
  const input = useRef(null);

  useLayoutEffect(() => {
    const resize = () => {
      input.current.style.height = 'auto';
      input.current.style.height = `${input.current.scrollHeight}px`;
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [value]);

  return (
    <textarea
      ref={input}
      rows={1}
      className={`growing-input ${className}`}
      aria-label={label}
      placeholder={label}
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\r?\n/g, ' '))}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.preventDefault(); // titles are one paragraph
      }}
    />
  );
};

export default GrowingInput;
