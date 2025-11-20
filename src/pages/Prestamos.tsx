// src/pages/Prestamos.tsx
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
  Chip,
  Autocomplete,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  MenuItem,
  InputAdornment,
} from '@mui/material';
//import Grid from '@mui/material/Grrid2';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { Add, Visibility, AssignmentReturn, Delete, Search } from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { es } from 'date-fns/locale';
import { format } from 'date-fns';
import { Layout } from '../components/layout/Layout';
import { Loading } from '../components/common/Loading';
import { prestamosService } from '../services/prestamosService';
import { herramientasService } from '../services/herramientasService';
import { Pedido, Trabajador, Herramienta, DetallePedido } from '../types';

export const Prestamos: React.FC = () => {
  const [prestamos, setPrestamos] = useState<Pedido[]>([]);
  const [trabajadores, setTrabajadores] = useState<Trabajador[]>([]);
  const [herramientas, setHerramientas] = useState<Herramienta[]>([]);
  const [loading, setLoading] = useState(true);
  const [openNuevo, setOpenNuevo] = useState(false);
  const [openDetalle, setOpenDetalle] = useState(false);
  const [openDevolucion, setOpenDevolucion] = useState(false);
  const [selectedPedido, setSelectedPedido] = useState<Pedido | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Form nuevo préstamo
  const [trabajadorSeleccionado, setTrabajadorSeleccionado] = useState<Trabajador | null>(null);
  const [formPrestamo, setFormPrestamo] = useState({
    departamento: '',
    motivoprestamo: '',
    observacion: '',
  });
  const [detallesPrestamo, setDetallesPrestamo] = useState<Array<{
    idherramienta: number;
    herramienta: string;
    cantidad: number;
    fechadevolucion: Date | null;
  }>>([]);

  // Form devolución
  const [devolucionItems, setDevolucionItems] = useState<Array<{
    iddetpedido: number;
    idherramienta: number;
    codigoherramienta: string;
    herramienta: string;
    cantidadPendiente: number;
    cantidadDevolver: number;
  }>>([]);
  const [observacionDevolucion, setObservacionDevolucion] = useState('');

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [prestamosData, trabajadoresData, herramientasData] = await Promise.all([
        prestamosService.listar(),
        prestamosService.obtenerTrabajadores(),
        herramientasService.listar(),
      ]);
      setPrestamos(prestamosData.pedidos);
      setTrabajadores(trabajadoresData);
      setHerramientas(herramientasData.filter(h => h.estatus === 'activo'));
    } catch (error) {
      console.error('Error cargando datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAgregarHerramienta = () => {
    setDetallesPrestamo([
      ...detallesPrestamo,
      { idherramienta: 0, herramienta: '', cantidad: 1, fechadevolucion: null },
    ]);
  };

  const handleEliminarHerramienta = (index: number) => {
    setDetallesPrestamo(detallesPrestamo.filter((_, i) => i !== index));
  };

  const handleSubmitPrestamo = async () => {
    if (!trabajadorSeleccionado) {
      alert('Debe seleccionar un trabajador');
      return;
    }

    if (detallesPrestamo.length === 0) {
      alert('Debe agregar al menos una herramienta');
      return;
    }

    const detallesValidos = detallesPrestamo.every(
      (d) => d.idherramienta > 0 && d.cantidad > 0 && d.fechadevolucion
    );

    if (!detallesValidos) {
      alert('Complete todos los datos de las herramientas');
      return;
    }

    try {
      await prestamosService.crear({
        cedula: trabajadorSeleccionado.trabajador,
        nombreSolicitante: trabajadorSeleccionado.nombre,
        emailSolicitante: trabajadorSeleccionado.e_mail,
        sexo: trabajadorSeleccionado.sexo,
        departamento: formPrestamo.departamento,
        motivoprestamo: formPrestamo.motivoprestamo,
        observacion: formPrestamo.observacion,
        detalles: detallesPrestamo.map((d) => ({
          idherramienta: d.idherramienta,
          cantidad: d.cantidad,
          fechadevolucion: d.fechadevolucion ? format(d.fechadevolucion, 'yyyy-MM-dd') : null,
        })),
      });

      alert('Préstamo registrado exitosamente');
      await cargarDatos();
      handleCloseNuevo();
    } catch (error: any) {
      alert(error.response?.data?.mensaje || 'Error al registrar préstamo');
    }
  };

  const handleCloseNuevo = () => {
    setOpenNuevo(false);
    setTrabajadorSeleccionado(null);
    setFormPrestamo({ departamento: '', motivoprestamo: '', observacion: '' });
    setDetallesPrestamo([]);
  };

  const handleVerDetalle = async (pedido: Pedido) => {
    try {
      const detalle = await prestamosService.obtenerPorId(pedido.idpedido);
      setSelectedPedido(detalle);
      setOpenDetalle(true);
    } catch (error) {
      console.error('Error obteniendo detalle:', error);
    }
  };

  const handleOpenDevolucion = async (pedido: Pedido) => {
    try {
      const detalle = await prestamosService.obtenerPorId(pedido.idpedido);
      setSelectedPedido(detalle);

      const items = detalle.detalles
        ?.filter((d: DetallePedido) => d.estatus !== 'devuelto')
        .map((d: DetallePedido) => ({
          iddetpedido: d.iddetpedido,
          idherramienta: d.idherramienta,
          codigoherramienta: herramientas.find(h => h.idherramienta === d.idherramienta)?.codigoherramienta || '',
          herramienta: d.herramienta,
          cantidadPendiente: d.cantidad - (d.cantidaddevuelta || 0),
          cantidadDevolver: d.cantidad - (d.cantidaddevuelta || 0),
        })) || [];

      setDevolucionItems(items);
      setObservacionDevolucion('');
      setOpenDevolucion(true);
    } catch (error) {
      console.error('Error preparando devolución:', error);
    }
  };

  // Filtrar préstamos (agregar después de useEffect)
  const prestamosFiltrados = prestamos.filter((prestamo) => {
    if (!searchTerm || searchTerm.trim() === '') return true; // Si no hay búsqueda, mostrar todo
    const term = searchTerm.toLowerCase();
    return (
      (prestamo.idpedido.toString() || '').includes(term) ||
      (prestamo.nombre_solicitante.toLowerCase() || '').includes(term) ||
      (prestamo.cedula.toLowerCase() || '').includes(term) ||
      (prestamo.departamento.toLowerCase() || '').includes(term) ||
      (prestamo.estatus.toLowerCase() || '').includes(term)
    );
  });

  const handleSubmitDevolucion = async () => {
    if (!selectedPedido) return;

    const itemsADevolver = devolucionItems.filter((item) => item.cantidadDevolver > 0);

    if (itemsADevolver.length === 0) {
      alert('Debe devolver al menos una herramienta');
      return;
    }

    try {
      await prestamosService.registrarDevolucion({
        idpedido: selectedPedido.idpedido,
        observacion: observacionDevolucion,
        usuarioreg: 'current_user', // Reemplazar con el usuario actual
        devoluciones: itemsADevolver.map((item) => ({
          iddetpedido: item.iddetpedido,
          idherramienta: item.idherramienta,
          codigoherramienta: item.codigoherramienta,
          cantidaddevuelta: item.cantidadDevolver,
        })),
      });

      alert('Devolución registrada exitosamente');
      await cargarDatos();
      setOpenDevolucion(false);
      setSelectedPedido(null);
    } catch (error: any) {
      alert(error.response?.data?.mensaje || 'Error al registrar devolución');
    }
  };

  const getEstatusColor = (estatus: string) => {
    switch (estatus) {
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

  const columns: GridColDef[] = [
    { field: 'idpedido', headerName: 'ID', width: 80 },
    {
    field: 'fecha',
    headerName: 'Fecha',
    width: 120,
    valueFormatter: (value: any) => format(new Date(value), 'dd/MM/yyyy'),
    },
    { field: 'nombre_solicitante', headerName: 'Solicitante', width: 200 },
    { field: 'cedula', headerName: 'Cédula', width: 120 },
    { field: 'departamento', headerName: 'Área', width: 150 },
    { field: 'total_items', headerName: 'Items', width: 80, align: 'center' },
    {
      field: 'estatus',
      headerName: 'Estatus',
      width: 120,
      renderCell: (params) => (
        <Chip label={params.value} color={getEstatusColor(params.value)} size="small" />
      ),
    },
    {
      field: 'acciones',
      headerName: 'Acciones',
      width: 150,
      sortable: false,
      renderCell: (params) => (
        <>
          <IconButton size="small" onClick={() => handleVerDetalle(params.row)}>
            <Visibility fontSize="small" />
          </IconButton>
          {params.row.estatus !== 'devuelto' && (
            <IconButton size="small" color="primary" onClick={() => handleOpenDevolucion(params.row)}>
              <AssignmentReturn fontSize="small" />
            </IconButton>
          )}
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
            Préstamos
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Gestión de préstamos de herramientas
          </Typography>
        </div>
        <Button variant="contained" startIcon={<Add />} onClick={() => setOpenNuevo(true)}>
          Nuevo Préstamo
        </Button>
      </Box>

      {/* Campo de búsqueda */}
      <Box sx={{ mb: 2 }}>
        <TextField
          fullWidth
          placeholder="Buscar por ID, solicitante, cédula, área o estatus..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
          sx={{ maxWidth: 600 }}
        />
      </Box>

      <Card>
        <DataGrid
          rows={prestamosFiltrados}
          columns={columns}
          getRowId={(row) => row.idpedido}
          initialState={{
            pagination: { paginationModel: { pageSize: 10 } },
            sorting: { sortModel: [{ field: 'idpedido', sort: 'desc' }] },
          }}
          pageSizeOptions={[5, 10, 25, 50]}
          disableRowSelectionOnClick
          autoHeight
        />
      </Card>

      {/* Dialog Nuevo Préstamo */}
      <Dialog open={openNuevo} onClose={handleCloseNuevo} maxWidth="md" fullWidth>
  <DialogTitle>Nuevo Préstamo</DialogTitle>

  <DialogContent>
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={es}>
      
      {/* FILA 1 */}
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Autocomplete
            options={trabajadores}
            getOptionLabel={(option) => `${option.nombre} - ${option.trabajador}`}
            value={trabajadorSeleccionado}
            onChange={(_, newValue) => setTrabajadorSeleccionado(newValue)}
            renderInput={(params) => (
              <TextField {...params} fullWidth label="Trabajador" required />
            )}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            fullWidth
            label="Área"
            value={formPrestamo.departamento}
            onChange={(e) => setFormPrestamo({ ...formPrestamo, departamento: e.target.value })}
            required
          />
        </Grid>
      </Grid>

      {/* FILA 2 */}
      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            fullWidth
            multiline
            rows={2}
            label="Motivo del Préstamo"
            value={formPrestamo.motivoprestamo}
            onChange={(e) =>
              setFormPrestamo({ ...formPrestamo, motivoprestamo: e.target.value })
            }
            required
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            fullWidth
            multiline
            rows={2}
            label="Observaciones"
            value={formPrestamo.observacion}
            onChange={(e) =>
              setFormPrestamo({ ...formPrestamo, observacion: e.target.value })
            }
          />
        </Grid>
      </Grid>

      {/* SECCIÓN HERRAMIENTAS */}
      <Grid container spacing={2} >
        <Grid size={{ xs: 12, md: 12 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h6">Herramientas</Typography>
            <Button variant="outlined" size="small" onClick={handleAgregarHerramienta}>
              Agregar Herramienta
            </Button>
          </Box>

          {detallesPrestamo.map((detalle, index) => (
            <Grid container spacing={2} key={index} sx={{ mb: 2 }}>
              
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  select
                  fullWidth
                  label="Herramienta"
                  value={detalle.idherramienta}
                  onChange={(e) => {
                    const herramienta = herramientas.find(
                      (h) => h.idherramienta === Number(e.target.value)
                    );
                    const newDetalles = [...detallesPrestamo];
                    newDetalles[index] = {
                      ...newDetalles[index],
                      idherramienta: Number(e.target.value),
                      herramienta: herramienta?.descripcion || '',
                    };
                    setDetallesPrestamo(newDetalles);
                  }}
                >
                  {herramientas.map((h) => (
                    <MenuItem key={h.idherramienta} value={h.idherramienta}>
                      {h.descripcion} (Disponible: {h.cantidaddisponible})
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, md: 2 }}>
                <TextField
                  fullWidth
                  type="number"
                  label="Cantidad"
                  value={detalle.cantidad}
                  onChange={(e) => {
                    const newDetalles = [...detallesPrestamo];
                    newDetalles[index].cantidad = Number(e.target.value);
                    setDetallesPrestamo(newDetalles);
                  }}
                  inputProps={{ min: 1 }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 3 }}>
                <DatePicker
                  label="Fecha Devolución"
                  value={detalle.fechadevolucion}
                  onChange={(newValue) => {
                    const newDetalles = [...detallesPrestamo];
                    newDetalles[index].fechadevolucion = newValue;
                    setDetallesPrestamo(newDetalles);
                  }}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 1 }}>
                <IconButton color="error" onClick={() => handleEliminarHerramienta(index)}>
                  <Delete />
                </IconButton>
              </Grid>
            </Grid>
          ))}
        </Grid>
      </Grid>

    </LocalizationProvider>
  </DialogContent>

  <DialogActions>
    <Button onClick={handleCloseNuevo}>Cancelar</Button>
    <Button variant="contained" onClick={handleSubmitPrestamo}>Registrar Préstamo</Button>
  </DialogActions>
</Dialog>


      {/* Dialog Detalle */}
      <Dialog open={openDetalle} onClose={() => setOpenDetalle(false)} maxWidth="md" fullWidth>
        <DialogTitle>Detalle del Préstamo #{selectedPedido?.idpedido}</DialogTitle>
        <DialogContent>
          {selectedPedido && (
            <Box>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={6} {...({} as any)}>
                  <Typography variant="body2" color="textSecondary">
                    Solicitante
                  </Typography>
                  <Typography variant="body1">{selectedPedido.nombre_solicitante}</Typography>
                </Grid>
                <Grid item xs={6} {...({} as any)}>
                  <Typography variant="body2" color="textSecondary">
                    Cédula
                  </Typography>
                  <Typography variant="body1">{selectedPedido.cedula}</Typography>
                </Grid>
                <Grid item xs={6} {...({} as any)}>
                  <Typography variant="body2" color="textSecondary">
                    Área
                  </Typography>
                  <Typography variant="body1">{selectedPedido.departamento}</Typography>
                </Grid>
                <Grid item xs={6} {...({} as any)}>
                  <Typography variant="body2" color="textSecondary">
                    Fecha
                  </Typography>
                  <Typography variant="body1">
                    {format(new Date(selectedPedido.fechapedido), 'dd/MM/yyyy HH:mm')}
                  </Typography>
                </Grid>
                {selectedPedido.motivoprestamo && (
                  <Grid item xs={12} {...({} as any)}>
                    <Typography variant="body2" color="textSecondary">
                      Motivo
                    </Typography>
                    <Typography variant="body1">{selectedPedido.motivoprestamo}</Typography>
                  </Grid>
                )}
              </Grid>

              <Typography variant="h6" gutterBottom>
                Herramientas
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Herramienta</TableCell>
                    <TableCell align="center">Cantidad</TableCell>
                    <TableCell align="center">Devueltas</TableCell>
                    <TableCell align="center">Fecha Devolución</TableCell>
                    <TableCell align="center">Estado</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {selectedPedido.detalles?.map((detalle: DetallePedido) => (
                    <TableRow key={detalle.iddetpedido}>
                      <TableCell>{detalle.herramienta}</TableCell>
                      <TableCell align="center">{detalle.cantidad}</TableCell>
                      <TableCell align="center">{detalle.cantidaddevuelta || 0}</TableCell>
                      <TableCell align="center">
                        {detalle.fechadevolucion
                          ? format(new Date(detalle.fechadevolucion), 'dd/MM/yyyy')
                          : '-'}
                      </TableCell>
                      <TableCell align="center">
                        <Chip label={detalle.estatus} size="small" color={getEstatusColor(detalle.estatus)} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDetalle(false)}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      {/* Dialog Devolución */}
      <Dialog open={openDevolucion} onClose={() => setOpenDevolucion(false)} maxWidth="md" fullWidth>
        <DialogTitle>Registrar Devolución - Préstamo #{selectedPedido?.idpedido}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
            Ingrese la cantidad a devolver para cada herramienta
          </Typography>

          <Table size="small" sx={{ mb: 2 }}>
            <TableHead>
              <TableRow>
                <TableCell>Herramienta</TableCell>
                <TableCell align="center">Pendiente</TableCell>
                <TableCell align="center">Devolver</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {devolucionItems.map((item, index) => (
                <TableRow key={item.iddetpedido}>
                  <TableCell>{item.herramienta}</TableCell>
                  <TableCell align="center">{item.cantidadPendiente}</TableCell>
                  <TableCell align="center">
                    <TextField
                      type="number"
                      size="small"
                      value={item.cantidadDevolver}
                      onChange={(e) => {
                        const newItems = [...devolucionItems];
                        newItems[index].cantidadDevolver = Math.min(
                          Number(e.target.value),
                          item.cantidadPendiente
                        );
                        setDevolucionItems(newItems);
                      }}
                      inputProps={{ min: 0, max: item.cantidadPendiente }}
                      sx={{ width: 100 }}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <TextField
            fullWidth
            label="Observaciones"
            multiline
            rows={3}
            value={observacionDevolucion}
            onChange={(e) => setObservacionDevolucion(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDevolucion(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleSubmitDevolucion}>
            Registrar Devolución
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
};