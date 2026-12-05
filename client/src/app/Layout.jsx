import { startTransition } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext.jsx";
import { roleHome } from "../features/auth/paths.js";

export default function Layout({ featureRoutes }) {
  const { user, status, logout } = useAuth();
  const navigate = useNavigate();

  function signOut() {
    startTransition(() => {
      logout();
      navigate("/", { replace: true });
    });
  }

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Đến nội dung chính
      </a>
      <header className="app-header">
        <div className="page-width app-header__inner">
          <Link className="brand" to="/">
            ClubFlow
          </Link>
          <nav aria-label="Điều hướng chính">
            {user ? (
              <>
                <Link className="button button--quiet" to={roleHome[user.role] ?? "/"}>
                  Trang của tôi
                </Link>
                <button className="button button--quiet" type="button" onClick={signOut}>
                  Đăng xuất
                </button>
              </>
            ) : (
              status !== "loading" && (
                <Link className="button" to="/login">
                  Đăng nhập
                </Link>
              )
            )}
          </nav>
        </div>
      </header>
      <main className="page-width app-main" id="main" tabIndex={-1}>
        <Outlet context={featureRoutes} />
      </main>
      <footer className="app-footer">
        <div className="page-width">ClubFlow</div>
      </footer>
    </div>
  );
}
