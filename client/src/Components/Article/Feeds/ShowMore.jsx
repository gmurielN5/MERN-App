import { useContext, useEffect, useRef, useState } from 'react';
import { Button } from 'reactstrap';
import { AuthContext } from '../../../Context/AuthContext';

// Adds the next page to the articles in the store. `loadPage` receives the
// cursor of that page. Give it a key when the same page shows several feeds.
export const ShowMore = ({ loadPage }) => {
  const { store, dispatch } = useContext(AuthContext);
  const [isLoading, setLoading] = useState(false);
  const [hasFailed, setFailed] = useState(false);
  const isMounted = useRef(true);
  const cursor = store.nextCursor;

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  if (!cursor) return null;

  const handleClick = async () => {
    if (isLoading) return;
    setLoading(true);
    setFailed(false);
    try {
      const { articles, nextCursor } = await loadPage(cursor);
      // Another feed may have been opened in the meantime
      if (!isMounted.current) return;
      dispatch({
        type: 'GET_MORE_CONTENT_SUCCESS',
        payload: { cursor, articles, nextCursor },
      });
    } catch {
      setFailed(true);
    }
    setLoading(false);
  };

  return (
    <div className="text-center py-4">
      {hasFailed ? (
        <p className="text-danger" role="alert">
          The stories could not be loaded. Try again.
        </p>
      ) : null}
      <Button color="dark" outline onClick={handleClick}>
        {isLoading ? 'Loading…' : 'Show more'}
      </Button>
    </div>
  );
};
