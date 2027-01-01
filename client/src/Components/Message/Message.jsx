import React from 'react';
import { Alert } from 'reactstrap';

const getStyle = ({ message, error }) =>
  message.msgError || error ? 'danger' : 'light border-dark';

const Message = ({ message, error }) => {
  if (!message) {
    return null;
  }
  return (
    <>
      {error && message?.length === 0 ? null : (
        <Alert
          color={getStyle({ message, error })}
          className="text-center font-weight-bold shadow"
        >
          {message.msgBody || message}
        </Alert>
      )}
    </>
  );
};

export default Message;
