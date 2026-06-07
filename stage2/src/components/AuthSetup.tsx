import React, { useState } from 'react'
import {
  Box,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Paper,
  Divider,
} from '@mui/material'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import { initAuth, Credentials } from '../utils/auth'
import { createLogger } from '../utils/logger'

const logger = createLogger('frontend', 'auth')

interface Props {
  onAuthenticated: () => void
}

const AuthSetup: React.FC<Props> = ({ onAuthenticated }) => {
  const [form, setForm] = useState<Credentials>({
    clientID: '09f2e166-8b8e-4ebb-b411-84cb94bf813a',
    clientSecret: 'KNnsudvYPvHgqYED',
    email: 'keerthiy483@gmail.com',
    name: 'yerrareddy gari keerthi',
    rollNo: '2023003268',
    accessCode: 'wgKtgZ',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async () => {
    setLoading(true)
    setError(null)
    logger.info('User submitted credentials — initiating auth')
    try {
      await initAuth(form)
      logger.info('Auth successful — proceeding to app')
      onAuthenticated()
    } catch (err) {
      const msg = (err as Error).message
      logger.error(`Auth failed: ${msg}`)
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const allFilled = Object.values(form).every((v) => v.trim() !== '')

  return (
    <Box
      minHeight="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      bgcolor="background.default"
      px={2}
    >
      <Paper
        sx={{ p: 4, maxWidth: 480, width: '100%', borderRadius: 3 }}
        elevation={2}
      >
        <Box display="flex" flexDirection="column" alignItems="center" mb={3}>
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              bgcolor: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 2,
            }}
          >
            <LockOutlinedIcon sx={{ color: 'white', fontSize: 26 }} />
          </Box>
          <Typography variant="h5" fontWeight={700}>
            Campus Notifications
          </Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center" mt={0.5}>
            Enter your AffordMed evaluation credentials to continue.
          </Typography>
        </Box>

        <Divider sx={{ mb: 3 }} />

        <Box display="flex" flexDirection="column" gap={2}>
          <TextField
            label="Email"
            name="email"
            value={form.email}
            onChange={handleChange}
            size="small"
            fullWidth
            type="email"
          />
          <TextField
            label="Full Name"
            name="name"
            value={form.name}
            onChange={handleChange}
            size="small"
            fullWidth
          />
          <TextField
            label="Roll Number"
            name="rollNo"
            value={form.rollNo}
            onChange={handleChange}
            size="small"
            fullWidth
          />
          <TextField
            label="Access Code"
            name="accessCode"
            value={form.accessCode}
            onChange={handleChange}
            size="small"
            fullWidth
          />
          <TextField
            label="Client ID"
            name="clientID"
            value={form.clientID}
            onChange={handleChange}
            size="small"
            fullWidth
            helperText="From your registration response"
          />
          <TextField
            label="Client Secret"
            name="clientSecret"
            value={form.clientSecret}
            onChange={handleChange}
            size="small"
            fullWidth
            type="password"
            helperText="From your registration response"
          />

          {error && (
            <Alert severity="error" sx={{ fontSize: '0.8rem' }}>
              {error}
            </Alert>
          )}

          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={!allFilled || loading}
            fullWidth
            size="large"
            sx={{ mt: 1 }}
          >
            {loading ? <CircularProgress size={22} color="inherit" /> : 'Connect & Continue'}
          </Button>
        </Box>

        <Typography variant="caption" color="text.secondary" display="block" textAlign="center" mt={2}>
          Your credentials are stored locally and never shared.
        </Typography>
      </Paper>
    </Box>
  )
}

export default AuthSetup
