import { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { User, AuthContextType } from '../types'; 
import * as apiService from '../services/apiService';

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem('helpdesk_token') || sessionStorage.getItem('helpdesk_token');
    const storedUser = localStorage.getItem('helpdesk_user') || sessionStorage.getItem('helpdesk_user');
    
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = async (username: string, password: string, rememberMe: boolean) => {
    const data = await apiService.login(username, password);
    setToken(data.token);
    setUser(data.user);

    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem('helpdesk_token', data.token);
    storage.setItem('helpdesk_user', JSON.stringify(data.user));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('helpdesk_token');
    localStorage.removeItem('helpdesk_user');
    sessionStorage.removeItem('helpdesk_token');
    sessionStorage.removeItem('helpdesk_user');
  };

  // Nova função para atualizar os dados do usuário
  const updateUser = (newUserData: Partial<User>) => {
      const updatedUser = { ...user, ...newUserData };
      setUser(updatedUser as User);

      // Atualiza também no storage
      if (localStorage.getItem('helpdesk_user')) {
          localStorage.setItem('helpdesk_user', JSON.stringify(updatedUser));
      }
      if (sessionStorage.getItem('helpdesk_user')) {
          sessionStorage.setItem('helpdesk_user', JSON.stringify(updatedUser));
      }
  };


  const value = {
    user,
    token,
    isAuthenticated: !!token,
    login,
    logout,
    updateUser, // Expor a função
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};