import { useSession } from '../hooks/useSession.jsx'
import { SESSION_ENDED_MESSAGE } from '../lib/sessionPolicy.js'

// Shown once after the server signs someone out for not using the app
// (idle timeout, src/lib/sessionPolicy.js). Their saved data is untouched.
export default function SessionEndedNotice() {
  const session = useSession()
  if (!session.endedIdle || session.signedIn) return null
  return (
    <div className="card form-stack session-ended" role="status">
      <p>
        <strong>{SESSION_ENDED_MESSAGE}</strong> Everything saved in your account is still there.
      </p>
      <div className="btn-row">
        <a className="btn btn-primary" href="#/signin" onClick={session.dismissEnded}>
          Sign in
        </a>
        <button type="button" className="btn btn-secondary" onClick={session.dismissEnded}>
          Not now
        </button>
      </div>
    </div>
  )
}
