import { Link } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext.jsx";
import LoginPage from "../features/auth/LoginPage.jsx";
import { roleHome } from "../features/auth/paths.js";
import { interviewSetupRoutes } from "../features/interview-setup/InterviewSetupPage.jsx";
import { scheduleRoutes } from "../features/scheduling/InterviewSchedulePage.jsx";

const homeTitle = {
  Executive: "Điều hành tuyển dụng",
  Applicant: "Ứng viên",
  Interviewer: "Phỏng vấn",
};

function RoleHome() {
  const { user } = useAuth();
  return (
    <section className="panel">
      <h1>{homeTitle[user.role]}</h1>
      <p>Xin chào, {user.name}.</p>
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
  ...interviewSetupRoutes,
  ...scheduleRoutes,
  { path: "*", Component: NotFound },
];
