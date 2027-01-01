import { useContext } from 'react';
import { AuthContext } from '../../../Context/AuthContext';
import Loading from '../../Loading/Loading';

// Takes the place of the stories while there are none to show yet
export const FeedStatus = () => {
  const { feedStatus, articles } = useContext(AuthContext).store;

  if (feedStatus === 'failed') {
    return (
      <p className="text-center py-5" role="alert">
        The stories could not be loaded. Please try again later.
      </p>
    );
  }
  return (
    <Loading
      loading={feedStatus === 'loading' && articles.length === 0}
      className="py-5"
    />
  );
};
