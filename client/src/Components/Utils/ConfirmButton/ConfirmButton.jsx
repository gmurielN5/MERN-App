import React, { useState } from 'react';
import {
  Button,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from 'reactstrap';

// A button that asks before doing something that can't be undone.
// Other props, such as color and className, go to the button.
const ConfirmButton = ({
  title,
  text,
  confirmLabel,
  onConfirm,
  children,
  ...props
}) => {
  const [isOpen, setOpen] = useState(false);
  const close = () => setOpen(false);

  const handleConfirm = () => {
    close();
    onConfirm();
  };

  return (
    <>
      <Button {...props} type="button" onClick={() => setOpen(true)}>
        {children}
      </Button>
      <Modal isOpen={isOpen} toggle={close} centered labelledBy="confirm-title">
        <ModalHeader id="confirm-title" toggle={close}>
          {title}
        </ModalHeader>
        <ModalBody>{text}</ModalBody>
        <ModalFooter>
          <Button color="light" onClick={close}>
            Cancel
          </Button>
          <Button color="danger" onClick={handleConfirm}>
            {confirmLabel}
          </Button>
        </ModalFooter>
      </Modal>
    </>
  );
};

export default ConfirmButton;
