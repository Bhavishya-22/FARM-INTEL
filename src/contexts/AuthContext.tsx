import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import Papa from 'papaparse';

interface User {
  username: string;
  password: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  signup: (username: string, password: string, email: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    // Load users from CSV
    fetch('/users.csv')
      .then(response => response.text())
      .then(csv => {
        Papa.parse(csv, {
          header: true,
          complete: (results) => {
            setUsers(results.data as User[]);
          }
        });
      });

    // Load additional users from localStorage
    const storedUsers = localStorage.getItem('additionalUsers');
    if (storedUsers) {
      const additionalUsers = JSON.parse(storedUsers);
      setUsers(prev => [...prev, ...additionalUsers]);
    }

    // Check if user is logged in
    const loggedInUser = localStorage.getItem('loggedInUser');
    if (loggedInUser) {
      setUser(JSON.parse(loggedInUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    const foundUser = users.find(u => u.username === username && u.password === password);
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('loggedInUser', JSON.stringify(foundUser));
      return true;
    }
    return false;
  };

  const signup = async (username: string, password: string, email: string): Promise<boolean> => {
    const existingUser = users.find(u => u.username === username || u.email === email);
    if (existingUser) {
      return false; // User already exists
    }
    const newUser: User = { username, password, email };
    const additionalUsers = JSON.parse(localStorage.getItem('additionalUsers') || '[]');
    additionalUsers.push(newUser);
    localStorage.setItem('additionalUsers', JSON.stringify(additionalUsers));
    setUsers(prev => [...prev, newUser]);
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('loggedInUser');
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};