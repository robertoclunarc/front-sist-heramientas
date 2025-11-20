// src/utils/helpers.ts
import { format, parseISO, differenceInDays } from 'date-fns';
import { es } from 'date-fns/locale';

/**
 * Formatea una fecha a formato dd/MM/yyyy
 */
export const formatearFecha = (fecha: string | Date): string => {
  try {
    const date = typeof fecha === 'string' ? parseISO(fecha) : fecha;
    return format(date, 'dd/MM/yyyy', { locale: es });
  } catch (error) {
    return '-';
  }
};

/**
 * Formatea una fecha con hora a formato dd/MM/yyyy HH:mm
 */
export const formatearFechaHora = (fecha: string | Date): string => {
  try {
    const date = typeof fecha === 'string' ? parseISO(fecha) : fecha;
    return format(date, 'dd/MM/yyyy HH:mm', { locale: es });
  } catch (error) {
    return '-';
  }
};

/**
 * Calcula los días restantes entre dos fechas
 */
export const calcularDiasRestantes = (fechaDevolucion: string | Date): number => {
  try {
    const fecha = typeof fechaDevolucion === 'string' ? parseISO(fechaDevolucion) : fechaDevolucion;
    return differenceInDays(fecha, new Date());
  } catch (error) {
    return 0;
  }
};

/**
 * Obtiene el color según el estado del préstamo
 */
export const getEstatusColor = (estatus: string): 'primary' | 'success' | 'error' | 'warning' | 'default' => {
  switch (estatus.toLowerCase()) {
    case 'activo':
      return 'primary';
    case 'devuelto':
      return 'success';
    case 'vencido':
      return 'error';
    case 'parcial':
      return 'warning';
    default:
      return 'default';
  }
};

/**
 * Formatea un número con separadores de miles
 */
export const formatearNumero = (numero: number): string => {
  return new Intl.NumberFormat('es-VE').format(numero);
};

/**
 * Valida si una cédula venezolana es válida
 */
export const validarCedula = (cedula: string): boolean => {
  const cedulaRegex = /^[VE]-?\d{6,8}$/i;
  return cedulaRegex.test(cedula);
};

/**
 * Formatea una cédula agregando el prefijo V- si no lo tiene
 */
export const formatearCedula = (cedula: string): string => {
  const soloNumeros = cedula.replace(/\D/g, '');
  return `V-${soloNumeros}`;
};