/**
 * Logging Middleware — AffordMed Campus Hiring Evaluation
 *
 * Calls the AffordMed Log API on every log invocation:
 *   POST http://4.224.186.213/evaluation-service/logs
 *   Authorization: Bearer <token>
 *
 * Log(stack, level, package, message)
 * All field values are lowercase as per spec.
 */

const LOG_API_URL = "http://4.224.186.213/evaluation-service/logs";

export type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";

let _token: string | null = null;

export function setToken(token: string): void {
  _token = token;
}

async function sendLog(
  stack: "backend" | "frontend",
  level: LogLevel,
  pkg: string,
  message: string
): Promise<void> {
  // Mirror to stdout/stderr for local visibility
  const line = JSON.stringify({
    timestamp: new Date().toISOString(),
    stack,
    level,
    package: pkg,
    message,
  });
  if (level === "error" || level === "fatal") {
    process.stderr.write(line + "\n");
  } else {
    process.stdout.write(line + "\n");
  }

  if (!_token) return; // no token yet (pre-auth phase)

  try {
    await fetch(LOG_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${_token}`,
      },
      body: JSON.stringify({ stack, level, package: pkg, message }),
    });
  } catch {
    // Swallow — logging must never crash the app
  }
}

export class Logger {
  private module: string;

  constructor(module: string) {
    this.module = module;
  }

  debug(message: string): void  { sendLog("backend", "debug",  this.module, message); }
  info(message: string): void   { sendLog("backend", "info",   this.module, message); }
  warn(message: string): void   { sendLog("backend", "warn",   this.module, message); }
  error(message: string): void  { sendLog("backend", "error",  this.module, message); }
  fatal(message: string): void  { sendLog("backend", "fatal",  this.module, message); }
}
