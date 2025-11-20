// src/theme/theme.ts
import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: {
      main: '#321fdb', // CoreUI purple/blue
      light: '#5856d6',
      dark: '#2a19b1',
    },
    secondary: {
      main: '#3399ff',
      light: '#66b3ff',
      dark: '#0073e6',
    },
    success: {
      main: '#2eb85c',
      light: '#4dbd74',
      dark: '#1e7e34',
    },
    warning: {
      main: '#f9b115',
      light: '#ffc107',
      dark: '#e58e09',
    },
    error: {
      main: '#e55353',
      light: '#ff6b6b',
      dark: '#c92a2a',
    },
    info: {
      main: '#39f',
      light: '#66b3ff',
      dark: '#0073e6',
    },
    background: {
      default: '#ebedef',
      paper: '#ffffff',
    },
    text: {
      primary: '#3c4b64',
      secondary: '#768192',
    },
  },
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
    h4: {
      fontWeight: 600,
      fontSize: '1.75rem',
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.5rem',
    },
    h6: {
      fontWeight: 600,
      fontSize: '1.25rem',
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 0 1px 0 rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)',
        },
      },
    },
  },
});