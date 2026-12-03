import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, SESSION_EXPIRED_EVENT } from '../lib/api.js'

// Who is signed in, shared by every page. Asks GET /api/auth/session once
// on load; pages call refresh() after signing in or out. Only the email and
// an admin flag reach the browser, never a token. `endedIdle` is true when
// the server just signed the person out for not using the app (idle
// timeout), so the app can say why; dismissEnded() hides that message.
const SessionContext = createContext({ loading: true, signedIn: false, refresh: async () => {} })

export function SessionProvider({ children }) {
  const [session, setSession] = useState({ loading: true, signedIn: false })

  const refresh = useCallback(async () => {
    const res = await api('GET', '/api/auth/session')
    if (res.ok) {
      setSession({
        loading: false,
        signedIn: !!res.data.signedIn,
        email: res.data.email,
        isAdmin: !!res.data.isAdmin,
        endedIdle: res.data.endedReason === 'idle',
      })
    } else {
      // Server unreachable: behave as a guest. The calculator still works.
      setSession({ loading: false, signedIn: false, unreachable: res.status === 0 })
    }
  }, [])

  // Any request answered "session expired" (e.g. a tab left open for hours,
  // then used): switch to signed out at once and show the message.
  const expire = useCallback(() => setSession({ loading: false, signedIn: false, endedIdle: true }), [])
  const dismissEnded = useCallback(() => setSession((s) => ({ ...s, endedIdle: false })), [])

  useEffect(() => {
    refresh()
    // Opened offline, then reconnected: find out who is signed in (S5.2).
    window.addEventListener('online', refresh)
    window.addEventListener(SESSION_EXPIRED_EVENT, expire)
    return () => {
      window.removeEventListener('online', refresh)
      window.removeEventListener(SESSION_EXPIRED_EVENT, expire)
    }
  }, [refresh, expire])

  return <SessionContext.Provider value={{ ...session, refresh, dismissEnded }}>{children}</SessionContext.Provider>
}

// eslint-disable-next-line react/only-export-components
export function useSession() {
  return useContext(SessionContext)
}
