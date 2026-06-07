import React, { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ThemeProvider, CssBaseline, Box } from '@mui/material'
import theme from './theme'
import Sidebar from './components/Sidebar'
import MobileNav from './components/MobileNav'
import AuthSetup from './components/AuthSetup'
import AllNotificationsPage from './pages/AllNotificationsPage'
import PriorityInboxPage from './pages/PriorityInboxPage'
import { getStoredToken } from './utils/auth'
import { setAuthToken, createLogger } from './utils/logger'

const logger = createLogger('frontend', 'component')

const App: React.FC = () => {
  const [authenticated, setAuthenticated] = useState(false)

  // On mount: check if we already have a valid token stored
  useEffect(() => {
    const token = getStoredToken()
    if (token) {
      setAuthToken(token)
      logger.info('Restored auth token from localStorage — user is authenticated')
      setAuthenticated(true)
    } else {
      logger.info('No stored token found — showing auth setup screen')
    }
  }, [])

  if (!authenticated) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthSetup onAuthenticated={() => setAuthenticated(true)} />
      </ThemeProvider>
    )
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Box display="flex" minHeight="100vh" bgcolor="background.default">
          <Sidebar />
          <Box
            component="main"
            flex={1}
            sx={{
              px: { xs: 2, sm: 3, md: 4 },
              py: { xs: 3, md: 4 },
              pb: { xs: 10, md: 4 },
              maxWidth: 800,
              width: '100%',
            }}
          >
            <Routes>
              <Route path="/" element={<AllNotificationsPage />} />
              <Route path="/priority" element={<PriorityInboxPage />} />
            </Routes>
          </Box>
        </Box>
        <MobileNav />
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
