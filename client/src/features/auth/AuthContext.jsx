import { createContext, useContext, useEffect, useState } from "react";
import { getProfile, signIn } from "../../api/auth.js";
import { getSessionToken, setSessionToken } from "./session.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(getSessionToken);
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(() => getSessionToken() ? "loading" : "signed-out");
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  function updateToken(value) {
    setSessionToken(value);
    setToken(value);
  }

  useEffect(() => {
    // A successful sign-in already provides the user. Restore only stored sessions.
    if (!token || user) return;
    const controller = new AbortController();
    getProfile(controller.signal).then(({ user: profile }) => {
      if (controller.signal.aborted) return;
      setUser(profile);
      setStatus("signed-in");
    }).catch((failure) => {
      if (controller.signal.aborted) return;
      if (failure.status === 401) {
        updateToken(null);
        setStatus("signed-out");
      } else {
        setError(failure);
        setStatus("error");
      }
    });
    return () => controller.abort();
  }, [token, user, attempt]);

  async function login(credentials, { signal } = {}) {
    const session = await signIn(credentials, signal);
    signal?.throwIfAborted();
    updateToken(session.token);
    setUser(session.user);
    setError(null);
    setStatus("signed-in");
    return session.user;
  }

  function logout() {
    updateToken(null);
    setUser(null);
    setError(null);
    setStatus("signed-out");
  }

  function retry() {
    setError(null);
    setStatus("loading");
    setAttempt((value) => value + 1);
  }

  return <AuthContext.Provider value={{ user, token, status, error, login, logout, retry }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth requires AuthProvider.");
  return auth;
}
