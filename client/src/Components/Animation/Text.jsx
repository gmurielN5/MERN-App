import React from 'react';

// The same words twice, slightly offset, like a misaligned print
export const Text = ({ children }) => {
  return (
    <>
      <h2 className="name">{children}</h2>
      <h2 className="name blue">{children}</h2>
    </>
  );
};
