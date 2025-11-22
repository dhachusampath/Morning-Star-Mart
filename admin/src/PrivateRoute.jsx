import React from "react";
import { Navigate } from "react-router-dom";

const PrivateRoute = ({ children }) => {
  const isLogged = localStorage.getItem("adminLoggedIn");

  return isLogged ? children : <Navigate to="/admin-login" replace />;
};

export default PrivateRoute;
