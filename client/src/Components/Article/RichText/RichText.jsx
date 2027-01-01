import React, { useMemo } from 'react';
import DOMPurify from 'dompurify';

// Everything the editor can produce, as in server/utils/articleBody.js
const ALLOWED = {
  ALLOWED_TAGS: [
    'p',
    'br',
    'h2',
    'h3',
    'strong',
    'em',
    'u',
    's',
    'code',
    'pre',
    'blockquote',
    'ul',
    'ol',
    'li',
    'hr',
    'a',
    'img',
    'div',
    'iframe',
  ],
  ALLOWED_ATTR: [
    'href',
    'target',
    'rel',
    'src',
    'alt',
    'data-youtube-video',
    'allowfullscreen',
  ],
  ALLOW_DATA_ATTR: false,
  ALLOWED_URI_REGEXP: /^(https?|mailto):/i,
  ADD_URI_SAFE_ATTR: ['allowfullscreen'], // its value is not an address
};
const VIDEO = /^https:\/\/www\.youtube(-nocookie)?\.com\/embed\//;

// Our own copy, so these rules don't affect other uses of DOMPurify
const purifier = DOMPurify(window);
purifier.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'IFRAME' && !VIDEO.test(node.getAttribute('src'))) {
    node.remove();
  }
  if (node.tagName === 'A') {
    node.setAttribute('target', '_blank');
    node.setAttribute('rel', 'noopener noreferrer nofollow');
  }
});

// Shows the HTML of an article. The server already cleans it before saving;
// cleaning it again here protects readers if something unsafe is ever stored.
// This is the only place that may use dangerouslySetInnerHTML.
const RichText = ({ html }) => {
  const clean = useMemo(() => purifier.sanitize(html, ALLOWED), [html]);
  return (
    <div className="rich-text" dangerouslySetInnerHTML={{ __html: clean }} />
  );
};

export default RichText;
