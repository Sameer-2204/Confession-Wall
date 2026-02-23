// App.jsx
import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import Login from './pages/Login';
import Layout from './components/Layout';
import './styles/confession-wall.css'; // Import the new CSS

function App() {
  const { user, loading } = useContext(AuthContext);

  console.log('[DEBUG] App Render: Loading=', loading, 'User=', user);

  if (loading) return <div className="loading-spinner">Loading...</div>;

  return (
    <BrowserRouter>
      <Routes>
        {/* If user is not logged in, show only the Login page */}
        <Route
          path="/login"
          element={!user ? <Login /> : <Navigate to="/" />}
        />

        {/* All other routes are protected and show the main layout */}
        <Route
          path="/*"
          element={user ? <Layout /> : <Navigate to="/login" />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;