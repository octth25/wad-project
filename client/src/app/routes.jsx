import { Link } from "react-router-dom";
import { ApplicantPositions } from "../features/applicant/ApplicationsPages.jsx";
import { applicantRoutes } from "../features/applicant/routes.jsx";
import { useAuth } from "../features/auth/AuthContext.jsx";
import LoginPage from "../features/auth/LoginPage.jsx";
import { roleHome } from "../features/auth/paths.js";
import { resultRoutes } from "../features/results/routes.jsx";
import { createReviewRoutes } from "../features/review/ReviewPage.jsx";

const homeTitle = {
  Executive: "Điều hành tuyển dụng",
  Applicant: "Ứng viên",
  Interviewer: "Phỏng vấn",
};

function RoleHome() {
  const { user, token } = useAuth();
  return (
    <section className="panel">
      <h1>{homeTitle[user.role]}</h1>
      <p>Xin chào, {user.name}.</p>
      {user.role === "Executive" && (
        <ul>
          <li><Link className="button" to="/executive/applications">Duyệt hồ sơ ứng tuyển</Link></li>
          <li><Link className="button" to="/executive/results">Kết quả tuyển dụng</Link></li>
        </ul>
      )}
      {user.role === "Applicant" && (
        <>
          <Link className="button" to="/applications">Hồ sơ của tôi</Link>
          {" "}
          <Link className="button" to="/notifications">Thông báo kết quả</Link>
          <ApplicantPositions key={JSON.stringify([user.id, token])} />
        </>
      )}
    </section>
  );
}

function Home() {
  const { user } = useAuth();
  return (
    <section className="panel">
      <h1>ClubFlow</h1>
      <p>Cổng tuyển dụng câu lạc bộ.</p>
      <Link className="button" to={user ? roleHome[user.role] : "/login"}>{user ? "Trang của tôi" : "Đăng nhập"}</Link>
    </section>
  );
}

function NotFound() {
  return (
    <section className="panel">
      <h1>Không tìm thấy trang</h1>
      <Link className="button" to="/">Về trang chủ</Link>
    </section>
  );
}

// Add feature-owned arrays of { path, Component, roles } here as they land.
export const routes = [
  { path: "/", Component: Home },
  { path: "/login", Component: LoginPage },
  ...Object.entries(roleHome).map(([role, path]) => ({ path, Component: RoleHome, roles: [role] })),
  ...applicantRoutes,
  ...createReviewRoutes(),
  ...resultRoutes,
  { path: "*", Component: NotFound },
];
