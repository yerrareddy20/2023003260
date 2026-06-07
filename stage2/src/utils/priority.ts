import { Notification } from '../hooks/useNotifications'
import { createLogger } from './logger'

const logger = createLogger('frontend', 'priority')

export const TYPE_WEIGHTS: Record<string, number> = {
  Placement: 3,
  Result: 2,
  Event: 1,
}

const HALF_LIFE_MS = 24 * 60 * 60 * 1000
const LAMBDA = Math.LN2 / HALF_LIFE_MS

export interface ScoredNotification extends Notification {
  score: number
}

export function computeScore(notification: Notification, now: number): number {
  const typeWeight = TYPE_WEIGHTS[notification.Type] ?? 1
  const ageMs = now - new Date(notification.Timestamp).getTime()
  const recencyFactor = Math.exp(-LAMBDA * ageMs)
  return typeWeight * recencyFactor
}

class MinHeap {
  private heap: ScoredNotification[] = []
  get size(): number { return this.heap.length }
  peek(): ScoredNotification | undefined { return this.heap[0] }

  push(item: ScoredNotification): void {
    this.heap.push(item)
    this._bubbleUp(this.heap.length - 1)
  }

  poll(): ScoredNotification | undefined {
    if (this.heap.length === 0) return undefined
    const top = this.heap[0]
    const last = this.heap.pop()!
    if (this.heap.length > 0) { this.heap[0] = last; this._sinkDown(0) }
    return top
  }

  toArray(): ScoredNotification[] { return [...this.heap] }

  private _bubbleUp(i: number): void {
    while (i > 0) {
      const parent = (i - 1) >> 1
      if (this.heap[parent].score <= this.heap[i].score) break
      ;[this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]]
      i = parent
    }
  }

  private _sinkDown(i: number): void {
    const n = this.heap.length
    while (true) {
      let smallest = i
      const left = 2 * i + 1, right = 2 * i + 2
      if (left < n && this.heap[left].score < this.heap[smallest].score) smallest = left
      if (right < n && this.heap[right].score < this.heap[smallest].score) smallest = right
      if (smallest === i) break
      ;[this.heap[i], this.heap[smallest]] = [this.heap[smallest], this.heap[i]]
      i = smallest
    }
  }
}

export function getTopNNotifications(notifications: Notification[], n: number): ScoredNotification[] {
  logger.info(`Computing top-${n} priority notifications from ${notifications.length} total`)
  const now = Date.now()
  const heap = new MinHeap()

  for (const notif of notifications) {
    const score = computeScore(notif, now)
    const scored: ScoredNotification = { ...notif, score }
    if (heap.size < n) {
      heap.push(scored)
    } else if (heap.peek() && score > heap.peek()!.score) {
      heap.poll()
      heap.push(scored)
    }
  }

  const results = heap.toArray().sort((a, b) => b.score - a.score)
  logger.info(`Top-${n} computation complete — returned ${results.length} notifications`)
  return results
}
