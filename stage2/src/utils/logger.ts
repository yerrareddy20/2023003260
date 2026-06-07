/**
 * Logging Middleware — AffordMed Campus Hiring Evaluation
 *
 * Sends every log call to the AffordMed Test Server Log API:
 *   POST http://4.224.186.213/evaluation-service/logs
 *
 * Log(stack, level, package, message)
 *
 * All values MUST be lowercase as per the spec.
 */

// ─── Types (lowercase only as per spec) ──────────────────────────────────────

export type LogStack = 'frontend' | 'backend'
export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'fatal'
export type LogPackage =
  | 'handler'
  | 'db'
  | 'router'
  | 'middleware'
  | 'component'
  | 'hook'
  | 'util'
  | 'api'
  | 'auth'
  | 'priority'

const LOG_API_URL = 'http://4.224.186.213/evaluation-service/logs'

// Token is set once after auth and reused for all log calls
let _authToken: string | null = null

export function setAuthToken(token: string): void {
  _authToken = token
}

export function getAuthToken(): string | null {
  return _authToken
}

// ─── Core Log function ────────────────────────────────────────────────────────

/**
 * Sends a log entry to the AffordMed Test Server.
 * Fire-and-forget — never throws, never blocks the caller.
 */
async function sendLog(
  stack: LogStack,
  level: LogLevel,
  pkg: LogPackage,
  message: string
): Promise<void> {
  // Also mirror to browser console for local dev visibility
  const prefix = `[${stack}][${level}][${pkg}]`
  if (level === 'error' || level === 'fatal') {
    // eslint-disable-next-line no-console
    console.error(prefix, message)
  } else if (level === 'warn') {
    // eslint-disable-next-line no-console
    console.warn(prefix, message)
  } else {
    // eslint-disable-next-line no-console
    console.info(prefix, message)
  }

  if (!_authToken) {
    // eslint-disable-next-line no-console
    console.warn('[Logger] No auth token set — skipping remote log')
    return
  }

  try {
    await fetch(LOG_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${_authToken}`,
      },
      body: JSON.stringify({ stack, level, package: pkg, message }),
    })
    // We intentionally ignore the response — logging must never break the app
  } catch {
    // Silently swallow — network failure must not crash the app
  }
}

// ─── Logger class ─────────────────────────────────────────────────────────────

export class Logger {
  private stack: LogStack
  private pkg: LogPackage

  constructor(stack: LogStack, pkg: LogPackage) {
    this.stack = stack
    this.pkg = pkg
  }

  debug(message: string): void {
    sendLog(this.stack, 'debug', this.pkg, message)
  }

  info(message: string): void {
    sendLog(this.stack, 'info', this.pkg, message)
  }

  warn(message: string): void {
    sendLog(this.stack, 'warn', this.pkg, message)
  }

  error(message: string): void {
    sendLog(this.stack, 'error', this.pkg, message)
  }

  fatal(message: string): void {
    sendLog(this.stack, 'fatal', this.pkg, message)
  }
}

export function createLogger(stack: LogStack, pkg: LogPackage): Logger {
  return new Logger(stack, pkg)
}
