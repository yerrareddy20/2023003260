# Stage 1 — Notification System Design

## Problem Statement

Students receive a high volume of campus notifications (Placement, Result, Event). The goal is to always surface the **top N most important unread notifications** first, where importance is a function of both **type weight** and **recency**.

---

## Priority Model

### Type Weights

| Type      | Weight |
|-----------|--------|
| Placement | 3      |
| Result    | 2      |
| Event     | 1      |

Placement notifications are most actionable, Results are time-sensitive, and Events are informational.

### Recency Decay

Raw age penalises old notifications, but a linear penalty collapses scores too fast. An **exponential decay** model is used:

```
score = typeWeight × e^(−λ × age_ms)
```

Where:
- `age_ms` = current time − notification timestamp (in milliseconds)
- `λ = ln(2) / HALF_LIFE_MS` (half-life = 24 hours)

This means:
- A Placement posted **now** scores `3.0`
- The same Placement posted **24 hours ago** scores `1.5`
- A Result posted **now** scores `2.0` — still beats a 24-hour-old Placement

---

## Algorithm: Min-Heap of Size N

### Why a Min-Heap?

A **min-heap of capacity N** is the optimal data structure to track the top-N items from a stream:

- **Push a notification** → O(log N)
- **Evict the minimum** (when heap is full and new item has higher score) → O(log N)
- **Total for M notifications** → **O(M log N)** time, **O(N)** space

Alternatives considered:

| Approach | Time | Space | Notes |
|---|---|---|---|
| Sort all | O(M log M) | O(M) | Simple but wasteful, stores everything |
| Full max-heap | O(M log M) | O(M) | No advantage over sort for one-shot |
| **Min-heap of size N** | **O(M log N)** | **O(N)** | ✅ Optimal for both one-shot and streaming |
| Partial quickselect | O(M) avg | O(M) | Faster but not streaming-friendly |

### Algorithm Steps

```
initialise empty min-heap of max size N

for each notification in stream:
    score = computeScore(notification)

    if heap.size < N:
        heap.push(notification, score)
    elif score > heap.peek().score:   ← heap.peek() is the LOWEST score in heap
        heap.poll()                   ← evict the least important
        heap.push(notification, score)
    else:
        discard notification

result = heap.extractAll().sortByScoreDescending()
```

---

## Handling a Live Stream of New Notifications

The `PriorityInbox` class wraps the heap and exposes:

- **`add(notification)`** — O(log N) per call. Safe to call in a WebSocket handler, polling callback, or queue consumer.
- **`getTop()`** — returns current top-N sorted list. O(N log N) read (heap copy + sort).

This means as new notifications arrive in real-time, the heap self-adjusts in O(log N) per notification — no full re-sort needed.

### Periodic Re-scoring

Since recency scores change over time (older notifications decay), a **periodic re-score** job is recommended:

- Every 15–30 minutes, recompute all scores in the heap.
- O(N) re-score + O(N log N) re-heapify.
- Can be triggered by a `setInterval` in the backend service.

---

## API Usage

```
GET http://4.224.186.213/evaluation-service/notifications
```

Fetches all notifications. The algorithm then computes priority entirely in-memory — **no database query is needed**.

---

## File Structure

```
stage1/
├── logger.ts                    # Logging middleware (Pre-Test Setup)
├── priorityNotifications.ts     # Core algorithm + PriorityInbox class
├── tsconfig.json
├── package.json
└── screenshots/                 # Output screenshots
```

---

## How to Run

```bash
cd stage1
npm install
npx ts-node priorityNotifications.ts
```

---

## Complexity Summary

| Operation | Time | Space |
|---|---|---|
| One-shot top-N from M notifications | O(M log N) | O(N) |
| Add one new notification to live inbox | O(log N) | O(1) |
| Read current top-N | O(N log N) | O(N) |
| Periodic re-score (N items in heap) | O(N log N) | O(N) |
