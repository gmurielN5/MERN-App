import React, { useState, useContext, useRef } from 'react';
import {
  Container,
  Row,
  Col,
  Form,
  FormGroup,
  Label,
  Input,
  Button,
} from 'reactstrap';
import { AuthContext } from '../Context/AuthContext';
import { updateProfile, deleteUser } from '../Services/UserService';
import { getImageProblem, removeToken } from '../util';
import Editable from '../Components/Utils/FormGrid/Editable';
import ImageUpload from '../Components/Utils/ImageUpload/Upload';
import ConfirmButton from '../Components/Utils/ConfirmButton/ConfirmButton';
import { usePageTitle } from '../Components/Utils/usePageTitle';

const Settings = () => {
  usePageTitle('Settings');
  const { store, dispatch, setIsAuthenticated } =
    useContext(AuthContext);
  const { user } = store;

  const [update, setUpdate] = useState({
    username: user.username || '',
    about: user.about || '',
  });
  const [fileData, setFileData] = useState();
  const [fileError, setFileError] = useState('');
  const [imgpreview, setImgpreview] = useState('');
  const inputRef = useRef({});

  const handleChange = (e) => {
    setUpdate({ ...update, [e.target.name]: e.target.value });
  };

  // avatar image
  const handleFileChange = ({ target }) => {
    const [file] = target.files;
    if (!file) return; // the file window was cancelled
    const problem = getImageProblem(file);
    setFileError(problem);
    if (problem) return;
    setFileData(file);
    const reader = new FileReader();
    reader.onload = () => {
      setImgpreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const formdata = new FormData();
    if (fileData) formdata.append('avatar', fileData);
    formdata.append('username', update.username);
    formdata.append('about', update.about);
    updateProfile(user._id, formdata, dispatch);
  };

  const handleDeleteUser = (id) => {
    deleteUser(id, dispatch).then((response) => {
      if (!response) return;
      removeToken('token');
      setIsAuthenticated(false);
    });
  };

  return (
    <>
      <Container className="medium">
        <Row className="py-4">
          <h3 className="text-center">About You</h3>
        </Row>
        <Row>
          <Form onSubmit={onSubmit} className="p-4">
            <FormGroup className="py-2">
              <Editable
                text={update.username}
                placeholder={
                  !update.username
                    ? 'Enter a username'
                    : update.username
                }
                childRef={inputRef}
                type="input"
                label="Your username appears on your Profile page and with your stories."
                className="formtext p-0"
              >
                <Input
                  ref={inputRef}
                  type="text"
                  name="username"
                  aria-label="Username"
                  className="formtext p-0"
                  placeholder={
                    !update.username
                      ? 'Enter a username'
                      : update.username
                  }
                  value={update.username}
                  onChange={handleChange}
                />
              </Editable>
            </FormGroup>

            <FormGroup className="py-2">
              <Editable
                text={update.about}
                placeholder={
                  !update.about ? 'Add a Bio' : update.about
                }
                childRef={inputRef}
                type="input"
                label="Your bio appears on your Profile page. Max 160 characters."
                className="formtext p-0"
              >
                <Input
                  type="textarea"
                  maxLength={160}
                  ref={inputRef}
                  name="about"
                  aria-label="Bio"
                  className="formtext p-0"
                  value={update.about}
                  placeholder={
                    !update.about ? 'Add a Bio' : update.about
                  }
                  onChange={handleChange}
                />
              </Editable>
            </FormGroup>

            <FormGroup className="py-2">
              <Row className="m-0">
                <Col sm md={8} className="d-flex flex-column p-0">
                  <Label for="avatar" className="formtext">
                    Photo
                  </Label>
                  <span className="text-muted">
                    Your photo appears on your Profile page and with
                    your stories. JPG, PNG, GIF, WebP or AVIF, up to 10 MB.
                  </span>
                  {fileError ? (
                    <span className="text-danger" role="alert">
                      {fileError}
                    </span>
                  ) : null}
                </Col>

                {imgpreview ? (
                  <Col>
                    <img
                      src={imgpreview}
                      alt="preview"
                      className="avatar rounded-circle"
                    />
                  </Col>
                ) : user.avatar ? (
                  <Col>
                    <img
                      src={user.avatar}
                      alt="avatar"
                      className="avatar rounded-circle"
                    />
                  </Col>
                ) : null}

                <ImageUpload
                  handleFileChange={handleFileChange}
                  text="Edit"
                />
              </Row>
            </FormGroup>
            <Row className="text-center pt-4">
              <Col>
                <Button color="dark" type="submit">
                  Save
                </Button>
              </Col>
            </Row>
          </Form>
        </Row>
      </Container>
      <Container className="medium p-4">
        <Row className="py-4">
          <h3 className="text-center">Account</h3>
        </Row>
        <Row className="p-4">
          <Col sm md={8} className="d-flex flex-column p-0">
            <Label className="formtext">Delete Account</Label>
            <span>
              Permanently delete your account and all of your content.
            </span>
          </Col>
          <Col className="text-end p-0">
            <ConfirmButton
              color="danger"
              className="mt-2"
              title="Delete your account?"
              text="Your account and all of your stories will be deleted. This can't be undone."
              confirmLabel="Delete account"
              onConfirm={() => handleDeleteUser(user._id)}
            >
              Delete
            </ConfirmButton>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default Settings;
