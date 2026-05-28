
import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { login as apiLogin, logout as apiLogout, User } from '../services/authService';

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (username: string, pass: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper function to get user from session storage
const getUserFromSession = (): User | null => {
    try {
        const userStr = sessionStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
        console.error("Failed to parse user from session storage", error);
        return null;
    }
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => getUserFromSession());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(!!user);

  const login = async (username: string, pass: string) => {
    try {
        const loggedInUser = await apiLogin(username, pass);
        sessionStorage.setItem('user', JSON.stringify(loggedInUser));
        setUser(loggedInUser);
        setIsAuthenticated(true);
    } catch (error) {
        // Clear session on failed login to be safe
        sessionStorage.removeItem('user');
        setUser(null);
        setIsAuthenticated(false);
        throw error; // Re-throw the error to be handled by the caller (e.g., LoginPage)
    }
  };

  const logout = () => {
    apiLogout();
    sessionStorage.removeItem('user');
    setUser(null);
    setIsAuthenticated(false);
  };

  const value = { isAuthenticated, user, login, logout };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
