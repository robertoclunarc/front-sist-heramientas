// src/services/prestamosService.ts
import { api } from './api';
import { Pedido, Trabajador, DashboardStats, Alerta } from '../types';

export const prestamosService = {
  async listar(limit?: number, offset?: number): Promise<{ pedidos: Pedido[]; total: number }> {
    const params = new URLSearchParams();
    if (limit) params.append('limit', limit.toString());
    if (offset) params.append('offset', offset.toString());
    const response = await api.get(`/pedidos?${params.toString()}`);
    return response.data;
  },

  async obtenerPorId(id: number): Promise<Pedido> {
    const response = await api.get(`/pedidos/${id}`);
    return response.data;
  },

  async crear(pedido: any): Promise<{ mensaje: string; idpedido: number }> {
    const response = await api.post('/pedidos', pedido);
    return response.data;
  },

  async registrarDevolucion(devolucion: any): Promise<{ mensaje: string; estatus: string }> {
    const response = await api.post('/pedidos/devolucion', devolucion);
    return response.data;
  },

  async obtenerTrabajadores(): Promise<Trabajador[]> {
    const response = await api.get('/pedidos/trabajadores');
    return response.data;
  },
};

export const dashboardService = {
  async obtenerEstadisticas(): Promise<DashboardStats> {
    const response = await api.get('/dashboard/estadisticas');
    return response.data;
  },

  async obtenerAlertas(): Promise<Alerta[]> {
    const response = await api.get('/dashboard/alertas');
    return response.data;
  },
};