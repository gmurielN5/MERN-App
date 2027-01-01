import React, { useContext, useState } from 'react';
import { Container, Nav, NavItem, Button } from 'reactstrap';
import {
  listNewsFeed,
  listFollowing,
} from '../../../Services/ContentService';
import { AuthContext } from '../../../Context/AuthContext';

export const FilterButton = () => {
  const { store, dispatch } = useContext(AuthContext);
  const { user } = store;
  const [active, setActive] = useState('newsfeeds');

  const newsfeeds = () => {
    setActive('newsfeeds');
    listNewsFeed(dispatch);
  };
  const following = () => {
    setActive('following');
    listFollowing(user._id, dispatch);
  };

  return (
    <Container>
      <Nav>
        <NavItem>
          <Button
            color="link"
            onClick={newsfeeds}
            aria-pressed={active === 'newsfeeds'}
            className="feed-tab me-4"
          >
            For You
          </Button>
        </NavItem>
        <NavItem>
          <Button
            color="link"
            onClick={following}
            aria-pressed={active === 'following'}
            className="feed-tab mx-4"
          >
            Following
          </Button>
        </NavItem>
      </Nav>
    </Container>
  );
};
