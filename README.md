# AffordMed Campus Hiring Evaluation — Frontend

## Repository Structure

```
affordmed-notifications/
├── Notification System Design.md   ← Stage 1 design doc
├── stage1/
│   ├── logger.ts                   ← Logging middleware
│   ├── priorityNotifications.ts    ← Priority algorithm
│   ├── tsconfig.json
│   ├── package.json
│   └── screenshots/                ← Add output screenshots here
└── stage2/
    ├── src/
    │   ├── App.tsx
    │   ├── main.tsx
    │   ├── theme.ts
    │   ├── components/
    │   │   ├── NotificationCard.tsx
    │   │   ├── Sidebar.tsx
    │   │   └── MobileNav.tsx
    │   ├── hooks/
    │   │   └── useNotifications.ts
    │   ├── pages/
    │   │   ├── AllNotificationsPage.tsx
    │   │   └── PriorityInboxPage.tsx
    │   └── utils/
    │       ├── logger.ts
    │       └── priority.ts
    ├── index.html
    ├── vite.config.ts
    └── package.json
```

---

## Stage 1 — Running the Priority Algorithm

```bash
cd stage1
npm install
npx ts-node priorityNotifications.ts
```

Output: prints top-10 priority notifications to stdout using structured JSON logs.

---

## Stage 2 — Running the React App

```bash
cd stage2
npm install
npm run dev
```

App runs at **http://localhost:3000**

### Pages

| Route | Description |
|---|---|
| `/` | All Notifications — paginated, filterable by type, read/unread state |
| `/priority` | Priority Inbox — top-N slider (5–50), type filter, priority score display |

### Features
- **Material UI** throughout — no ShadCN, no Tailwind
- **Responsive** — sidebar on desktop, bottom nav on mobile
- **Read/Unread state** — persisted in `localStorage`; click any card to mark read
- **Priority scoring** — Placement > Result > Event, exponential recency decay, O(M log N) min-heap
- **Polling** — auto-refreshes every 30 seconds for live updates
- **Error handling** — retry button on API failure, abort in-flight requests on re-fetch
- **Logging middleware** — all console logging replaced with structured JSON logger

---

## API

```
GET http://4.224.186.213/evaluation-service/notifications
  ?page=1
  &limit=20
  &notification_type=Placement|Result|Event
```
