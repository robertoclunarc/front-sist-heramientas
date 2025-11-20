// src/services/herramientasService.ts
import { api } from './api';
import { Herramienta, Categoria } from '../types';

export const herramientasService = {
  async listar(): Promise<Herramienta[]> {
    const response = await api.get('/herramientas');
    return response.data;
  },

  async obtenerPorId(id: number): Promise<Herramienta> {
    const response = await api.get(`/herramientas/${id}`);
    return response.data;
  },

  async crear(herramienta: Partial<Herramienta>): Promise<{ mensaje: string; idherramienta: number }> {
    const response = await api.post('/herramientas', herramienta);
    return response.data;
  },

  async actualizar(id: number, herramienta: Partial<Herramienta>): Promise<{ mensaje: string }> {
    const response = await api.put(`/herramientas/${id}`, herramienta);
    return response.data;
  },

  async eliminar(id: number): Promise<{ mensaje: string }> {
    const response = await api.delete(`/herramientas/${id}`);
    return response.data;
  },
};

export const categoriasService = {
  async listar(): Promise<Categoria[]> {
    const response = await api.get('/categorias');
    return response.data;
  },

  async crear(categoria: { descripcion: string }): Promise<{ mensaje: string; idcategoria: number }> {
    const response = await api.post('/categorias', categoria);
    return response.data;
  },

  async actualizar(id: number, categoria: { descripcion: string }): Promise<{ mensaje: string }> {
    const response = await api.put(`/categorias/${id}`, categoria);
    return response.data;
  },

  async eliminar(id: number): Promise<{ mensaje: string }> {
    const response = await api.delete(`/categorias/${id}`);
    return response.data;
  },
};