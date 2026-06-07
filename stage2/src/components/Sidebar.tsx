import React from 'react'
import {
  Box,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
} from '@mui/material'
import InboxIcon from '@mui/icons-material/Inbox'
import StarIcon from '@mui/icons-material/Star'
import { useNavigate, useLocation } from 'react-router-dom'

const NAV_ITEMS = [
  { label: 'All Notifications', icon: <InboxIcon />, path: '/' },
  { label: 'Priority Inbox', icon: <StarIcon />, path: '/priority' },
]

const Sidebar: React.FC = () => {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return (
    <Box
      component="nav"
      sx={{
        width: 240,
        flexShrink: 0,
        bgcolor: 'secondary.main',
        color: 'white',
        display: { xs: 'none', md: 'flex' },
        flexDirection: 'column',
        minHeight: '100vh',
        position: 'sticky',
        top: 0,
      }}
    >
      {/* Logo */}
      <Box px={3} py={3}>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 800,
            color: 'white',
            letterSpacing: '-0.5px',
          }}
        >
          Campus
        </Typography>
        <Typography
          variant="caption"
          sx={{ color: 'rgba(255,255,255,0.5)', letterSpacing: 2, textTransform: 'uppercase', fontSize: '0.65rem' }}
        >
          Notifications
        </Typography>
      </Box>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />

      <List sx={{ px: 1.5, pt: 2, flex: 1 }}>
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.path
          return (
            <ListItemButton
              key={item.path}
              onClick={() => navigate(item.path)}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                bgcolor: active ? 'rgba(255,255,255,0.12)' : 'transparent',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
                color: active ? 'white' : 'rgba(255,255,255,0.6)',
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: active ? 600 : 400 }}
              />
            </ListItemButton>
          )
        })}
      </List>

      <Box px={3} py={2}>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.65rem' }}>
          AffordMed © 2026
        </Typography>
      </Box>
    </Box>
  )
}

export default Sidebar
