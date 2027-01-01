import { useEffect, useRef, useState } from 'react';
import { isSessionExpired } from '../../../util';

const SAVE_AFTER = 2000; // milliseconds after the first unsaved change
const RETRY_AFTER = 10000;

// Saves while someone is writing. `save` returns a promise, and is never
// called again before the previous call has finished.
//
// status      '', 'saving', 'saved', 'failed' or 'expired' (logged out)
// changed()   call it after every change
// stop()      forget the unsaved changes, and wait for a save in progress
export const useAutosave = (save) => {
  const [status, setStatus] = useState('');
  const latestSave = useRef(save);
  const timer = useRef(null);
  const hasChanges = useRef(false);
  const isMounted = useRef(false);
  const saving = useRef(null); // the promise of the save in progress

  useEffect(() => {
    latestSave.current = save;
  });

  const schedule = (delay) => {
    if (timer.current === null) timer.current = setTimeout(saveNow, delay);
  };

  const cancelTimer = () => {
    clearTimeout(timer.current);
    timer.current = null;
  };

  const saveNow = async () => {
    cancelTimer();
    if (saving.current) await saving.current;
    if (!hasChanges.current) return;

    hasChanges.current = false;
    setStatus('saving');
    saving.current = latestSave.current().then(
      () => 'saved',
      (error) => (isSessionExpired(error) ? 'expired' : 'failed'),
    );
    const result = await saving.current;
    saving.current = null;
    setStatus(result);
    if (result !== 'saved') {
      hasChanges.current = true;
      if (isMounted.current) schedule(RETRY_AFTER);
    }
  };

  const changed = () => {
    hasChanges.current = true;
    schedule(SAVE_AFTER);
  };

  const stop = async () => {
    cancelTimer();
    hasChanges.current = false;
    await saving.current;
    cancelTimer(); // a failed save may have planned another try
    hasChanges.current = false;
  };

  useEffect(() => {
    isMounted.current = true;
    // The browser can't wait for a save, so ask before closing the page
    const handleLeave = (e) => {
      if (!hasChanges.current && !saving.current) return;
      e.preventDefault();
      saveNow();
    };
    window.addEventListener('beforeunload', handleLeave);
    return () => {
      isMounted.current = false;
      window.removeEventListener('beforeunload', handleLeave);
      saveNow(); // going to another page of the app
    };
    // Everything used here lives in refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { status, changed, stop };
};
