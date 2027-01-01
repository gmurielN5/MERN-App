import { Button } from 'reactstrap';

export const FollowButton = ({ following, onClick, disabled }) => {
  return (
    <>
      {following ? (
        <Button color="light" onClick={onClick} disabled={disabled}>
          Unfollow
        </Button>
      ) : (
        <Button color="dark" onClick={onClick} disabled={disabled}>
          Follow
        </Button>
      )}
    </>
  );
};
