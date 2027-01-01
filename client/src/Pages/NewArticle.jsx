import { useState } from 'react';
import {
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import ArticleForm from '../Components/Article/Form/LazyArticleForm';
import { usePageTitle } from '../Components/Utils/usePageTitle';

// Once the new article is saved, its id is added to the address: reloading the
// page then opens the draft instead of an empty form.
export const NewArticle = () => {
  usePageTitle('Write a story');
  const { key, state } = useLocation();
  const [searchParams] = useSearchParams();
  const [draftToOpen] = useState(searchParams.get('draft'));
  const navigate = useNavigate();

  if (draftToOpen) return <Navigate to={`/${draftToOpen}`} replace />;

  // Stays the same when the address changes after a save, so writing is not
  // interrupted, but "Write a story" in the menu starts a new one
  const formKey = state?.formKey ?? key;

  return (
    <ArticleForm
      key={formKey}
      onCreated={(article) =>
        navigate(`/dashboard/new?draft=${article._id}`, {
          replace: true,
          state: { formKey },
        })
      }
    />
  );
};
