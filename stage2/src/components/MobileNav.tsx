import React from 'react'
import { Paper, BottomNavigation, BottomNavigationAction } from '@mui/material'
import InboxIcon from '@mui/icons-material/Inbox'
import StarIcon from '@mui/icons-material/Star'
import { useNavigate, useLocation } from 'react-router-dom'

const MobileNav: React.FC = () => {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const value = pathname === '/priority' ? 1 : 0

  return (
    <Paper
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        display: { xs: 'block', md: 'none' },
        zIndex: 1000,
        borderTop: '1px solid',
        borderColor: 'divider',
      }}
      elevation={3}
    >
      <BottomNavigation
        value={value}
        onChange={(_, newValue) => {
          navigate(newValue === 1 ? '/priority' : '/')
        }}
      >
        <BottomNavigationAction label="All" icon={<InboxIcon />} />
        <BottomNavigationAction label="Priority" icon={<StarIcon />} />
      </BottomNavigation>
    </Paper>
  )
}

export default MobileNav
