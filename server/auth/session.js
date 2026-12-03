// The session lives in one HttpOnly cookie, so page scripts can never read
// the tokens inside it. The cookie holds the Supabase access token (short
// lived), the refresh token, and when the sign-in was last used; every
// request re-checks the tokens with Supabase.
//
// Idle timeout: a sign-in not used for SESSION_IDLE_HOURS ends. Each request
// moves "last used" forward and renews the cookie for that long, so the
// browser also drops it after that much quiet time. A request that arrives
// later ends the session on Supabase too, so the old tokens stop working.
import { SESSION_ENDED_MESSAGE, SESSION_IDLE_MS } from '../../src/lib/sessionPolicy.js'

export const COOKIE_NAME = 'cf_session'
const CLOCK_SKEW_MS = 5 * 60 * 1000

// Reads one cookie value from the Cookie header without a library.
export function readCookie(header, name) {
  if (!header) return null
  for (const part of header.split(';')) {
    const eq = part.indexOf('=')
    if (eq === -1) continue
    if (part.slice(0, eq).trim() === name) return part.slice(eq + 1).trim()
  }
  return null
}

// { access, refresh, lastActive } <-> cookie text (base64url JSON).
// lastActive is milliseconds since 1970 (Date.now()).
export function encodeSession(access, refresh, lastActive = Date.now()) {
  return Buffer.from(JSON.stringify({ a: access, r: refresh, t: lastActive })).toString('base64url')
}

export function decodeSession(value) {
  if (!value) return null
  try {
    const parsed = JSON.parse(Buffer.from(value, 'base64url').toString('utf8'))
    if (typeof parsed.a === 'string' && typeof parsed.r === 'string') {
      // Cookies from before the idle timeout have no time: treated as idle.
      const lastActive = Number.isFinite(parsed.t) ? parsed.t : null
      return { access: parsed.a, refresh: parsed.r, lastActive }
    }
  } catch {
    // fall through: a damaged cookie is treated as no session
  }
  return null
}

// Secure (HTTPS-only) whenever the request came in over HTTPS. On Render the
// app sits behind a proxy, so index.js sets "trust proxy" for req.secure.
function cookieOptions(req) {
  return { httpOnly: true, secure: req.secure, sameSite: 'lax', path: '/' }
}

// Only one session cookie header per response: a later set or clear
// replaces an earlier one (e.g. a request that renews and then signs out).
function dropPendingCookie(res) {
  const current = res.getHeader('Set-Cookie')
  if (!current) return
  const others = (Array.isArray(current) ? current : [current]).filter((c) => !String(c).startsWith(`${COOKIE_NAME}=`))
  if (others.length) res.setHeader('Set-Cookie', others)
  else res.removeHeader('Set-Cookie')
}

// Signs in (or renews) with "last used" set to now.
export function setSessionCookie(req, res, access, refresh, now = Date.now()) {
  dropPendingCookie(res)
  res.cookie(COOKIE_NAME, encodeSession(access, refresh, now), { ...cookieOptions(req), maxAge: SESSION_IDLE_MS })
}

export function clearSessionCookie(req, res) {
  dropPendingCookie(res)
  res.clearCookie(COOKIE_NAME, cookieOptions(req))
}

// True when the sign-in has gone unused for too long (or has no usable
// time, or a time in the future that only a hand-made cookie could have).
export function isIdle(lastActive, now = Date.now()) {
  if (lastActive === null || lastActive === undefined) return true
  return now - lastActive > SESSION_IDLE_MS || lastActive > now + CLOCK_SKEW_MS
}

// Ends an idle session on Supabase so its tokens can't be used again. The
// access token may already have expired, so it refreshes once to sign out.
// Best effort: the cookie is cleared whatever happens.
async function endOnSupabase(auth, session) {
  try {
    const out = await auth.signOut(session.access, 'local')
    if (out.ok || out.status >= 500) return
    const refreshed = await auth.refresh(session.refresh)
    if (refreshed.ok && refreshed.data?.access_token) await auth.signOut(refreshed.data.access_token, 'local')
  } catch (err) {
    console.error('could not end an idle session on Supabase:', err.message)
  }
}

// Works out who is signed in. Returns { user, accessToken } or null.
// Steps: end the session if it has been idle too long (res.locals.sessionEnded
// is then 'idle'); check the access token with Supabase; if it was rejected
// (usually expired), try the refresh token once and store the new pair. If
// both fail the session is over (signed out, password reset elsewhere, or
// deleted). A live session has its "last used" time moved to now.
// Throws only if Supabase could not be reached, so a network blip never
// signs anyone out.
export async function loadSession(req, res, auth, now = Date.now()) {
  const session = decodeSession(readCookie(req.headers.cookie, COOKIE_NAME))
  if (!session) return null

  if (isIdle(session.lastActive, now)) {
    await endOnSupabase(auth, session)
    clearSessionCookie(req, res)
    res.locals.sessionEnded = 'idle'
    return null
  }

  const first = await auth.getUser(session.access)
  if (first.ok) {
    setSessionCookie(req, res, session.access, session.refresh, now)
    return { user: toUser(first.data), accessToken: session.access }
  }

  if (first.status >= 500) throw new Error(`auth check failed with ${first.status}`)

  const refreshed = await auth.refresh(session.refresh)
  if (refreshed.status >= 500) throw new Error(`token refresh failed with ${refreshed.status}`)
  if (!refreshed.ok || !refreshed.data?.access_token) {
    clearSessionCookie(req, res)
    return null
  }

  setSessionCookie(req, res, refreshed.data.access_token, refreshed.data.refresh_token, now)
  return { user: toUser(refreshed.data.user), accessToken: refreshed.data.access_token }
}

function toUser(u) {
  return { id: u.id, email: u.email }
}

// Route guard: only lets signed-in users through, and puts the user on
// req.user. Every route that touches user data must use this.
export function requireUser(auth) {
  return async (req, res, next) => {
    const session = await loadSession(req, res, auth)
    if (!session) {
      if (res.locals.sessionEnded === 'idle') {
        return res.status(401).json({ error: 'session_expired', message: SESSION_ENDED_MESSAGE })
      }
      return res.status(401).json({ error: 'signed_out', message: 'Please sign in.' })
    }
    req.user = session.user
    req.accessToken = session.accessToken
    next()
  }
}
