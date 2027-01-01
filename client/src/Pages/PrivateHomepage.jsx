import React, { useContext, useEffect, useState } from 'react';
import { Container, Col, Row } from 'reactstrap';
import { AuthContext } from '../Context/AuthContext';
import {
  getMoreArticles,
  getMoreFollowing,
  listFollowing,
  listNewsFeed,
} from '../Services/ContentService';

import { FeedStatus } from '../Components/Article/Feeds/FeedStatus';
import { FilterButton } from '../Components/Article/Feeds/FilterButton';
import { ShowMore } from '../Components/Article/Feeds/ShowMore';
import { SuggestedPosts } from '../Components/Article/SuggestedPosts/SuggestedPost';
import { SuggestedUsers } from '../Components/User/SuggestedUser/SuggestedUsers';
import { ListTopics } from '../Components/Topics/ListTopics/ListTopics';

import { SearchBar } from '../Components/Search/Search';
import { usePageTitle } from '../Components/Utils/usePageTitle';

const PrivateHomepage = () => {
  usePageTitle('Home');
  const { store, dispatch } = useContext(AuthContext);
  const [feed, setFeed] = useState('newsfeeds');
  const userId = store.user._id;
  // Right after login, only the basic user fields are loaded
  const followingCount = store.user.following?.length ?? 0;

  useEffect(() => {
    if (feed === 'newsfeeds') listNewsFeed(dispatch);
  }, [dispatch, feed]);

  // Also runs after a follow or unfollow, so the open feed stays up to date
  useEffect(() => {
    if (feed === 'following') listFollowing(userId, dispatch);
  }, [dispatch, feed, userId, followingCount]);

  const isEmptyFollowing =
    store.feed === 'following' &&
    store.feedStatus === 'ready' &&
    store.articles.length === 0;

  return (
    <Container fluid>
      <Row sm="2" xs="1">
        <Col sm={8} className="p-0">
          {store.user.topics > 0 ? (
            <Row>
              <Col>
                <h5 className="d-none d-sm-block py-2">your topics</h5>
              </Col>
              <Col className="d-flex justify-content-end align-items-baseline">
                <ListTopics topics={store.user.topics} />
              </Col>
            </Row>
          ) : null}
          <Container fluid className="border-bottom">
            <FilterButton active={feed} setActive={setFeed} />
          </Container>

          <Container fluid className="p-4">
            <Container>
              {isEmptyFollowing ? (
                <p className="text-muted">
                  {followingCount === 0
                    ? 'Follow some writers to see their stories here.'
                    : 'The writers you follow have no stories yet.'}
                </p>
              ) : null}
              <FeedStatus />
              <SuggestedPosts articles={store.articles} />
              <ShowMore
                key={feed}
                loadPage={
                  feed === 'following'
                    ? (cursor) => getMoreFollowing(userId, cursor)
                    : getMoreArticles
                }
              />
            </Container>
          </Container>
        </Col>
        <Col sm={4} className="pt-4 border-start">
          <Container>
            <SearchBar />
            <Container className="my-4">
              <h5>Recommended topics</h5>
              <ListTopics topics={store.topics} />
            </Container>
            <Container className="my-4">
              <h5>Who to follow</h5>
              <SuggestedUsers users={store.users} />
            </Container>
          </Container>
        </Col>
      </Row>
    </Container>
  );
};

export default PrivateHomepage;
