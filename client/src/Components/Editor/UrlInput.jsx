import React, { useState } from 'react';

// Asks for an address inside an editor menu. `onSubmit` returns false when the
// address can't be used. It is not a <form>: the editor is already inside one.
const UrlInput = ({ label, initialValue = '', onSubmit, onClose }) => {
  const [url, setUrl] = useState(initialValue);
  const [isInvalid, setInvalid] = useState(false);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'Enter') {
      e.preventDefault();
      if (onSubmit(url.trim()) === false) setInvalid(true);
      else onClose();
    }
  };

  return (
    <input
      autoFocus
      type="url"
      className="editor-url"
      aria-label={label}
      aria-invalid={isInvalid}
      placeholder={label}
      value={url}
      onChange={(e) => {
        setUrl(e.target.value);
        setInvalid(false);
      }}
      onKeyDown={handleKeyDown}
    />
  );
};

export default UrlInput;
