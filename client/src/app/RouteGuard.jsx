import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext.jsx";
import { ErrorState, LoadingState } from "../shared/Feedback.jsx";

export default function RouteGuard({ roles, children }) {
  const { status, user, error, retry } = useAuth();
  const { pathname, search, hash } = useLocation();

  if (status === "signed-out") {
    return <Navigate replace to="/login" state={{ returnTo: pathname + search + hash }} />;
  }
  if (status === "loading") {
    return (
      <section className="panel">
        <h1>Kiểm tra phiên</h1>
        <LoadingState />
      </section>
    );
  }
  if (status === "error") {
    return (
      <section className="panel">
        <h1>Kiểm tra phiên</h1>
        <ErrorState message={error.message} onRetry={retry} />
      </section>
    );
  }
  if (!roles.includes(user.role)) {
    return (
      <section className="panel">
        <h1>Không có quyền truy cập</h1>
        <p>Tài khoản này không có quyền mở trang.</p>
      </section>
    );
  }
  return children;
}
