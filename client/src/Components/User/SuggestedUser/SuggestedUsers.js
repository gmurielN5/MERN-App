import { useContext } from 'react';
import { AuthContext } from '../../../Context/AuthContext';
import { Profile } from '../UserProfile/Profile';

export const SuggestedUsers = ({ users }) => {
  const { store } = useContext(AuthContext);
  // Don't suggest that users follow themselves
  const others = users?.filter((user) => user._id !== store.user?._id);

  return (
    <>
      {others?.map((user) => (
        <Profile key={user._id} author={user} />
      ))}
    </>
  );
};
