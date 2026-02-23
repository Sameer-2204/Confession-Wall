import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('[DEBUG] AuthContext: Checking current user at /auth/current_user');
    // Ensure we are hitting the backend port, not frontend
    axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/auth/current_user`, { withCredentials: true })
      .then(res => {
        console.log('[DEBUG] AuthContext: Response received', res.data);
        if (res.data && res.data._id) {
          console.log('[DEBUG] AuthContext: Setting user', res.data._id);
          setUser(res.data);
        } else {
          console.log('[DEBUG] AuthContext: No valid user data found in response');
          setUser(null);
        }
      })
      .catch((err) => {
        console.log("[DEBUG] AuthContext: Auth check failed / 401:", err.response?.status);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const logout = () => {
    axios.get('/auth/logout', { withCredentials: true })
      .then(() => setUser(null))
      .catch(err => console.log(err));
  };

  return (
    <AuthContext.Provider value={{ user, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
};