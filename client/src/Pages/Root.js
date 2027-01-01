import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../Context/AuthContext';

const Root = () => {
  const { isAuthenticated } = useContext(AuthContext);

  return <Navigate to={isAuthenticated ? '/dashboard' : '/home'} replace />;
};

export default Root;
