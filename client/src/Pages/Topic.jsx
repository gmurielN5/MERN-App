import React from 'react';
import { useParams } from 'react-router-dom';
import { Container } from 'reactstrap';

import Loading from '../Components/Loading/Loading';
import Message from '../Components/Message/Message';
import { SearchBar } from '../Components/Search/Search';
import { SuggestedPosts } from '../Components/Article/SuggestedPosts/SuggestedPost';
import { getTopic } from '../Services/TopicService';
import { useRequest } from '../Services/useRequest';
import { usePageTitle } from '../Components/Utils/usePageTitle';

const Topic = () => {
  const { topicId } = useParams();
  const { data, loading, message } = useRequest(getTopic, topicId);
  usePageTitle(data?.topic.name);

  return (
    <Container className="p-4">
      <SearchBar className="search-right" />
      <Message message={message} />
      <Loading loading={loading} />
      {data ? (
        <>
          <h3 className="my-4">{data.topic.name}</h3>
          {data.articles.length === 0 ? (
            <p>No stories about this topic yet.</p>
          ) : null}
          <SuggestedPosts articles={data.articles} />
        </>
      ) : null}
    </Container>
  );
};

export default Topic;
