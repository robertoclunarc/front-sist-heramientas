// src/pages/Usuarios.tsx
import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  IconButton,
  Chip,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete } from '@mui/icons-material';
import { Layout } from '../components/layout/Layout';
import { Loading } from '../components/common/Loading';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { usuariosService } from '../services/usuariosService';
import { Usuario } from '../types';

export const Usuarios: React.FC = () => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [selectedUsuario, setSelectedUsuario] = useState<Usuario | null>(null);
  const [formData, setFormData] = useState({
    user: '',
    clave: '',
    nombre: '',
    tipousuario: 'almacen' as 'sistema' | 'administrador' | 'almacen',
    estatus: 'activo',
  });

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    try {
      const data = await usuariosService.listar();
      setUsuarios(data);
    } catch (error) {
      console.error('Error cargando usuarios:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (usuario?: Usuario) => {
    if (usuario) {
      setSelectedUsuario(usuario);
      setFormData({
        user: usuario.user,
        clave: '',
        nombre: usuario.nombre,
        tipousuario: usuario.tipousuario,
        estatus: usuario.estatus,
      });
    } else {
      setSelectedUsuario(null);
      setFormData({
        user: '',
        clave: '',
        nombre: '',
        tipousuario: 'almacen',
        estatus: 'activo',
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedUsuario(null);
  };

  const handleSubmit = async () => {
    try {
      if (selectedUsuario) {
        await usuariosService.actualizar(selectedUsuario.idusuario, formData);
      } else {
        await usuariosService.crear(formData);
      }
      await cargarUsuarios();
      handleCloseDialog();
    } catch (error: any) {
      alert(error.response?.data?.mensaje || 'Error al guardar usuario');
    }
  };

  const handleDelete = async () => {
    if (selectedUsuario) {
      try {
        await usuariosService.eliminar(selectedUsuario.idusuario);
        await cargarUsuarios();
        setOpenConfirm(false);
        setSelectedUsuario(null);
      } catch (error: any) {
        alert(error.response?.data?.mensaje || 'Error al eliminar usuario');
      }
    }
  };

  const columns: GridColDef[] = [
    { field: 'idusuario', headerName: 'ID', width: 80 },
    { field: 'user', headerName: 'Usuario', width: 150 },
    { field: 'nombre', headerName: 'Nombre', width: 250 },
    {
      field: 'tipousuario',
      headerName: 'Perfil',
      width: 150,
      renderCell: (params) => (
        <Chip
          label={params.value.toUpperCase()}
          color={
            params.value === 'sistema'
              ? 'error'
              : params.value === 'administrador'
              ? 'primary'
              : 'default'
          }
          size="small"
        />
      ),
    },
    {
      field: 'estatus',
      headerName: 'Estatus',
      width: 120,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={params.value === 'activo' ? 'success' : 'default'}
          size="small"
        />
      ),
    },
    {
      field: 'acciones',
      headerName: 'Acciones',
      width: 120,
      sortable: false,
      renderCell: (params) => (
        <>
          <IconButton size="small" onClick={() => handleOpenDialog(params.row)}>
            <Edit fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            color="error"
            onClick={() => {
              setSelectedUsuario(params.row);
              setOpenConfirm(true);
            }}
          >
            <Delete fontSize="small" />
          </IconButton>
        </>
      ),
    },
  ];

  if (loading) {
    return (
      <Layout>
        <Loading />
      </Layout>
    );
  }

  return (
    <Layout>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
            Usuarios
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Gestión de usuarios del sistema
          </Typography>
        </div>
        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenDialog()}>
          Nuevo Usuario
        </Button>
      </Box>

      <Card>
        <DataGrid
          rows={usuarios}
          columns={columns}
          getRowId={(row) => row.idusuario}
          initialState={{
            pagination: { paginationModel: { pageSize: 10 } },
          }}
          pageSizeOptions={[5, 10, 25, 50]}
          disableRowSelectionOnClick
          autoHeight
        />
      </Card>

      {/* Dialog Crear/Editar */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedUsuario ? 'Editar Usuario' : 'Nuevo Usuario'}
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Usuario (Login)"
            margin="normal"
            value={formData.user}
            onChange={(e) => setFormData({ ...formData, user: e.target.value })}
            disabled={!!selectedUsuario}
          />
          <TextField
            fullWidth
            label={selectedUsuario ? 'Nueva Contraseña (dejar vacío para no cambiar)' : 'Contraseña'}
            type="password"
            margin="normal"
            value={formData.clave}
            onChange={(e) => setFormData({ ...formData, clave: e.target.value })}
            required={!selectedUsuario}
          />
          <TextField
            fullWidth
            label="Nombre Completo"
            margin="normal"
            value={formData.nombre}
            onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
            required
          />
          <TextField
            fullWidth
            select
            label="Perfil"
            margin="normal"
            value={formData.tipousuario}
            onChange={(e) => setFormData({ ...formData, tipousuario: e.target.value as any })}
            required
          >
            <MenuItem value="almacen">Almacén</MenuItem>
            <MenuItem value="administrador">Administrador</MenuItem>
            <MenuItem value="sistema">Sistema</MenuItem>
          </TextField>
          <TextField
            fullWidth
            select
            label="Estatus"
            margin="normal"
            value={formData.estatus}
            onChange={(e) => setFormData({ ...formData, estatus: e.target.value })}
            required
          >
            <MenuItem value="activo">Activo</MenuItem>
            <MenuItem value="inactivo">Inactivo</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancelar</Button>
          <Button variant="contained" onClick={handleSubmit}>
            Guardar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        open={openConfirm}
        title="Confirmar Eliminación"
        message={`¿Está seguro de desactivar el usuario "${selectedUsuario?.nombre}"?`}
        onConfirm={handleDelete}
        onCancel={() => setOpenConfirm(false)}
      />
    </Layout>
  );
};