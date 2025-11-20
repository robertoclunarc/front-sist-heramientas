// src/services/authService.ts
import { api } from './api';
import { LoginCredentials, AuthResponse } from '../types';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', credentials);
    return response.data;
  },

  async verificarToken(): Promise<{ valido: boolean; usuario: any }> {
    const response = await api.get('/auth/verificar');
    return response.data;
  },

  async cambiarClave(claveActual: string, claveNueva: string): Promise<void> {
    await api.post('/auth/cambiar-clave', { claveActual, claveNueva });
  },

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
  },

  getToken(): string | null {
    return localStorage.getItem('token');
  },

  getUsuario(): any {
    const usuario = localStorage.getItem('usuario');
    return usuario ? JSON.parse(usuario) : null;
  },
};