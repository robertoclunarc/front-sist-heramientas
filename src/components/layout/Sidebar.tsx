// src/components/layout/Sidebar.tsx
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import logo from '../../assets/logo_1.png';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Box,
  Typography,
  Divider,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Build as BuildIcon,
  Assignment as AssignmentIcon,
  People as PeopleIcon,
  Category as CategoryIcon,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';

const DRAWER_WIDTH = 240;

export const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { usuario } = useAuth();

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard', roles: ['sistema', 'administrador', 'almacen'] },
    { text: 'Préstamos', icon: <AssignmentIcon />, path: '/prestamos', roles: ['sistema', 'administrador', 'almacen'] },
    { text: 'Herramientas', icon: <BuildIcon />, path: '/herramientas', roles: ['sistema', 'administrador', 'almacen'] },
    { text: 'Categorías', icon: <CategoryIcon />, path: '/categorias', roles: ['sistema', 'administrador'] },
    { text: 'Usuarios', icon: <PeopleIcon />, path: '/usuarios', roles: ['sistema'] },
  ];
  //console.log(usuario);
  const filteredMenuItems = menuItems.filter((item) =>
    item.roles.includes(usuario?.tipousuario || '')
  );

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: DRAWER_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          backgroundColor: '#212631',
          color: '#fff',
        },
      }}
    >
      <Toolbar>
        <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
          <img src={logo} alt="Logo" height={60} width={150}  />
        </Box>
      </Toolbar>
      <Divider sx={{ backgroundColor: 'rgba(255,255,255,0.1)' }} />
      <List>
        {filteredMenuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <ListItem key={item.text} disablePadding>
              <ListItemButton
                onClick={() => navigate(item.path)}
                sx={{
                  color: isActive ? '#fff' : 'rgba(255,255,255,0.7)',
                  backgroundColor: isActive ? 'rgba(51,153,255,0.2)' : 'transparent',
                  '&:hover': {
                    backgroundColor: 'rgba(51,153,255,0.1)',
                  },
                  borderLeft: isActive ? '3px solid #3399ff' : '3px solid transparent',
                }}
              >
                <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Drawer>
  );
};