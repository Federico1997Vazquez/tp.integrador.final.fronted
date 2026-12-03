import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as authService from '../services/authService.js';
import { getStoredToken, setStoredToken } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));

  const clearSession = useCallback(() => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const currentToken = getStoredToken();
    if (!currentToken) {
      setToken(null);
      setUser(null);
      setLoading(false);
      return null;
    }

    setLoading(true);
    try {
      const data = await authService.getMe();
      const resolvedUser = data?.user ?? data;
      setToken(currentToken);
      setUser(resolvedUser);
      return resolvedUser;
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        clearSession();
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials);
    const nextToken = data?.token ?? getStoredToken();
    setToken(nextToken);

    if (data?.user) {
      setUser(data.user);
      return data;
    }

    const fetchedUser = await refreshUser();
    return { ...data, user: fetchedUser };
  }, [refreshUser]);

  const register = useCallback(async (payload) => {
    return authService.register(payload);
  }, []);

  const verifyEmail = useCallback(async (verificationToken) => {
    return authService.verifyEmail(verificationToken);
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    clearSession();
  }, [clearSession]);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(token && user),
    login,
    register,
    verifyEmail,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
}