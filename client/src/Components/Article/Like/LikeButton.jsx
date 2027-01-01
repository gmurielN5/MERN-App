import { Button } from 'reactstrap';

import { HandThumbsUp } from 'react-bootstrap-icons';

export const LikeButton = ({ like, onClick }) => {
  return (
    <Button
      color="link"
      className="border border-0 p-0"
      aria-label="Like"
      aria-pressed={like}
      onClick={onClick}
    >
      <HandThumbsUp size={28} color={like ? 'black' : 'grey'} />
    </Button>
  );
};
