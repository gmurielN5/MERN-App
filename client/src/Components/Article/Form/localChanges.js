// Changes to a published article, kept in this browser until they are
// published with "Update". Readers must not see them before that.
const keyFor = (article) => `changes:${article._id}`;

// Tells whether the article is still the version the changes were made to
const versionOf = ({ title, subtitle, body }) =>
  JSON.stringify([title, subtitle, body]);

export const keepChanges = (article, changes) =>
  localStorage.setItem(
    keyFor(article),
    JSON.stringify({ ...changes, version: versionOf(article) }),
  );

export const forgetChanges = (article) =>
  localStorage.removeItem(keyFor(article));

export const findChanges = (article) => {
  if (article?.status !== 'Published') return null;
  const changes = JSON.parse(localStorage.getItem(keyFor(article)));
  return changes?.version === versionOf(article) ? changes : null;
};
