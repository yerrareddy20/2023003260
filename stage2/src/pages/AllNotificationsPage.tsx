import React, { useState } from 'react'
import {
  Box, Typography, Alert, Button, ToggleButtonGroup, ToggleButton,
  Pagination, Skeleton, Tooltip, IconButton,
} from '@mui/material'
import RefreshIcon from '@mui/icons-material/Refresh'
import DoneAllIcon from '@mui/icons-material/DoneAll'
import { useNotifications, NotificationType } from '../hooks/useNotifications'
import NotificationCard from '../components/NotificationCard'
import { createLogger } from '../utils/logger'

const logger = createLogger('frontend', 'component')

const ITEMS_PER_PAGE = 20
const FILTER_TYPES: Array<NotificationType | ''> = ['', 'Placement', 'Result', 'Event']
const FILTER_LABELS: Record<string, string> = {
  '': 'All', Placement: 'Placement', Result: 'Result', Event: 'Event',
}

const AllNotificationsPage: React.FC = () => {
  const [page, setPage] = useState(1)
  const [typeFilter, setTypeFilter] = useState<NotificationType | ''>('')

  const { notifications, loading, error, readIds, markAsRead, markAllAsRead, refetch } =
    useNotifications(page, ITEMS_PER_PAGE, typeFilter)

  const unreadCount = notifications.filter((n) => !readIds.has(n.ID)).length

  const handleTypeChange = (_: React.MouseEvent, val: NotificationType | '') => {
    if (val === null) return
    logger.info(`All notifications filter changed to: ${val || 'all'}`)
    setTypeFilter(val)
    setPage(1)
  }

  return (
    <Box>
      <Box
        display="flex"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        flexDirection={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        gap={2}
        mb={3}
      >
        <Box>
          <Typography variant="h5" fontWeight={700} color="text.primary">All Notifications</Typography>
          <Typography variant="body2" color="text.secondary">
            {unreadCount > 0 ? <span><strong>{unreadCount}</strong> unread</span> : 'All caught up!'}
          </Typography>
        </Box>
        <Box display="flex" gap={1} alignItems="center">
          <Tooltip title="Mark all as read">
            <span>
              <IconButton onClick={markAllAsRead} disabled={unreadCount === 0} size="small" color="primary">
                <DoneAllIcon />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title="Refresh">
            <IconButton onClick={refetch} size="small" color="primary">
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Box mb={3} display="flex" gap={1} flexWrap="wrap" alignItems="center">
        <Typography variant="body2" color="text.secondary" fontWeight={500} mr={1}>Filter:</Typography>
        <ToggleButtonGroup
          value={typeFilter} exclusive onChange={handleTypeChange} size="small"
          sx={{
            '& .MuiToggleButton-root': {
              px: 2, py: 0.5, fontSize: '0.8rem', fontWeight: 600,
              borderRadius: '20px !important', border: '1px solid #E2E8F0 !important', mx: 0.5,
              '&.Mui-selected': { bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: 'primary.dark' } },
            },
          }}
        >
          {FILTER_TYPES.map((t) => <ToggleButton key={t} value={t}>{FILTER_LABELS[t]}</ToggleButton>)}
        </ToggleButtonGroup>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}
          action={<Button color="inherit" size="small" onClick={refetch}>Retry</Button>}>
          Failed to load notifications: {error}
        </Alert>
      )}

      {loading && (
        <Box>
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} variant="rounded" height={80} sx={{ mb: 1.5, borderRadius: 2 }} />
          ))}
        </Box>
      )}

      {!loading && !error && notifications.length === 0 && (
        <Box textAlign="center" py={8}>
          <Typography color="text.secondary">No notifications found.</Typography>
        </Box>
      )}

      {!loading && notifications.length > 0 && (
        <>
          <Box>
            {notifications.map((n) => (
              <NotificationCard key={n.ID} notification={n} isRead={readIds.has(n.ID)} onMarkRead={markAsRead} />
            ))}
          </Box>
          <Box display="flex" justifyContent="center" mt={3}>
            <Pagination
              count={10} page={page}
              onChange={(_, p) => { logger.info(`Page changed to ${p}`); setPage(p) }}
              color="primary" shape="rounded"
            />
          </Box>
        </>
      )}
    </Box>
  )
}

export default AllNotificationsPage
