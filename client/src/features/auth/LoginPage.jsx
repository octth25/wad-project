import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { ErrorState, LoadingState } from "../../shared/Feedback.jsx";
import { FormField } from "../../shared/FormField.jsx";
import { useAuth } from "./AuthContext.jsx";
import { getReturnPath, roleHome } from "./paths.js";

export default function LoginPage() {
  const { login, status, user, error, retry } = useAuth();
  const { state } = useLocation();
  const [failure, setFailure] = useState(null);
  const [pending, setPending] = useState(false);
  const returnPath = getReturnPath(state?.returnTo);

  if (status === "signed-in") return <Navigate replace to={returnPath ?? roleHome[user.role] ?? "/"} />;

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    setFailure(null);
    setPending(true);
    try {
      await login({ email: form.get("email").trim(), password: form.get("password") });
    } catch (error) {
      setFailure(error);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="panel panel--narrow">
      <h1>Đăng nhập</h1>
      {status === "loading" && <LoadingState message="Đang kiểm tra phiên đăng nhập…" />}
      {status === "error" && <ErrorState message={error.message} onRetry={retry} />}
      {status === "signed-out" && (
        <form onSubmit={submit} aria-busy={pending}>
          {failure && <ErrorState message={failure.message} />}
          <FormField label="Email" id="login-email" name="email" type="email" autoComplete="username"
            required maxLength={254} error={failure?.fields?.email} />
          <FormField label="Mật khẩu" id="login-password" name="password" type="password" autoComplete="current-password"
            required maxLength={128} error={failure?.fields?.password} />
          <button className="button" type="submit" disabled={pending}>{pending ? "Đang đăng nhập…" : "Đăng nhập"}</button>
        </form>
      )}
    </section>
  );
}
