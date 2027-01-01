import React, { useState } from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';

const ProtectedRoute = ({ children, isAuthenticated }) => {
  let location = useLocation();
  const [wasAuthenticated] = useState(isAuthenticated);

  if (!isAuthenticated) {
    // Signing out leads to the homepage. Anyone else has to log in first, and
    // then gets the page they asked for.
    return wasAuthenticated ? (
      <Navigate to="/" replace />
    ) : (
      <Navigate to="/login" state={{ from: location }} replace />
    );
  }

  return children ? children : <Outlet />;
};

export default ProtectedRoute;
