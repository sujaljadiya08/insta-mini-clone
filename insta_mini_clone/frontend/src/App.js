import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

import Login from './pages/Login';
import Signup from './pages/Signup';
import Feed from './pages/Feed';
import CreatePost from './pages/CreatePost';
import Profile from './pages/Profile';
import PostDetail from './pages/PostDetail';

function App() {
  const [user, setUser] = useState(null);

  // check if user is logged in on mount
  // Using localStorage to persist login state across page refreshes
  // This way users don't have to log in every time they visit
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  return (
    <Routes>
      {/* Protected routes - redirect to login if not authenticated */}
      {/* Login/signup redirect to feed if already logged in */}
      <Route
        path="/login"
        element={user ? <Navigate to="/" /> : <Login setUser={setUser} />}
      />
      <Route
        path="/signup"
        element={user ? <Navigate to="/" /> : <Signup setUser={setUser} />}
      />
      <Route
        path="/"
        element={user ? <Feed /> : <Navigate to="/login" />}
      />
      <Route
        path="/create"
        element={user ? <CreatePost /> : <Navigate to="/login" />}
      />
      <Route
        path="/profile/:userId"
        element={user ? <Profile /> : <Navigate to="/login" />}
      />
      <Route
        path="/post/:postId"
        element={user ? <PostDetail /> : <Navigate to="/login" />}
      />
    </Routes>
  );
}

export default App;
