import api from './api';

export const authService = {
  login: async (username, password) => {
    try {
      console.log('🔐 Intentando login...', { username });
      
      const response = await api.post('/login', {
        username: username,
        password: password
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      console.log('✅ Login exitoso', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error en login:', error.response?.data || error.message);
      throw error;
    }
  },

  getCurrentUser: async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No token found');
      }
      
      const response = await api.get('/users/me');
      console.log('✅ Usuario actual obtenido:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error obteniendo usuario actual:', error.response?.data || error.message);
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    delete api.defaults.headers.common['Authorization'];
    console.log('🚪 Sesión cerrada');
  }
};