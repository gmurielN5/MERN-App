import { Link } from 'react-router-dom';
import { Button } from 'reactstrap';

export const ListTopics = ({ topics }) => {
  return (
    <>
      {topics.map((topic) => (
        <Button
          tag={Link}
          to={`/topic/${topic._id}`}
          color="light"
          className="mt-2 ms-0 me-2 mb-2"
          key={topic._id}
        >
          {topic.name}
        </Button>
      ))}
    </>
  );
};
