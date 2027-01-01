import React from 'react';
import { Link } from 'react-router-dom';
import { Button, Container } from 'reactstrap';
import { usePageTitle } from '../Components/Utils/usePageTitle';

function NotFound() {
  usePageTitle('Page not found');

  return (
    <Container className="medium px-4 py-5 text-center">
      <h2>Page not found</h2>
      <p className="py-3">
        This page doesn’t exist, or the story was removed by its writer.
      </p>
      <Button tag={Link} to="/" color="dark">
        Back to the homepage
      </Button>
    </Container>
  );
}
export default NotFound;
