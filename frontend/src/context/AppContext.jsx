import React, { createContext, useContext, useState, useEffect } from 'react';
import { getUser } from '../api';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedId = localStorage.getItem('currentUserId');
    if (savedId) {
      getUser(savedId)
        .then(res => setCurrentUser(res.data))
        .catch(() => localStorage.removeItem('currentUserId'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = (user) => {
    setCurrentUser(user);
    localStorage.setItem('currentUserId', user._id);
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUserId');
  };

  const refreshUser = async () => {
    if (currentUser) {
      const res = await getUser(currentUser._id);
      setCurrentUser(res.data);
    }
  };

  return (
    <AppContext.Provider value={{ currentUser, login, logout, loading, refreshUser }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
