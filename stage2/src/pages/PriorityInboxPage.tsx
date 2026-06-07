import React, { useState, useMemo } from 'react'
import {
  Box, Typography, Alert, Button, Slider, ToggleButtonGroup, ToggleButton,
  Skeleton, Divider, Tooltip, IconButton, Paper,
} from '@mui/material'
import StarIcon from '@mui/icons-material/Star'
import RefreshIcon from '@mui/icons-material/Refresh'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import { useNotifications, NotificationType } from '../hooks/useNotifications'
import { getTopNNotifications } from '../utils/priority'
import NotificationCard from '../components/NotificationCard'
import { createLogger } from '../utils/logger'

const logger = createLogger('frontend', 'component')

const FILTER_TYPES: Array<NotificationType | ''> = ['', 'Placement', 'Result', 'Event']
const FILTER_LABELS: Record<string, string> = {
  '': 'All', Placement: 'Placement', Result: 'Result', Event: 'Event',
}

const PriorityInboxPage: React.FC = () => {
  const [topN, setTopN] = useState<number>(10)
  const [typeFilter, setTypeFilter] = useState<NotificationType | ''>('')

  const { notifications, loading, error, readIds, markAsRead, refetch } = useNotifications()

  const priorityNotifications = useMemo(() => {
    const filtered = typeFilter ? notifications.filter((n) => n.Type === typeFilter) : notifications
    logger.info(`Computing priority inbox — total=${filtered.length} topN=${topN} type=${typeFilter || 'all'}`)
    return getTopNNotifications(filtered, topN)
  }, [notifications, topN, typeFilter])

  const unreadCount = priorityNotifications.filter((n) => !readIds.has(n.ID)).length

  const handleTypeChange = (_: React.MouseEvent, val: NotificationType | '') => {
    if (val === null) return
    logger.info(`Priority inbox type filter changed to: ${val || 'all'}`)
    setTypeFilter(val)
  }

  return (
    <Box>
      <Box
        display="flex"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        flexDirection={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        gap={2} mb={3}
      >
        <Box display="flex" alignItems="center" gap={1.5}>
          <Box sx={{ width: 40, height: 40, borderRadius: '50%', bgcolor: '#FFF8E1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <StarIcon sx={{ color: '#FF8F00', fontSize: 22 }} />
          </Box>
          <Box>
            <Typography variant="h5" fontWeight={700} color="text.primary">Priority Inbox</Typography>
            <Typography variant="body2" color="text.secondary">
              {unreadCount > 0
                ? <span><strong>{unreadCount}</strong> unread in top {topN}</span>
                : `Showing top ${priorityNotifications.length} by priority`}
            </Typography>
          </Box>
        </Box>
        <Tooltip title="Refresh">
          <IconButton onClick={refetch} size="small" color="primary"><RefreshIcon /></IconButton>
        </Tooltip>
      </Box>

      <Paper variant="outlined" sx={{ p: 2.5, mb: 3, borderRadius: 3, borderColor: '#E2E8F0' }}>
        <Box mb={2.5}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
            <Typography variant="body2" fontWeight={600} color="text.primary">Show top N notifications</Typography>
            <Box sx={{ px: 1.5, py: 0.25, bgcolor: 'primary.main', color: 'white', borderRadius: 10, fontWeight: 700, fontSize: '0.85rem', minWidth: 36, textAlign: 'center' }}>
              {topN}
            </Box>
          </Box>
          <Slider
            value={topN}
            onChange={(_, val) => { logger.info(`Top-N slider changed to ${val}`); setTopN(val as number) }}
            min={5} max={50} step={5}
            marks={[{value:5,label:'5'},{value:10,label:'10'},{value:15,label:'15'},{value:20,label:'20'},{value:30,label:'30'},{value:50,label:'50'}]}
            valueLabelDisplay="auto" color="primary" sx={{ mt: 1 }}
          />
        </Box>

        <Divider sx={{ my: 2 }} />

        <Box>
          <Typography variant="body2" fontWeight={600} color="text.primary" mb={1}>Filter by type</Typography>
          <ToggleButtonGroup
            value={typeFilter} exclusive onChange={handleTypeChange} size="small"
            sx={{
              flexWrap: 'wrap', gap: 0.5,
              '& .MuiToggleButton-root': {
                px: 2, py: 0.5, fontSize: '0.8rem', fontWeight: 600,
                borderRadius: '20px !important', border: '1px solid #E2E8F0 !important',
                '&.Mui-selected': { bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: 'primary.dark' } },
              },
            }}
          >
            {FILTER_TYPES.map((t) => <ToggleButton key={t} value={t}>{FILTER_LABELS[t]}</ToggleButton>)}
          </ToggleButtonGroup>
        </Box>

        <Box display="flex" alignItems="flex-start" gap={1} mt={2} p={1.5} bgcolor="#F5F7FF" borderRadius={2}>
          <InfoOutlinedIcon sx={{ fontSize: 16, color: 'primary.main', mt: 0.1, flexShrink: 0 }} />
          <Typography variant="caption" color="text.secondary" lineHeight={1.6}>
            Priority score = <strong>type weight</strong> (Placement=3, Result=2, Event=1) ×{' '}
            <strong>recency decay</strong> e<sup>−λ·age</sup> with 24h half-life. O(M log N) min-heap.
          </Typography>
        </Box>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}
          action={<Button color="inherit" size="small" onClick={refetch}>Retry</Button>}>
          Failed to load notifications: {error}
        </Alert>
      )}

      {loading && (
        <Box>
          {Array.from({ length: Math.min(topN, 10) }).map((_, i) => (
            <Skeleton key={i} variant="rounded" height={80} sx={{ mb: 1.5, borderRadius: 2 }} />
          ))}
        </Box>
      )}

      {!loading && !error && priorityNotifications.length === 0 && (
        <Box textAlign="center" py={8}>
          <Typography color="text.secondary">No notifications match your criteria.</Typography>
        </Box>
      )}

      {!loading && priorityNotifications.length > 0 && (
        <Box>
          {priorityNotifications.map((n, idx) => (
            <NotificationCard
              key={n.ID} notification={n} isRead={readIds.has(n.ID)}
              onMarkRead={markAsRead} score={n.score} rank={idx + 1}
            />
          ))}
        </Box>
      )}
    </Box>
  )
}

export default PriorityInboxPage
