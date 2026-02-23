// src/pages/Login.js
import React from 'react';
import './Login.css'; // Import the new CSS

const Login = () => {
  const handleGoogleLogin = () => {
    const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    window.open(`${backendUrl}/auth/google`, '_self');
  };

  return (
    <div className="login-page">
      {/* Animated Background Shapes */}
      <div className="shape shape-1"></div>
      <div className="shape shape-2"></div>
      <div className="shape shape-3"></div>

      <div className="login-card">
        <div className="login-header">
          <span className="emoji-mask">🎭</span>
          <h1>Unsaid</h1>
          <p>Where secrets find a place.</p>
        </div>

        <button onClick={handleGoogleLogin} className="google-login-btn">
          <img
            src="https://www.svgrepo.com/show/475656/google-color.svg"
            alt="Google Logo"
            className="google-logo"
          />
          Continue with Google
        </button>
      </div>
    </div>
  );
};

export default Login;