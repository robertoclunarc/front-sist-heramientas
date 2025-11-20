// src/services/usuariosService.ts
import { api } from './api';
import { Usuario } from '../types';

export const usuariosService = {
  async listar(): Promise<Usuario[]> {
    const response = await api.get('/usuarios');
    return response.data;
  },

  async obtenerPorId(id: number): Promise<Usuario> {
    const response = await api.get(`/usuarios/${id}`);
    return response.data;
  },

  async crear(usuario: Partial<Usuario> & { clave: string }): Promise<{ mensaje: string; idusuario: number }> {
    const response = await api.post('/usuarios', usuario);
    return response.data;
  },

  async actualizar(id: number, usuario: Partial<Usuario>): Promise<{ mensaje: string }> {
    console.log('Actualizar usuario:', id, usuario);
    const response = await api.put(`/usuarios/${id}`, usuario);
    return response.data;
  },

  async eliminar(id: number): Promise<{ mensaje: string }> {
    const response = await api.delete(`/usuarios/${id}`);
    return response.data;
  },
};