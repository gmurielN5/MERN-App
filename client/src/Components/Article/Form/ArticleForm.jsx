import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Container, Form } from 'reactstrap';
import { AuthContext } from '../../../Context/AuthContext';
import {
  addPost,
  autosaveDraft,
  updatePost,
  uploadImage,
} from '../../../Services/ContentService';
import GrowingInput from '../../Editor/GrowingInput';
import RichTextEditor from '../../Editor/RichTextEditor';
import TopicPicker from '../../Topics/TopicPicker/TopicPicker';
import { findChanges, forgetChanges, keepChanges } from './localChanges';
import { useAutosave } from './useAutosave';
import { getImageProblem, IMAGE_TYPES } from '../../../util';

const NOT_SAVED = 'Not saved. Try again.';

const isBlank = (html) => !html || html === '<p></p>';

const getStatusText = (isDraft, autosave, hasLocalChanges) => {
  if (autosave === 'failed') return 'Not saved. Trying again soon…';
  if (!isDraft)
    return hasLocalChanges ? 'Changes not published yet' : 'Published';
  if (autosave === 'saving') return 'Saving…';
  return autosave === 'saved' ? 'Draft saved' : 'Draft';
};

// Writes a new article, or edits the given one. `onCreated` is called when a
// new article is first saved by itself.
const ArticleForm = ({ article, onCreated, onSaved, onCancel }) => {
  const { store, dispatch } = useContext(AuthContext);
  const [restored] = useState(() => findChanges(article));
  const [saved, setSaved] = useState(article); // as it is on the server
  const [title, setTitle] = useState(restored?.title ?? article?.title ?? '');
  const [subtitle, setSubtitle] = useState(
    restored?.subtitle ?? article?.subtitle ?? '',
  );
  const [topics, setTopics] = useState(
    restored?.topics ?? article?.topic?.map(({ _id }) => _id) ?? [],
  );
  const [cover, setCover] = useState(null); // { file, preview }
  const [progress, setProgress] = useState(''); // what we are waiting for
  const [error, setError] = useState('');
  const body = useRef(restored?.body); // undefined until the text changes
  const latestSaved = useRef(article); // like `saved`, for code that waits
  const isMounted = useRef(true);
  const coverInput = useRef(null);
  const navigate = useNavigate();

  const hasTitle = title.trim() !== ''; // needed to publish
  const isDraft = article?.status !== 'Published';
  const coverSrc = cover?.preview ?? saved?.img;

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Free the memory used by a preview once it is replaced
  useEffect(() => {
    if (cover) return () => URL.revokeObjectURL(cover.preview);
  }, [cover]);

  const handleCover = (e) => {
    const [file] = e.target.files;
    if (!file) return;
    const problem = getImageProblem(file);
    setError(problem);
    if (problem) return;
    setCover({ file, preview: URL.createObjectURL(file) });
    autosave.changed();
  };

  const getFormData = (status) => {
    const formdata = new FormData();
    formdata.append('title', title);
    formdata.append('subtitle', subtitle);
    formdata.append('status', status);
    // An empty value removes them all
    (topics.length ? topics : ['']).forEach((id) =>
      formdata.append('topic', id),
    );
    if (body.current !== undefined) formdata.append('body', body.current);
    if (cover) formdata.append('img', cover.file);
    return formdata;
  };

  const handleSaved = (newVersion) => {
    latestSaved.current = newVersion;
    setSaved(newVersion);
    // Keep a cover that was chosen while this one was being saved
    setCover((current) => (current === cover ? null : current));
  };

  const autosave = useAutosave(async () => {
    if (!isDraft) {
      keepChanges(article, { title, subtitle, topics, body: body.current });
      return;
    }
    const isEmpty =
      !title.trim() && !subtitle.trim() && !cover && isBlank(body.current);
    const isNew = !latestSaved.current;
    if (isNew && isEmpty) return;

    const newVersion = await autosaveDraft(
      { _id: latestSaved.current?._id, userId: store.user._id },
      getFormData('Draft'),
      dispatch,
    );
    handleSaved(newVersion);
    setError((current) => (current === NOT_SAVED ? '' : current));
    if (isNew && isMounted.current) onCreated?.(newVersion);
  });

  const handleCancel = async () => {
    await autosave.stop();
    forgetChanges(article);
    onCancel();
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
    showProgress('Saving…', NOT_SAVED, async () => {
      await autosave.stop();
      const formdata = getFormData(status);
      // A new article may have been saved by itself already
      const id = latestSaved.current?._id;
      const response = id
        ? await updatePost(id, formdata, dispatch)
        : await addPost(store.user._id, formdata, dispatch);
      if (!response) {
        autosave.changed(); // still not saved
        return false;
      }

      handleSaved(response.data.article);
      if (article) {
        forgetChanges(article);
        onSaved(response.data.article);
      } else {
        navigate('/dashboard');
      }
      return true;
    });

  const addImage = async (file) => {
    const problem = getImageProblem(file);
    if (problem) {
      setError(problem);
      return undefined;
    }
    return showProgress(
      'Uploading image…',
      'Image not uploaded. Try again.',
      () => uploadImage(file, dispatch),
    );
  };

  // Found while saving by itself, or after clicking a button
  const isExpired =
    autosave.status === 'expired' ||
    (error !== '' && Boolean(store.message?.isExpired));
  const hasFailed = error || isExpired || autosave.status === 'failed';

  const handleSubmit = (e) => {
    e.preventDefault();
    savePost(isDraft ? 'Draft' : 'Published');
  };

  return (
    <Form onSubmit={handleSubmit}>
      <div className="editor-bar">
        <span
          className={`me-auto ${hasFailed ? 'text-danger' : ''}`}
          role="status"
        >
          {progress ? (
            progress
          ) : isExpired ? (
            // In a new tab, so the text stays here and can be saved afterwards
            <>
              Not saved: your session has ended.{' '}
              <Link to="/login" target="_blank">
                Log in again
              </Link>
            </>
          ) : (
            error ||
            getStatusText(
              isDraft,
              autosave.status,
              restored || autosave.status === 'saved',
            )
          )}
        </span>
        {onCancel ? (
          <Button color="light" type="button" onClick={handleCancel}>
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
          onChange={(text) => {
            setTitle(text);
            autosave.changed();
          }}
          className="title"
        />
        <GrowingInput
          label="Subtitle"
          value={subtitle}
          onChange={(text) => {
            setSubtitle(text);
            autosave.changed();
          }}
          className="subtitle"
        />
        <TopicPicker
          selected={topics}
          onChange={(ids) => {
            setTopics(ids);
            autosave.changed();
          }}
        />

        {coverSrc ? (
          <img src={coverSrc} alt="Cover" className="img-fluid pt-4" />
        ) : null}
        <input
          ref={coverInput}
          type="file"
          accept={IMAGE_TYPES.join()}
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
          article={
            restored?.body === undefined
              ? article
              : { ...article, body: restored.body, bodyText: '' }
          }
          onChange={(html) => {
            body.current = html;
            autosave.changed();
          }}
          uploadImage={addImage}
        />
      </Container>
    </Form>
  );
};

export default ArticleForm;
