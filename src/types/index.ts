// src/types/index.ts

export interface Usuario {
  idusuario: number;
  user: string;
  nombre: string;
  tipousuario: 'sistema' | 'administrador' | 'almacen';
  estatus: string;
  fechareg: string;
  fechamod?: string;
}

export interface AuthResponse {
  token: string;
  usuario: Usuario;
}

export interface LoginCredentials {
  login: string;
  clave: string;
}

export interface Herramienta {
  idherramienta: number;
  codigoherramienta: string;
  idcategoria: number;
  categoria_nombre?: string;
  descripcion: string;
  cantidadminima: number;
  stock: number;
  cantidadprestada: number;
  cantidaddisponible: number;
  unidad: string;
  //almacen: string;
  estatus: string;
  ubicacion?: string;
  fechareg: string;
  codigosap?: string;
}

export interface Categoria {
  idcategoria: number;
  descripcion: string;
  fechareg: string;
}

export interface Pedido {
  idpedido: number;
  fechapedido: string;
  cedula: string;
  nombre_solicitante: string;
  correo_solicitante?: string;
  departamento: string;
  supervisor?: string;
  correosupervisor?: string;
  motivoprestamo?: string;
  observacion?: string;
  estatus: 'activo' | 'devuelto' | 'vencido' | 'parcial';
  total_items?: number;
  total_cantidad?: number;
  detalles?: DetallePedido[];
}

export interface DetallePedido {
  iddetpedido: number;
  idpedido: number;
  idherramienta: number;
  herramienta: string;
  herramienta_desc?: string;
  cantidad: number;
  cantidaddevuelta: number;
  fechadevolucion?: string;
  estatus: string;
}

export interface Trabajador {
  trabajador?: string;
  nombre?: string;
  sexo?: string;
  e_mail?: string;
  fkunidad?: number;
  supervisor?: string;
}

export interface DashboardStats {
  prestamos: {
    total: number;
    activos: number;
    vencidos: number;
    devueltos: number;
    parciales: number;
  };
  herramientas: {
    total: number;
    cantidadTotal: number;
    cantidadPrestada: number;
    cantidadDisponible: number;
  };
  graficos: {
    prestamosPorMes: Array<{ mes: string; total: number }>;
    herramientasMasPrestadas: Array<{
      descripcion: string;
      codigoherramienta: string;
      veces_prestada: number;
      cantidad_total_prestada: number;
    }>;
  };
  devolucionesPendientes: number;
}

export interface Alerta {
  idpedido: number;
  fechapedido: string;
  solicitante: string;
  cedula: string;
  fechadevolucion: string;
  herramienta: string;
  cantidad: number;
  cantidaddevuelta: number;
  dias_restantes: number;
}