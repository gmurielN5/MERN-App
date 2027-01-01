import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Container } from 'reactstrap';

import Loading from '../Components/Loading/Loading';
import Message from '../Components/Message/Message';
import { SearchBar } from '../Components/Search/Search';
import { SuggestedPosts } from '../Components/Article/SuggestedPosts/SuggestedPost';
import { searchArticles } from '../Services/ContentService';
import { getErrorMessage } from '../util';

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get('q') || '').trim();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(Boolean(query));
  const [message, setMessage] = useState(null);

  useEffect(() => {
    // Ignore a slow response once the user has searched for something else
    let isCurrent = true;

    const search = async () => {
      setMessage(null);
      setArticles([]);
      setLoading(Boolean(query));
      if (!query) return;

      try {
        const results = await searchArticles(query);
        if (isCurrent) setArticles(results);
      } catch (error) {
        if (isCurrent) setMessage(getErrorMessage(error));
      } finally {
        if (isCurrent) setLoading(false);
      }
    };
    search();

    return () => {
      isCurrent = false;
    };
  }, [query]);

  return (
    <Container className="p-4">
      <SearchBar />
      {query && <h5 className="my-4">Results for “{query}”</h5>}
      <Message message={message} />
      <Loading loading={loading} />
      {query && !loading && !message && articles.length === 0 && (
        <p>No articles found. Try another word.</p>
      )}
      <SuggestedPosts articles={articles} />
    </Container>
  );
};

export default SearchResults;
