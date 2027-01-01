import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Container } from 'reactstrap';

import Loading from '../Components/Loading/Loading';
import Message from '../Components/Message/Message';
import { SearchBar } from '../Components/Search/Search';
import { SuggestedPosts } from '../Components/Article/SuggestedPosts/SuggestedPost';
import { searchArticles } from '../Services/ContentService';
import { useRequest } from '../Services/useRequest';
import { usePageTitle } from '../Components/Utils/usePageTitle';

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get('q') || '').trim();
  usePageTitle(query ? `Results for “${query}”` : 'Search');
  const {
    data: articles,
    loading,
    message,
  } = useRequest(searchArticles, query);

  return (
    <Container className="p-4">
      <SearchBar className="search-right" />
      {query && <h5 className="my-4">Results for “{query}”</h5>}
      <Message message={message} />
      <Loading loading={loading} />
      {articles?.length === 0 && <p>No articles found. Try another word.</p>}
      <SuggestedPosts articles={articles} />
    </Container>
  );
};

export default SearchResults;
