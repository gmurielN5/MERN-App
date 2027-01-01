import React, { useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Container, Form } from 'reactstrap';
import { AuthContext } from '../../../Context/AuthContext';
import {
  addPost,
  updatePost,
  uploadImage,
} from '../../../Services/ContentService';
import GrowingInput from '../../Editor/GrowingInput';
import RichTextEditor from '../../Editor/RichTextEditor';

//get topic list for article category

// Writes a new article, or edits the given one
const ArticleForm = ({ article, onSaved, onCancel }) => {
  const { store, dispatch } = useContext(AuthContext);
  const [title, setTitle] = useState(article?.title ?? '');
  const [subtitle, setSubtitle] = useState(article?.subtitle ?? '');
  const [cover, setCover] = useState(null); // { file, preview }
  const [progress, setProgress] = useState(''); // what we are waiting for
  const [error, setError] = useState('');
  const body = useRef(); // stays undefined until the text changes
  const coverInput = useRef(null);
  const navigate = useNavigate();

  const hasTitle = title.trim() !== ''; // needed to publish
  const isDraft = article?.status !== 'Published';
  const coverSrc = cover?.preview ?? article?.img;

  // Free the memory used by a preview once it is replaced
  useEffect(() => {
    if (cover) return () => URL.revokeObjectURL(cover.preview);
  }, [cover]);

  const handleCover = (e) => {
    const [file] = e.target.files;
    if (file) setCover({ file, preview: URL.createObjectURL(file) });
  };

  // The bar is always visible, unlike the message at the top of the page
  const showProgress = async (text, failure, action) => {
    setError('');
    setProgress(text);
    const result = await action();
    setProgress('');
    if (!result) setError(failure);
    return result;
  };

  const savePost = (status) =>
    showProgress('Saving…', 'Not saved. Try again.', async () => {
      const formdata = new FormData();
      formdata.append('title', title);
      formdata.append('subtitle', subtitle);
      formdata.append('status', status);
      if (body.current !== undefined) formdata.append('body', body.current);
      if (cover) formdata.append('img', cover.file);

      if (article) {
        const response = await updatePost(article._id, formdata, dispatch);
        if (!response) return false;
        setCover(null);
        onSaved(response.data.article);
      } else {
        const response = await addPost(store.user._id, formdata, dispatch);
        if (!response) return false;
        navigate('/dashboard');
      }
      return true;
    });

  const handleSubmit = (e) => {
    e.preventDefault();
    savePost(isDraft ? 'Draft' : 'Published');
  };

  return (
    <Form onSubmit={handleSubmit}>
      <div className="editor-bar">
        <span className={`me-auto ${error ? 'text-danger' : ''}`} role="status">
          {progress || error || (isDraft ? 'Draft' : 'Published')}
        </span>
        {onCancel ? (
          <Button color="light" type="button" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
        <Button
          color="dark"
          outline={isDraft}
          type="submit"
          disabled={progress !== '' || (!isDraft && !hasTitle)}
        >
          {article ? 'Update' : 'Save Draft'}
        </Button>
        {isDraft ? (
          <Button
            color="dark"
            type="button"
            disabled={progress !== '' || !hasTitle}
            onClick={() => savePost('Published')}
          >
            Publish
          </Button>
        ) : null}
      </div>

      <Container className="medium editor-page">
        <GrowingInput
          label="Title"
          value={title}
          onChange={setTitle}
          className="title"
        />
        <GrowingInput
          label="Subtitle"
          value={subtitle}
          onChange={setSubtitle}
          className="subtitle"
        />

        {coverSrc ? (
          <img src={coverSrc} alt="Cover" className="img-fluid pt-4" />
        ) : null}
        <input
          ref={coverInput}
          type="file"
          accept="image/*"
          aria-label="Cover image"
          className="d-none"
          onChange={handleCover}
        />
        <Button
          color="dark"
          outline
          type="button"
          className="my-3"
          onClick={() => coverInput.current.click()}
        >
          {coverSrc ? 'Change cover image' : 'Add a cover image'}
        </Button>

        <RichTextEditor
          article={article}
          onChange={(html) => {
            body.current = html;
          }}
          uploadImage={(file) =>
            showProgress('Uploading image…', 'Image not uploaded. Try again.', () =>
              uploadImage(file, dispatch)
            )
          }
        />
      </Container>
    </Form>
  );
};

export default ArticleForm;
