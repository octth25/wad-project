const key = "clubflow.pa3.session";

function readStoredToken() {
  try {
    return globalThis.sessionStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

let session = { token: readStoredToken() };
const expiryListeners = new Set();

export function getSessionToken() {
  return session.token;
}

export function getSessionSnapshot() {
  return session;
}

export function setSessionToken(value) {
  session = { token: value };
  try {
    if (value) globalThis.sessionStorage?.setItem(key, value);
    else globalThis.sessionStorage?.removeItem(key);
  } catch {
    // Keep the active session in memory when the browser disables storage.
  }
}

export function expireSession(requestSession) {
  // Each login creates a new snapshot, even when the server reissues the same token.
  if (session !== requestSession || !session.token) return;
  setSessionToken(null);
  for (const notify of expiryListeners) notify();
}

export function onSessionExpiry(notify) {
  expiryListeners.add(notify);
  return () => expiryListeners.delete(notify);
}
