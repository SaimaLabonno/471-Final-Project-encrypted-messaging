
// export default App;

import React, { useState, useEffect } from "react";
import io from "socket.io-client";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Login from "./components/Login";
import Register from "./components/Register";
import Chat from "./components/Chat";
import Profile from "./components/Profile";
import Notification from "./components/notifications";
import AdminPanel from "./components/AdminPanel";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./components/Dashboard";  // নতুন Dashboard component

const socket = io("http://localhost:5000");

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setToken(null);
  };

  useEffect(() => {
    if (token) {
      fetch("http://localhost:5000/profile", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.id) {
            setUser(data);
            socket.emit("join", data.id);
          } else {
            localStorage.removeItem("token");
            setToken(null);
          }
        })
        .catch(() => {
          localStorage.removeItem("token");
          setToken(null);
        });
    }
  }, [token]);

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            !user ? (
              <Login setUser={setUser} setToken={setToken} />
            ) : (
              <Navigate to="/dashboard" />
            )
          }
        />
        <Route path="/register" element={<Register />} />

        {/* Dashboard (Common for All Roles) */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute user={user}>
              <Dashboard user={user} token={token} socket={socket} handleLogout={handleLogout} />
            </ProtectedRoute>
          }
        />

        {/* Other Functional Routes (opened from Dashboard buttons) */}
        {/* <Route
          path="/chat"
          element={
            <ProtectedRoute user={user} role="USER|MODERATOR">
              <Chat user={user} token={token} socket={socket} handleLogout={handleLogout} />
            </ProtectedRoute>
          }
        /> */}
      <Route
        path="/chat"
        element={
          <ProtectedRoute user={user}>
            <Chat user={user} token={token} socket={socket} handleLogout={handleLogout} />
          </ProtectedRoute>
        }
      />
        <Route
          path="/profile"
          element={
            <ProtectedRoute user={user}>
              <Profile user={user} token={token} handleLogout={handleLogout} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute user={user} role="ADMIN">
              <AdminPanel token={token} handleLogout={handleLogout} />
            </ProtectedRoute>
          }
        />
       <Route
          path="/notifications"
          element={
            <ProtectedRoute user={user}>
              <Notification user={user} token={token} handleLogout={handleLogout} />
            </ProtectedRoute>
          }
        />
        {/* Default Redirect */}
        <Route
          path="/"
          element={<Navigate to={user ? "/dashboard" : "/login"} />}
        />
      </Routes>
    </Router>
  );
}

export default App;
