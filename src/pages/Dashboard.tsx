// src/pages/Dashboard.tsx
import React, { useEffect, useState } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
} from '@mui/material';
import {
  Assignment,
  CheckCircle,
  Warning,
  Build,
  Cancel,
} from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Layout } from '../components/layout/Layout';
import { StatsCard } from '../components/charts/StatsCard';
import { Loading } from '../components/common/Loading';
import { dashboardService } from '../services/prestamosService';
import { DashboardStats, Alerta } from '../types';
import { format, differenceInDays } from 'date-fns';
import { es } from 'date-fns/locale';

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [statsData, alertasData] = await Promise.all([
        dashboardService.obtenerEstadisticas(),
        dashboardService.obtenerAlertas(),
      ]);
      setStats(statsData);
      setAlertas(alertasData);
    } catch (error) {
      console.error('Error cargando datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAlertColor = (diasRestantes: number) => {
    if (diasRestantes < 0) return 'error';
    if (diasRestantes <= 3) return 'warning';
    return 'success';
  };

  if (loading || !stats) {
    return (
      <Layout>
        <Loading message="Cargando dashboard..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
          Dashboard
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Panel de control - Sistema de Herramientas
        </Typography>
      </Box>

      {/* Tarjetas de estadísticas */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3} {...({} as any)}>
          <StatsCard
            title="Total Préstamos"
            value={stats.prestamos.total}
            icon={<Assignment />}
            color="#321fdb"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3} {...({} as any)}>
          <StatsCard
            title="Préstamos Activos"
            value={stats.prestamos.activos}
            icon={<Assignment />}
            color="#3399ff"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3} {...({} as any)}>
          <StatsCard
            title="Préstamos Vencidos"
            value={stats.prestamos.vencidos}
            icon={<Warning />}
            color="#f9b115"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3} {...({} as any)}>
          <StatsCard
            title="Devoluciones Completadas"
            value={stats.prestamos.devueltos}
            icon={<CheckCircle />}
            color="#2eb85c"
          />
        </Grid>
      </Grid>

      {/* Herramientas */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3} {...({} as any)}>
          <StatsCard
            title="Total Herramientas"
            value={stats.herramientas.total}
            icon={<Build />}
            color="#5856d6"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3} {...({} as any)}>
          <StatsCard
            title="Cantidad Total"
            value={stats.herramientas.cantidadTotal}
            icon={<Build />}
            color="#30854cff"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3} {...({} as any)}>
          <StatsCard
            title="Herramientas Prestadas"
            value={stats.herramientas.cantidadPrestada}
            icon={<Build />}
            color="#f9b115"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3} {...({} as any)}>
          <StatsCard
            title="Herramientas Disponibles"
            value={stats.herramientas.cantidadDisponible}
            icon={<Build />}
            color="#39f"
          />
        </Grid>
      </Grid>

      {/* Gráficos */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} lg={7} {...({} as any)}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Préstamos por Mes
              </Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                Últimos 6 meses
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={stats.graficos.prestamosPorMes.reverse()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="mes" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="total" stroke="#321fdb" strokeWidth={2} name="Préstamos" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={5} {...({} as any)}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Herramientas Más Prestadas
              </Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                Top 10
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.graficos.herramientasMasPrestadas.slice(0, 5)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="codigoherramienta" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="veces_prestada" fill="#2eb85c" name="Veces prestada" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Alertas de vencimiento */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            Alertas de Devolución
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
            Próximas devoluciones y vencimientos
          </Typography>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Solicitante</strong></TableCell>
                  <TableCell><strong>Herramienta</strong></TableCell>
                  <TableCell align="center"><strong>Cantidad</strong></TableCell>
                  <TableCell align="center"><strong>Fecha Devolución</strong></TableCell>
                  <TableCell align="center"><strong>Estado</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {alertas.slice(0, 10).map((alerta) => (
                  <TableRow key={`${alerta.idpedido}-${alerta.herramienta}`}>
                    <TableCell>
                      <Typography variant="body2">{alerta.solicitante}</Typography>
                      <Typography variant="caption" color="textSecondary">
                        {alerta.cedula}
                      </Typography>
                    </TableCell>
                    <TableCell>{alerta.herramienta}</TableCell>
                    <TableCell align="center">
                      {alerta.cantidad - alerta.cantidaddevuelta}/{alerta.cantidad}
                    </TableCell>
                    <TableCell align="center">
                      {format(new Date(alerta.fechadevolucion), 'dd/MM/yyyy', { locale: es })}
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={
                          alerta.dias_restantes < 0
                            ? `Vencido (${Math.abs(alerta.dias_restantes)} días)`
                            : alerta.dias_restantes === 0
                            ? 'Hoy'
                            : `${alerta.dias_restantes} días`
                        }
                        color={getAlertColor(alerta.dias_restantes)}
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                ))}
                {alertas.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <Typography variant="body2" color="textSecondary">
                        No hay alertas pendientes
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Layout>
  );
};