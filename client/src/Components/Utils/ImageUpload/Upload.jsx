import React from 'react';

import { Col, Input, Label } from 'reactstrap';
import { IMAGE_TYPES } from '../../../util';

const ImageUpload = ({ text, handleFileChange }) => {
  return (
    <Col className="d-flex justify-content-end align-items-start p-0">
      <Label for="file-upload" className="btn btn-light mt-2">
        {text}
      </Label>
      <Input
        type="file"
        name="file"
        id="file-upload"
        accept={IMAGE_TYPES.join()}
        onChange={handleFileChange}
        placeholder="upload image"
      />
    </Col>
  );
};

export default ImageUpload;
