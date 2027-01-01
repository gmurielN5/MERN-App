const sanitizeHtml = require('sanitize-html');

// Everything the editor can produce. Any other tag or attribute is removed.
const OPTIONS = {
  allowedTags: [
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
  allowedAttributes: {
    a: ['href', 'target', 'rel'],
    img: ['src', 'alt'],
    div: ['data-youtube-video'],
    iframe: ['src', 'allowfullscreen'],
  },
  allowedSchemes: ['http', 'https', 'mailto'],
  allowedSchemesByTag: { img: ['http', 'https'], iframe: ['https'] },
  allowProtocolRelative: false,
  allowedIframeHostnames: ['www.youtube-nocookie.com', 'www.youtube.com'],
  // A refused video leaves an iframe without a source: remove it completely
  exclusiveFilter: (frame) =>
    ['iframe', 'img'].includes(frame.tag) && !frame.attribs.src,
  transformTags: {
    a: sanitizeHtml.simpleTransform('a', {
      target: '_blank',
      rel: 'noopener noreferrer nofollow',
    }),
  },
};

const BLOCK_END = /<(\/(p|h2|h3|li|pre|blockquote)|br|hr)\b/g;

// Plain text version, for previews and search
const toText = (html) =>
  sanitizeHtml(html.replace(BLOCK_END, ' $&'), { allowedTags: [] })
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

// The fields to save for HTML sent by a user. Articles without bodyText were
// written before the editor existed, and their body is plain text.
exports.bodyFields = (html) => {
  if (typeof html !== 'string') return {};
  const body = sanitizeHtml(html, OPTIONS);
  return { body, bodyText: toText(body) };
};
