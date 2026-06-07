import React from 'react'
import {
  Card,
  CardContent,
  Box,
  Typography,
  Chip,
  Tooltip,
  IconButton,
} from '@mui/material'
import WorkOutlineIcon from '@mui/icons-material/WorkOutline'
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined'
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone'
import MarkEmailReadIcon from '@mui/icons-material/MarkEmailRead'
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord'
import { Notification } from '../hooks/useNotifications'
import { createLogger } from '../utils/logger'

const logger = createLogger('frontend', 'component')

interface Props {
  notification: Notification
  isRead: boolean
  onMarkRead: (id: string) => void
  score?: number
  rank?: number
}

const TYPE_CONFIG = {
  Placement: {
    color: '#1B4FDB' as const,
    bg: '#EEF2FF' as const,
    icon: <WorkOutlineIcon sx={{ fontSize: 18 }} />,
    label: 'Placement',
  },
  Result: {
    color: '#FF8F00' as const,
    bg: '#FFF8E1' as const,
    icon: <EmojiEventsOutlinedIcon sx={{ fontSize: 18 }} />,
    label: 'Result',
  },
  Event: {
    color: '#00897B' as const,
    bg: '#E0F2F1' as const,
    icon: <NotificationsNoneIcon sx={{ fontSize: 18 }} />,
    label: 'Event',
  },
}

function formatRelativeTime(timestamp: string): string {
  const diff = Date.now() - new Date(timestamp).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

const NotificationCard: React.FC<Props> = ({
  notification,
  isRead,
  onMarkRead,
  score,
  rank,
}) => {
  const config = TYPE_CONFIG[notification.Type] ?? TYPE_CONFIG.Event

  const handleMarkRead = () => {
    logger.info(`User marked notification as read — id=${notification.ID}`)
    onMarkRead(notification.ID)
  }

  return (
    <Card
      onClick={handleMarkRead}
      sx={{
        cursor: 'pointer',
        borderLeft: `4px solid ${isRead ? '#E2E8F0' : config.color}`,
        opacity: isRead ? 0.75 : 1,
        bgcolor: isRead ? '#FAFAFA' : 'background.paper',
        transition: 'all 0.2s ease',
        mb: 1.5,
        position: 'relative',
      }}
    >
      <CardContent sx={{ p: '14px 16px !important' }}>
        <Box display="flex" alignItems="flex-start" gap={1.5}>
          {/* Type Icon */}
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              bgcolor: config.bg,
              color: config.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              mt: 0.25,
            }}
          >
            {config.icon}
          </Box>

          {/* Content */}
          <Box flex={1} minWidth={0}>
            <Box display="flex" alignItems="center" gap={1} mb={0.5} flexWrap="wrap">
              {rank !== undefined && (
                <Box
                  component="span"
                  sx={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    bgcolor: 'primary.main',
                    color: 'white',
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {rank}
                </Box>
              )}

              <Chip
                label={config.label}
                size="small"
                sx={{
                  bgcolor: config.bg,
                  color: config.color,
                  height: 20,
                  fontSize: '0.68rem',
                }}
              />

              {!isRead && (
                <FiberManualRecordIcon
                  sx={{ fontSize: 8, color: config.color, ml: 'auto' }}
                />
              )}
            </Box>

            <Typography
              variant="body2"
              sx={{
                fontWeight: isRead ? 400 : 600,
                color: isRead ? 'text.secondary' : 'text.primary',
                mb: 0.5,
                wordBreak: 'break-word',
                textTransform: 'capitalize',
              }}
            >
              {notification.Message}
            </Typography>

            <Box display="flex" alignItems="center" justifyContent="space-between" gap={1}>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '0.68rem' }}
              >
                {formatRelativeTime(notification.Timestamp)} ·{' '}
                {new Date(notification.Timestamp).toLocaleString()}
              </Typography>

              {score !== undefined && (
                <Tooltip title="Priority score (higher = more important)">
                  <Typography
                    variant="caption"
                    sx={{
                      fontFamily: '"JetBrains Mono", monospace',
                      fontSize: '0.65rem',
                      color: 'primary.main',
                      fontWeight: 600,
                      bgcolor: '#EEF2FF',
                      px: 0.75,
                      py: 0.25,
                      borderRadius: 1,
                      flexShrink: 0,
                    }}
                  >
                    ↑ {score.toFixed(4)}
                  </Typography>
                </Tooltip>
              )}
            </Box>
          </Box>

          {/* Mark read button */}
          {!isRead && (
            <Tooltip title="Mark as read">
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation()
                  handleMarkRead()
                }}
                sx={{ color: 'text.secondary', flexShrink: 0 }}
              >
                <MarkEmailReadIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </CardContent>
    </Card>
  )
}

export default NotificationCard
