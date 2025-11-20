// src/pages/Herramientas.tsx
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
  InputAdornment,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete, Search, /*SportsHockey*/ } from '@mui/icons-material';
import { Layout } from '../components/layout/Layout';
import { Loading } from '../components/common/Loading';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { herramientasService, categoriasService } from '../services/herramientasService';
import { Herramienta, Categoria } from '../types';
import { useAuth } from '../context/AuthContext';

export const Herramientas: React.FC = () => {
  const { usuario } = useAuth();
  const [herramientas, setHerramientas] = useState<Herramienta[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [selectedHerramienta, setSelectedHerramienta] = useState<Herramienta | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>(''); // ✅ Tipado explícito
  const [formData, setFormData] = useState({
    codigoherramienta: '',
    idcategoria: 0,
    descripcion: '',
    cantidadminima: 0,
    stock: 0,
    unidad: '',
    codigosap: '',
    ubicacion: '',
    estatus: 'activo',
  });

  const puedeEditar = usuario?.tipousuario === 'sistema' || usuario?.tipousuario === 'administrador';

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [herramientasData, categoriasData] = await Promise.all([
        herramientasService.listar(),
        categoriasService.listar(),
      ]);
      setHerramientas(herramientasData);
      setCategorias(categoriasData);
    } catch (error) {
      console.error('Error cargando datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (herramienta?: Herramienta) => {
    if (herramienta) {
      setSelectedHerramienta(herramienta);
      setFormData({
        codigoherramienta: herramienta.codigoherramienta,
        idcategoria: herramienta.idcategoria,
        descripcion: herramienta.descripcion,
        cantidadminima: herramienta.cantidadminima,
        stock: herramienta.stock,
        unidad: herramienta.unidad,
        codigosap: herramienta.codigosap || '',
        ubicacion: herramienta.ubicacion || '',
        estatus: herramienta.estatus,
      });
    } else {
      setSelectedHerramienta(null);
      setFormData({
        codigoherramienta: '',
        idcategoria: categorias[0]?.idcategoria || 0,
        descripcion: '',
        cantidadminima: 0,
        stock: 0,
        unidad: '',
        codigosap: '',
        ubicacion: '',
        estatus: 'activo',
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedHerramienta(null);
  };

  const handleSubmit = async () => {
    try {
      if (selectedHerramienta) {
        await herramientasService.actualizar(selectedHerramienta.idherramienta, formData);
      } else {
        await herramientasService.crear(formData);
      }
      await cargarDatos();
      handleCloseDialog();
    } catch (error: any) {
      alert(error.response?.data?.mensaje || 'Error al guardar herramienta');
    }
  };

  const handleDelete = async () => {
    if (selectedHerramienta) {
      try {
        await herramientasService.eliminar(selectedHerramienta.idherramienta);
        await cargarDatos();
        setOpenConfirm(false);
        setSelectedHerramienta(null);
      } catch (error: any) {
        alert(error.response?.data?.mensaje || 'Error al eliminar herramienta');
      }
    }
  };

  // ✅ Filtrar herramientas con validación de seguridad
  const herramientasFiltradas = herramientas.filter((herramienta) => {
    if (!searchTerm || searchTerm.trim() === '') return true; // Si no hay búsqueda, mostrar todo
    
    const term = searchTerm.toLowerCase();
    
    return (
      (herramienta.idherramienta?.toString() || '').includes(term) ||
      (herramienta.codigoherramienta || '').toLowerCase().includes(term) ||
      (herramienta.descripcion || '').toLowerCase().includes(term) ||
      (herramienta.categoria_nombre || '').toLowerCase().includes(term) ||
      (herramienta.codigosap || '').toLowerCase().includes(term) ||
      (herramienta.estatus || '').toLowerCase().includes(term) ||
      (herramienta.ubicacion || '').toLowerCase().includes(term)
    );
  });

  const columns: GridColDef[] = [
    { field: 'codigoherramienta', headerName: 'Código', width: 120 },
    { field: 'descripcion', headerName: 'Descripción', width: 250 },
    { field: 'categoria_nombre', headerName: 'Categoría', width: 150 },
    { field: 'cantidadminima', headerName: 'Total', width: 80, align: 'center' },
    { field: 'stock', headerName: 'Stock', width: 80, align: 'center' },
    { 
      field: 'cantidadprestada', 
      headerName: 'Prestadas', 
      width: 100, 
      align: 'center',
      renderCell: (params) => (
        <Chip 
          label={params.value || 0} 
          color={params.value > 0 ? 'warning' : 'default'} 
          size="small" 
        />
      ),
    },
    { 
      field: 'cantidaddisponible', 
      headerName: 'Disponibles', 
      width: 110, 
      align: 'center',
      renderCell: (params) => (
        <Chip 
          label={params.value || 0} 
          color={params.value > 0 ? 'success' : 'error'} 
          size="small" 
        />
      ),
    },
    { field: 'unidad', headerName: 'Unidad', width: 100 },
    { field: 'codigosap', headerName: 'Cod. Sap', width: 120 },
    {
      field: 'estatus',
      headerName: 'Estatus',
      width: 100,
      renderCell: (params) => (
        <Chip
          label={params.value || 'N/A'}
          color={params.value === 'activo' ? 'success' : 'default'}
          size="small"
        />
      ),
    },
    ...(puedeEditar ? [{
      field: 'acciones',
      headerName: 'Acciones',
      width: 120,
      sortable: false,
      renderCell: (params: any) => (
        <>
          <IconButton size="small" onClick={() => handleOpenDialog(params.row)}>
            <Edit fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            color="error"
            onClick={() => {
              setSelectedHerramienta(params.row);
              setOpenConfirm(true);
            }}
          >
            <Delete fontSize="small" />
          </IconButton>
        </>
      ),
    }] : []),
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
            Inventario de Herramientas
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Gestión del inventario de herramientas
          </Typography>
        </div>
        {puedeEditar && (
          <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenDialog()}>
            Nueva Herramienta
          </Button>
        )}
      </Box>

      {/* ✅ Campo de búsqueda */}
      <Box sx={{ mb: 2 }}>
        <TextField
          fullWidth
          placeholder="Buscar por código, descripción, categoría, almacén, ubicación o estatus..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
          sx={{ maxWidth: 700 }}
        />
      </Box>

      <Card>
        <DataGrid
          rows={herramientasFiltradas}
          columns={columns}
          getRowId={(row) => row.idherramienta}
          initialState={{
            pagination: { paginationModel: { pageSize: 10 } },
          }}
          pageSizeOptions={[5, 10, 25, 50, 100]}
          disableRowSelectionOnClick
          autoHeight
        />
      </Card>

      {/* Dialog Crear/Editar */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedHerramienta ? 'Editar Herramienta' : 'Nueva Herramienta'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mt: 1 }}>
            <TextField
              label="Código"
              value={formData.codigoherramienta}
              onChange={(e) => setFormData({ ...formData, codigoherramienta: e.target.value })}
              disabled={!!selectedHerramienta}
              required
            />
            <TextField
              select
              label="Categoría"
              value={formData.idcategoria}
              onChange={(e) => setFormData({ ...formData, idcategoria: Number(e.target.value) })}
              required
            >
              {categorias.map((cat) => (
                <MenuItem key={cat.idcategoria} value={cat.idcategoria}>
                  {cat.descripcion}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Descripción"
              value={formData.descripcion}
              onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              required
              sx={{ gridColumn: '1 / -1' }}
            />
            <TextField
              label="Cant. Mínima"
              type="number"
              value={formData.cantidadminima}
              onChange={(e) => setFormData({ ...formData, cantidadminima: Number(e.target.value) })}
              required
            />
            <TextField
              label="Stock"
              type="number"
              value={formData.stock}
              onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
              required
            />
            <TextField
              label="Unidad"
              value={formData.unidad}
              onChange={(e) => setFormData({ ...formData, unidad: e.target.value })}
              placeholder="Ej: Unidad, Metro, Litro"
              required
            />
            <TextField
              label="Cod. Sap"
              value={formData.codigosap}
              onChange={(e) => setFormData({ ...formData, codigosap: e.target.value })}
              required
            />
            <TextField
              label="Ubicación"
              value={formData.ubicacion}
              onChange={(e) => setFormData({ ...formData, ubicacion: e.target.value })}
              placeholder="Opcional"
            />
            <TextField
              select
              label="Estatus"
              value={formData.estatus}
              onChange={(e) => setFormData({ ...formData, estatus: e.target.value })}
              required
            >
              <MenuItem value="activo">Activo</MenuItem>
              <MenuItem value="inactivo">Inactivo</MenuItem>
            </TextField>
          </Box>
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
        message={`¿Está seguro de desactivar la herramienta "${selectedHerramienta?.descripcion}"?`}
        onConfirm={handleDelete}
        onCancel={() => setOpenConfirm(false)}
      />
    </Layout>
  );
};