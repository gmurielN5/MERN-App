import React, { lazy, Suspense } from 'react';
import Loading from '../../Loading/Loading';

// The editor is large, so only people who write download it
const ArticleForm = lazy(() => import('./ArticleForm'));

const LazyArticleForm = (props) => (
  <Suspense fallback={<Loading loading />}>
    <ArticleForm {...props} />
  </Suspense>
);

export default LazyArticleForm;
