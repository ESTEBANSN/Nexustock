import React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/auth';
import api from '../services/api';  

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        // Configurar el token en las cabeceras por defecto
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        const userData = await authService.getCurrentUser();
        setUser(userData);
        console.log('✅ Sesión restaurada:', userData);
      } catch (error) {
        console.error('❌ Error restaurando sesión:', error);
        localStorage.removeItem('token');
        delete api.defaults.headers.common['Authorization'];
      }
    }
    setLoading(false);
  };

  const login = async (username, password) => {
    try {
      const response = await authService.login(username, password);
      if (response.access_token) {
        // Guardar token en localStorage
        localStorage.setItem('token', response.access_token);
        
        // Configurar el token en las cabeceras por defecto
        api.defaults.headers.common['Authorization'] = `Bearer ${response.access_token}`;
        
        // Obtener datos del usuario
        const userData = await authService.getCurrentUser();
        setUser(userData);
        
        console.log('✅ Login completo exitoso');
        return true;
      }
      return false;
    } catch (error) {
      console.error('❌ Error en proceso de login:', error);
      return false;
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const value = {
    user,
    login,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}