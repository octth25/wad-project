import { createContext, useContext, useEffect, useLayoutEffect, useState } from "react";
import { getProfile, signIn } from "../../api/auth.js";
import {
  getSessionSnapshot,
  getSessionToken,
  onSessionExpiry,
  setSessionToken,
} from "./session.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(getSessionToken);
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(() => (getSessionToken() ? "loading" : "signed-out"));
  const [error, setError] = useState(null);
  const [expired, setExpired] = useState(false);
  const [attempt, setAttempt] = useState(0);

  function updateToken(value) {
    setSessionToken(value);
    setToken(value);
  }

  useLayoutEffect(
    () =>
      onSessionExpiry(() => {
        setToken(null);
        setUser(null);
        setError(null);
        setExpired(true);
        setStatus("signed-out");
      }),
    [],
  );

  useEffect(() => {
    // A successful sign-in already provides the user. Restore only stored sessions.
    if (!token || user) return;
    const controller = new AbortController();
    const restoring = getSessionSnapshot();
    const isCurrent = () => !controller.signal.aborted && getSessionSnapshot() === restoring;
    getProfile(controller.signal)
      .then(({ user: profile }) => {
        if (!isCurrent()) return;
        setUser(profile);
        setStatus("signed-in");
      })
      .catch((failure) => {
        if (!isCurrent()) return;
        setError(failure);
        setStatus("error");
      });
    return () => controller.abort();
  }, [token, user, attempt]);

  async function login(credentials, { signal } = {}) {
    const session = await signIn(credentials, signal);
    signal?.throwIfAborted();
    updateToken(session.token);
    setUser(session.user);
    setError(null);
    setExpired(false);
    setStatus("signed-in");
    return session.user;
  }

  function logout() {
    updateToken(null);
    setUser(null);
    setError(null);
    setExpired(false);
    setStatus("signed-out");
  }

  function retry() {
    setError(null);
    setStatus("loading");
    setAttempt((value) => value + 1);
  }

  return (
    <AuthContext.Provider value={{ user, token, status, error, expired, login, logout, retry }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth requires AuthProvider.");
  return auth;
}
