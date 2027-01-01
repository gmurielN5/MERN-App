import React from 'react';
import { Container, Nav, NavItem, Button } from 'reactstrap';

export const FilterButton = ({ active, setActive }) => {
  return (
    <Container>
      <Nav>
        <NavItem>
          <Button
            color="link"
            onClick={() => setActive('newsfeeds')}
            aria-pressed={active === 'newsfeeds'}
            className="feed-tab me-4"
          >
            For You
          </Button>
        </NavItem>
        <NavItem>
          <Button
            color="link"
            onClick={() => setActive('following')}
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
