import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:5000';
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);


  useEffect(() => {
    const savedToken = localStorage.getItem('access_token');
    if (savedToken) {
      setToken(savedToken);
      axios.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;

      axios.get(`${API}/api/auth/me`)
        .then(r => {
          setUser(r.data);
        })
        .catch(() => {

          localStorage.removeItem('access_token');
          delete axios.defaults.headers.common['Authorization'];
          setToken(null);
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (username, password) => {
    const r = await axios.post(`${API}/api/auth/login`, { username, password });
    const t = r.data.access_token;
    localStorage.setItem('access_token', t);
    axios.defaults.headers.common['Authorization'] = `Bearer ${t}`;
    setToken(t);
    setUser(r.data.user);
  };

  const register = async (username, email, password) => {
    const r = await axios.post(`${API}/api/auth/register`, { username, email, password });
    const t = r.data.access_token;
    localStorage.setItem('access_token', t);
    axios.defaults.headers.common['Authorization'] = `Bearer ${t}`;
    setToken(t);
    setUser(r.data.user);
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    delete axios.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading, token }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);