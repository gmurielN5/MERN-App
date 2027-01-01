import { useEffect } from 'react';

const SITE = 'Voice';

// Names the browser tab, for example "Settings – Voice". Without a title, or
// after leaving the page, it is just the name of the site.
export const usePageTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} – ${SITE}` : SITE;
    return () => {
      document.title = SITE;
    };
  }, [title]);
};
