// How long a sign-in lasts without being used. After this many hours with
// no request to the server, the next visit or action signs the person out
// (the server checks it; the screens only show the message). Shared by the
// server (server/auth/session.js) and the screens, so the wording matches.
export const SESSION_IDLE_HOURS = 3
export const SESSION_IDLE_MS = SESSION_IDLE_HOURS * 60 * 60 * 1000

export const SESSION_ENDED_MESSAGE = `You were signed out because CharityFlow wasn't used for ${SESSION_IDLE_HOURS} hours. Please sign in again.`
