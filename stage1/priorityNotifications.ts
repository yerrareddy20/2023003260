/**
 * Stage 1 — Priority Notification System
 * Afford Medical Technologies Campus Hiring Evaluation
 *
 * Auth flow:
 *   POST /auth with your credentials → Bearer token
 *   GET  /notifications with Bearer token → notifications
 *
 * Priority: score = typeWeight × e^(−λ × age_ms), 24h half-life
 * Type weights: Placement(3) > Result(2) > Event(1)
 * Algorithm: Min-heap of size N → O(M log N) time, O(N) space
 */

import { Logger } from "./logger";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Credentials {
  email: string;
  name: string;
  rollNo: string;
  accessCode: string;
  clientID: string;
  clientSecret: string;
}

interface Notification {
  ID: string;
  Type: "Placement" | "Result" | "Event";
  Message: string;
  Timestamp: string;
}

interface ScoredNotification extends Notification {
  score: number;
}

// ─── Logger ───────────────────────────────────────────────────────────────────

const logger = new Logger("PriorityNotificationSystem");

// ─── Constants ────────────────────────────────────────────────────────────────

const BASE_URL = "http://4.224.186.213/evaluation-service";

const TYPE_WEIGHTS: Record<string, number> = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

const HALF_LIFE_MS = 24 * 60 * 60 * 1000;

// ─── Auth ─────────────────────────────────────────────────────────────────────

async function getToken(creds: Credentials): Promise<string> {
  logger.info("Requesting authorization token from evaluation server");

  const res = await fetch(`${BASE_URL}/auth`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(creds),
  });

  if (!res.ok) {
    const text = await res.text();
    logger.error(`Auth failed: ${res.status} ${res.statusText} — ${text}`);
    throw new Error(`Auth failed: ${res.status}`);
  }

  const data = await res.json() as { access_token: string; expires_in: number };
  logger.info("Authorization token obtained successfully");
  return data.access_token;
}

// ─── API ──────────────────────────────────────────────────────────────────────

async function fetchNotifications(token: string): Promise<Notification[]> {
  logger.info("Fetching notifications from API");

  const res = await fetch(`${BASE_URL}/notifications`, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    logger.error(`Failed to fetch notifications: ${res.status} ${res.statusText}`);
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }

  const data = await res.json() as { notifications?: Notification[] };
  const notifs = data.notifications ?? [];
  logger.info(`Notifications fetched successfully — count=${notifs.length}`);
  return notifs;
}

// ─── Scoring ──────────────────────────────────────────────────────────────────

function computeScore(notification: Notification, now: number): number {
  const typeWeight = TYPE_WEIGHTS[notification.Type] ?? 1;
  const ageMs = now - new Date(notification.Timestamp).getTime();
  const lambda = Math.LN2 / HALF_LIFE_MS;
  const recencyFactor = Math.exp(-lambda * ageMs);
  return typeWeight * recencyFactor;
}

// ─── Min-Heap ─────────────────────────────────────────────────────────────────

class MinHeap {
  private heap: ScoredNotification[] = [];

  get size(): number { return this.heap.length; }
  peek(): ScoredNotification | undefined { return this.heap[0]; }

  push(item: ScoredNotification): void {
    this.heap.push(item);
    this._bubbleUp(this.heap.length - 1);
  }

  poll(): ScoredNotification | undefined {
    if (this.heap.length === 0) return undefined;
    const top = this.heap[0];
    const last = this.heap.pop()!;
    if (this.heap.length > 0) { this.heap[0] = last; this._sinkDown(0); }
    return top;
  }

  toArray(): ScoredNotification[] { return [...this.heap]; }

  private _bubbleUp(i: number): void {
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.heap[parent].score <= this.heap[i].score) break;
      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
      i = parent;
    }
  }

  private _sinkDown(i: number): void {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const left = 2 * i + 1, right = 2 * i + 2;
      if (left < n && this.heap[left].score < this.heap[smallest].score) smallest = left;
      if (right < n && this.heap[right].score < this.heap[smallest].score) smallest = right;
      if (smallest === i) break;
      [this.heap[i], this.heap[smallest]] = [this.heap[smallest], this.heap[i]];
      i = smallest;
    }
  }
}

// ─── Algorithm ────────────────────────────────────────────────────────────────

function getTopNNotifications(notifications: Notification[], n: number): ScoredNotification[] {
  logger.info(`Computing top-${n} priority notifications from ${notifications.length} total`);
  const now = Date.now();
  const heap = new MinHeap();

  for (const notif of notifications) {
    const score = computeScore(notif, now);
    const scored: ScoredNotification = { ...notif, score };
    if (heap.size < n) {
      heap.push(scored);
    } else if (heap.peek() && score > heap.peek()!.score) {
      heap.poll();
      heap.push(scored);
    }
  }

  const results = heap.toArray().sort((a, b) => b.score - a.score);
  logger.info(`Top-${n} computation complete — returned ${results.length} results`);
  return results;
}

// ─── Main ─────────────────────────────────────────────────────────────────────

const MY_CREDENTIALS: Credentials = {
  email:        "keerthiy483@gmail.com",
  name:         "yerrareddy gari keerthi",
  rollNo:       "2023003268",
  accessCode:   "wgKtgZ",
  clientID:     "09f2e166-8b8e-4ebb-b411-84cb94bf813a",
  clientSecret: "KNnsudvYPvHgqYED",
};

async function main() {
  logger.info("=== Priority Notification System Starting ===");

  try {
    const token = await getToken(MY_CREDENTIALS);
    const notifications = await fetchNotifications(token);

    const TOP_N = 10;
    const topN = getTopNNotifications(notifications, TOP_N);

    console.log(`\n🏆 Top ${TOP_N} Priority Notifications\n${"─".repeat(70)}`);
    topN.forEach((n, i) => {
      console.log(
        `${String(i + 1).padStart(2)}. [${n.Type.padEnd(9)}] ` +
        `${n.Message.padEnd(35)} | Score: ${n.score.toFixed(6)} | ${n.Timestamp}`
      );
    });

    logger.info("=== Priority Notification System Completed Successfully ===");
  } catch (err) {
    logger.error(`Fatal error: ${String(err)}`);
    process.exit(1);
  }
}

main();
