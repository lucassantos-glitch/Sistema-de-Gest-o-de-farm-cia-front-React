
import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useNotification } from '../hooks/useNotification';

interface AuthContextType {
  isAuthenticated: boolean;
  login: (token: string) => void;
  logout: () => void;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const navigate = useNavigate();
  const { addNotification } = useNotification();

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      // Configura o header Authorization ao restaurar sessão
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  const login = (token: string) => {
    localStorage.setItem('authToken', token);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setIsAuthenticated(true);
    // Navega para o dashboard usando o roteador
    navigate('/dashboard');
    // Fallback para HashRouter caso o navigate falhe por algum motivo
    if (window && window.location && window.location.hash !== '#/dashboard') {
      window.location.hash = '/dashboard';
    }
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    delete api.defaults.headers.common['Authorization'];
    setIsAuthenticated(false);
    addNotification('Logout realizado com sucesso.', 'info');
    navigate('/login');
  };
  
  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
