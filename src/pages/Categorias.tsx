// src/pages/Categorias.tsx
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
  IconButton,
  InputAdornment,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete, Search } from '@mui/icons-material';
import { Layout } from '../components/layout/Layout';
import { Loading } from '../components/common/Loading';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { categoriasService } from '../services/herramientasService';
import { Categoria } from '../types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export const Categorias: React.FC = () => {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [selectedCategoria, setSelectedCategoria] = useState<Categoria | null>(null);
  const [descripcion, setDescripcion] = useState('');
  const [searchTerm, setSearchTerm] = useState<string>('');

  useEffect(() => {
    cargarCategorias();
  }, []);

  const cargarCategorias = async () => {
    try {
      const data = await categoriasService.listar();
      setCategorias(data);
    } catch (error) {
      console.error('Error cargando categorías:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (categoria?: Categoria) => {
    if (categoria) {
      setSelectedCategoria(categoria);
      setDescripcion(categoria.descripcion);
    } else {
      setSelectedCategoria(null);
      setDescripcion('');
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedCategoria(null);
    setDescripcion('');
  };

  const handleSubmit = async () => {
    try {
      if (selectedCategoria) {
        await categoriasService.actualizar(selectedCategoria.idcategoria, { descripcion });
      } else {
        await categoriasService.crear({ descripcion });
      }
      await cargarCategorias();
      handleCloseDialog();
    } catch (error: any) {
      alert(error.response?.data?.mensaje || 'Error al guardar categoría');
    }
  };

  const handleDelete = async () => {
    if (selectedCategoria) {
      try {
        await categoriasService.eliminar(selectedCategoria.idcategoria);
        await cargarCategorias();
        setOpenConfirm(false);
        setSelectedCategoria(null);
      } catch (error: any) {
        alert(error.response?.data?.mensaje || 'Error al eliminar categoría');
      }
    }
  };

  // Filtrar categorías (agregar después de useEffect)
  const categoriasFiltradas = categorias.filter((categoria) => {
    if (!searchTerm || searchTerm.trim() === '') return true; // Si no hay búsqueda, mostrar todo
    const term = searchTerm.toLowerCase();
    return (
      (categoria.idcategoria.toString() || '').includes(term) ||
      (categoria.descripcion.toLowerCase() || '').includes(term)
    );
  });

  const columns: GridColDef[] = [
    { field: 'idcategoria', headerName: 'ID', width: 80 },
    { field: 'descripcion', headerName: 'Descripción', width: 400 },
    {
        field: 'fechareg',
        headerName: 'Fecha Registro',
        width: 180,
        valueFormatter: (value: any) => {
            return format(new Date(value), 'dd/MM/yyyy HH:mm', { locale: es });
        },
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
              setSelectedCategoria(params.row);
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
            Categorías
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Gestión de categorías de herramientas
          </Typography>
        </div>
        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenDialog()}>
          Nueva Categoría
        </Button>
      </Box>

      {/* Campo de búsqueda */}
      <Box sx={{ mb: 2 }}>
        <TextField
          fullWidth
          placeholder="Buscar por ID o descripción..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
          sx={{ maxWidth: 500 }}
        />
      </Box>

      <Card>
        <DataGrid
          rows={categoriasFiltradas}
          columns={columns}
          getRowId={(row) => row.idcategoria}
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
          {selectedCategoria ? 'Editar Categoría' : 'Nueva Categoría'}
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Descripción"
            margin="normal"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            required
            autoFocus
          />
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
        message={`¿Está seguro de eliminar la categoría "${selectedCategoria?.descripcion}"?`}
        onConfirm={handleDelete}
        onCancel={() => setOpenConfirm(false)}
      />
    </Layout>
  );
};