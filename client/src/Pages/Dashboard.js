import { useEffect, useContext } from 'react';
import { Outlet } from 'react-router-dom';
import { AuthContext } from '../Context/AuthContext';
import { getProfile } from '../Services/UserService';

const Dashboard = () => {
  const { store, dispatch } = useContext(AuthContext);

  const userId = store.user?._id;

  useEffect(() => {
    if (userId) getProfile(userId, dispatch);
  }, [dispatch, userId]);

  return <Outlet />;
};

export default Dashboard;
