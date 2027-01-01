import { useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../util';

// Loads the data of a page each time `id` changes, and does nothing without
// an id. A slow response for an earlier id is ignored.
export const useRequest = (request, id) => {
  const latestRequest = useRef(request);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [message, setMessage] = useState(null);

  useEffect(() => {
    latestRequest.current = request;
  });

  useEffect(() => {
    let isCurrent = true;

    const load = async () => {
      setMessage(null);
      setData(null);
      setLoading(Boolean(id));
      if (!id) return;

      try {
        const result = await latestRequest.current(id);
        if (isCurrent) setData(result);
      } catch (error) {
        if (isCurrent) setMessage(getErrorMessage(error));
      } finally {
        if (isCurrent) setLoading(false);
      }
    };
    load();

    return () => {
      isCurrent = false;
    };
  }, [id]);

  return { data, loading, message };
};
