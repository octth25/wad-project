import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { ErrorState, LoadingState } from "../../shared/Feedback.jsx";
import { FormField } from "../../shared/FormField.jsx";
import { useAuth } from "./AuthContext.jsx";
import { validateCredentials } from "./credentials.js";
import { getReturnPath, roleHome } from "./paths.js";

export default function LoginPage() {
  const { login, status, user, error, expired, retry } = useAuth();
  const { state } = useLocation();
  const [failure, setFailure] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [pending, setPending] = useState(false);
  const submission = useRef(null);
  const returnPath = getReturnPath(state?.returnTo);

  useEffect(() => () => submission.current?.abort(), []);

  if (status === "signed-in")
    return <Navigate replace to={returnPath ?? roleHome[user.role] ?? "/"} />;

  async function submit(event) {
    event.preventDefault();
    if (submission.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const credentials = { email: data.get("email").trim(), password: data.get("password") };
    const errors = validateCredentials(credentials, form.elements.email.validity.typeMismatch);
    setFailure(null);
    setFieldErrors(errors);
    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      form.elements.namedItem(firstInvalid).focus();
      return;
    }
    const controller = new AbortController();
    submission.current = controller;
    setPending(true);
    try {
      await login(credentials, { signal: controller.signal });
    } catch (error) {
      if (!controller.signal.aborted) {
        setFailure(error);
        setFieldErrors(error.fields ?? {});
      }
    } finally {
      submission.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return (
    <section className="panel panel--narrow">
      <h1>Đăng nhập</h1>
      {status === "loading" && <LoadingState message="Đang kiểm tra phiên đăng nhập…" />}
      {status === "error" && <ErrorState message={error.message} onRetry={retry} />}
      {status === "signed-out" && (
        <form onSubmit={submit} aria-busy={pending} noValidate>
          {expired && <p role="status">Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.</p>}
          {failure && <ErrorState message={failure.message} />}
          <FormField
            label="Email"
            id="login-email"
            name="email"
            type="email"
            autoComplete="username"
            required
            maxLength={254}
            error={fieldErrors.email}
          />
          <FormField
            label="Mật khẩu"
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            maxLength={128}
            error={fieldErrors.password}
          />
          <button className="button" type="submit" disabled={pending}>
            {pending ? "Đang đăng nhập…" : "Đăng nhập"}
          </button>
        </form>
      )}
    </section>
  );
}
