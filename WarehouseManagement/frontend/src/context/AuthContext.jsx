import React, { createContext, useContext, useState, useEffect } from 'react';
import { warehouseService } from '../services/warehouseService';
import { setAuthToken, setCurrentUserToStorage, getCurrentUserFromStorage } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => getCurrentUserFromStorage());
  const [loading, setLoading] = useState(false);
  const [isBackendLive, setIsBackendLive] = useState(false);

  useEffect(() => {
    // Check initial user or connection
    const stored = getCurrentUserFromStorage();
    if (stored) {
      setUser(stored);
    }
  }, []);

  const login = async (username, password) => {
    setLoading(true);
    try {
      const res = await warehouseService.login(username, password);
      setUser(res.user);
      setIsBackendLive(res.isLive);
      return res;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setAuthToken(null);
    setCurrentUserToStorage(null);
    setUser(null);
  };

  const switchBranch = (branchId, branchName) => {
    if (!user) return;
    const updated = { ...user, branchId, branchName };
    setUser(updated);
    setCurrentUserToStorage(updated);
  };

  const updateUserContext = (updatedUser) => {
    setUser(updatedUser);
    setCurrentUserToStorage(updatedUser);
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      isBackendLive,
      setIsBackendLive,
      login,
      logout,
      switchBranch,
      updateUserContext,
      isAuthenticated: !!user
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
