import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

const PrivateRoute = () => {
  const location = useLocation();
  const user = localStorage.getItem("isLogin") || sessionStorage.getItem("isLogin")
  // Remember the requested page so login can send the user back to it.
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />;
};

export default PrivateRoute;