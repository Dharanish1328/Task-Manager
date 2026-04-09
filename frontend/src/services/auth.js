import { authAPI } from './api';
import jwt_decode from 'jwt-decode';

class AuthService {
  constructor() {
    this.token = localStorage.getItem('token');
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
    this.refreshToken = localStorage.getItem('refreshToken');
  }

  async login(username, password) {
    try {
      const response = await authAPI.login(username, password);
      const { access_token, user, refresh_token } = response.data;
      
      this.setSession(access_token, refresh_token, user);
      return { success: true, user };
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Login failed' };
    }
  }

  async register(userData) {
    try {
      const response = await authAPI.register(userData);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Registration failed' 
      };
    }
  }

  logout() {
    this.clearSession();
    authAPI.logout();
  }

  setSession(token, refreshToken, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('user', JSON.stringify(user));
    
    this.token = token;
    this.refreshToken = refreshToken;
    this.user = user;
  }

  clearSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    
    this.token = null;
    this.refreshToken = null;
    this.user = null;
  }

  getToken() {
    return this.token;
  }

  getUser() {
    return this.user;
  }

  isAuthenticated() {
    return !!this.token && !this.isTokenExpired();
  }

  isAdmin() {
    return this.user?.role === 'admin';
  }

  isCreator() {
    return this.user?.role === 'creator';
  }

  isTokenExpired() {
    if (!this.token) return true;
    
    try {
      const decoded = jwt_decode(this.token);
      const currentTime = Date.now() / 1000;
      return decoded.exp < currentTime;
    } catch (error) {
      return true;
    }
  }

  getTokenExpiry() {
    if (!this.token) return null;
    
    try {
      const decoded = jwt_decode(this.token);
      return new Date(decoded.exp * 1000);
    } catch (error) {
      return null;
    }
  }

  async refreshToken() {
    try {
      const response = await api.post('/auth/refresh', {
        refresh_token: this.refreshToken
      });
      
      const { access_token, refresh_token } = response.data;
      this.setSession(access_token, refresh_token, this.user);
      return true;
    } catch (error) {
      this.logout();
      return false;
    }
  }
}

export default new AuthService();