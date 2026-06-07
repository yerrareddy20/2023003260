/**
 * Auth Utility — AffordMed Campus Hiring Evaluation
 *
 * Step 1: POST /register  → clientID + clientSecret
 * Step 2: POST /auth      → Bearer token
 * Step 3: Use token in all subsequent API calls
 *
 * Token is stored in localStorage and reused across sessions.
 */

import { setAuthToken, createLogger } from './logger'

const logger = createLogger('frontend', 'auth')

const BASE_URL = 'http://4.224.186.213/evaluation-service'
const TOKEN_KEY = 'affordmed_token'
const TOKEN_EXPIRY_KEY = 'affordmed_token_expiry'

export interface RegisterPayload {
  email: string
  name: string
  mobileNo: string
  githubUsername: string
  rollNo: string
  accessCode: string
}

export interface Credentials {
  clientID: string
  clientSecret: string
  email: string
  name: string
  rollNo: string
  accessCode: string
}

// ─── Registration ─────────────────────────────────────────────────────────────

export async function register(payload: RegisterPayload): Promise<Credentials> {
  logger.info('Sending registration request to evaluation server')

  const res = await fetch(`${BASE_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const text = await res.text()
    logger.error(`Registration failed: ${res.status} ${res.statusText} — ${text}`)
    throw new Error(`Registration failed: ${res.status}`)
  }

  const data = await res.json()
  logger.info('Registration successful — clientID received')
  return data as Credentials
}

// ─── Token fetch ──────────────────────────────────────────────────────────────

export async function fetchToken(creds: Credentials): Promise<string> {
  logger.info('Requesting authorization token from evaluation server')

  const res = await fetch(`${BASE_URL}/auth`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(creds),
  })

  if (!res.ok) {
    const text = await res.text()
    logger.error(`Auth token request failed: ${res.status} — ${text}`)
    throw new Error(`Auth failed: ${res.status}`)
  }

  const data = await res.json()
  const token: string = data.access_token
  const expiresIn: number = data.expires_in

  // Persist token
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(TOKEN_EXPIRY_KEY, String(expiresIn))

  setAuthToken(token)
  logger.info('Authorization token obtained and set successfully')
  return token
}

// ─── Init: load token from storage or re-fetch ────────────────────────────────

/**
 * Call this once on app startup.
 * Pass your stored credentials (clientID, clientSecret, etc.)
 * It will load from localStorage if token is still valid, or re-fetch.
 */
export async function initAuth(creds: Credentials): Promise<void> {
  const stored = localStorage.getItem(TOKEN_KEY)
  const expiry = Number(localStorage.getItem(TOKEN_EXPIRY_KEY) ?? 0)
  const nowSec = Math.floor(Date.now() / 1000)

  if (stored && expiry > nowSec) {
    logger.info('Loaded valid auth token from localStorage')
    setAuthToken(stored)
    return
  }

  logger.info('No valid cached token — fetching new token')
  await fetchToken(creds)
}

// ─── Convenience: get stored token ───────────────────────────────────────────

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}
