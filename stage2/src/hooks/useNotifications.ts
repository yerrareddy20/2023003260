import { useState, useEffect, useCallback, useRef } from 'react'
import { createLogger } from '../utils/logger'
import { getAuthToken } from '../utils/logger'

const logger = createLogger('frontend', 'hook')

const API_BASE = 'http://4.224.186.213/evaluation-service/notifications'
const POLL_INTERVAL_MS = 30_000

export type NotificationType = 'Placement' | 'Result' | 'Event'

export interface Notification {
  ID: string
  Type: NotificationType
  Message: string
  Timestamp: string
}

export interface NotificationsState {
  notifications: Notification[]
  loading: boolean
  error: string | null
  readIds: Set<string>
  markAsRead: (id: string) => void
  markAllAsRead: () => void
  refetch: () => void
}

export function useNotifications(
  page?: number,
  limit?: number,
  type?: NotificationType | ''
): NotificationsState {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [readIds, setReadIds] = useState<Set<string>>(() => {
    try {
      const stored = localStorage.getItem('affordmed_read_ids')
      return new Set(stored ? JSON.parse(stored) : [])
    } catch {
      return new Set()
    }
  })

  const abortRef = useRef<AbortController | null>(null)

  const fetchNotifications = useCallback(async () => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    const token = getAuthToken()
    if (!token) {
      logger.warn('No auth token available — skipping notification fetch')
      setError('Not authenticated. Please provide your credentials.')
      setLoading(false)
      return
    }

    logger.info(`Fetching notifications — page=${page ?? 1} limit=${limit ?? 'all'} type=${type || 'all'}`)
    setLoading(true)
    setError(null)

    try {
      const params = new URLSearchParams()
      if (page !== undefined) params.set('page', String(page))
      if (limit !== undefined) params.set('limit', String(limit))
      if (type) params.set('notification_type', type)

      const url = `${API_BASE}${params.toString() ? '?' + params.toString() : ''}`

      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`)
      }

      const data = await res.json() as { notifications?: Notification[] }
      const notifs: Notification[] = data.notifications ?? []

      logger.info(`Notifications fetched successfully — count=${notifs.length}`)
      setNotifications(notifs)
    } catch (err: unknown) {
      if ((err as Error).name === 'AbortError') {
        logger.debug('Notification fetch aborted by new request')
        return
      }
      const msg = (err as Error).message ?? 'Unknown error'
      logger.error(`Failed to fetch notifications: ${msg}`)
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [page, limit, type])

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(fetchNotifications, POLL_INTERVAL_MS)
    return () => {
      clearInterval(interval)
      abortRef.current?.abort()
    }
  }, [fetchNotifications])

  useEffect(() => {
    try {
      localStorage.setItem('affordmed_read_ids', JSON.stringify([...readIds]))
    } catch {
      logger.warn('Failed to persist read IDs to localStorage')
    }
  }, [readIds])

  const markAsRead = useCallback((id: string) => {
    logger.debug(`Marking notification as read — id=${id}`)
    setReadIds((prev) => new Set([...prev, id]))
  }, [])

  const markAllAsRead = useCallback(() => {
    setNotifications((current) => {
      logger.info(`Marking all ${current.length} notifications as read`)
      setReadIds((prev) => new Set([...prev, ...current.map((n) => n.ID)]))
      return current
    })
  }, [])

  return { notifications, loading, error, readIds, markAsRead, markAllAsRead, refetch: fetchNotifications }
}
