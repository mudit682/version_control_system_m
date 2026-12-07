import React from "react";
import { useRoutes, Navigate } from "react-router-dom";

// Pages List
import Dashboard from "./components/dashboard/Dashboard";
import Profile from "./components/user/Profile";
import Login from "./components/auth/Login";
import Signup from "./components/auth/Signup";
import CreateRepo from "./components/repo/CreateRepo";

// Auth Context
import { useAuth } from "./authContext";

const ProjectRoutes = () => {
  const { currentUser } = useAuth();
  const isAuthenticated = Boolean(currentUser);

  const element = useRoutes([
    {
      path: "/",
      element: isAuthenticated ? (
        <Dashboard />
      ) : (
        <Navigate to="/auth" replace />
      ),
    },
    {
      path: "/auth",
      element: isAuthenticated ? <Navigate to="/" replace /> : <Login />,
    },
    {
      path: "/signup",
      element: isAuthenticated ? <Navigate to="/" replace /> : <Signup />,
    },
    {
      path: "/profile",
      element: isAuthenticated ? (
        <Profile />
      ) : (
        <Navigate to="/auth" replace />
      ),
    },
    {
      path: "/create",
      element: isAuthenticated ? (
        <CreateRepo />
      ) : (
        <Navigate to="/auth" replace />
      ),
    },
  ]);

  return element;
};

export default ProjectRoutes;
