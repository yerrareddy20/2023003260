import { createTheme } from '@mui/material/styles'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1B4FDB',
      light: '#4B73F0',
      dark: '#0E2FA8',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#0F1923',
      light: '#1E2D3D',
      dark: '#080E14',
    },
    background: {
      default: '#F5F7FF',
      paper: '#FFFFFF',
    },
    success: {
      main: '#00BFA5',
    },
    warning: {
      main: '#FF8F00',
    },
    error: {
      main: '#E53935',
    },
    text: {
      primary: '#0F1923',
      secondary: '#4A5568',
    },
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", sans-serif',
    h1: { fontWeight: 800 },
    h2: { fontWeight: 800 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 700 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: {
      fontWeight: 600,
      textTransform: 'none',
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          boxShadow: 'none',
          '&:hover': { boxShadow: 'none' },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(27,79,219,0.12)',
          },
          transition: 'box-shadow 0.2s ease',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          fontSize: '0.72rem',
        },
      },
    },
  },
})

export default theme
