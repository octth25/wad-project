import { Link } from "react-router-dom";
import { ApplicantPositions } from "../features/applicant/ApplicationsPages.jsx";
import { applicantRoutes } from "../features/applicant/routes.jsx";
import { useAuth } from "../features/auth/AuthContext.jsx";
import LoginPage from "../features/auth/LoginPage.jsx";
import { roleHome } from "../features/auth/paths.js";
import { applicationHandoff, campaignRoutes } from "../features/campaigns/PublicCampaignPage.jsx";
import { campaignEditorRoutes } from "../features/campaigns/CampaignEditorPage.jsx";
import { interviewSetupRoutes } from "../features/interview-setup/InterviewSetupPage.jsx";
import { interviewerRoutes } from "../features/interviewer/InterviewerPages.jsx";
import { resultRoutes } from "../features/results/routes.jsx";
import { createReviewRoutes } from "../features/review/ReviewPage.jsx";
import { scheduleRoutes } from "../features/scheduling/InterviewSchedulePage.jsx";

const homeTitle = {
  Executive: "Điều hành tuyển dụng",
  Applicant: "Ứng viên",
  Interviewer: "Phỏng vấn",
};

function RoleHome() {
  const { user, token } = useAuth();
  const tools = featureRoutes.filter(
    (route) => route.homeLabel && route.roles?.includes(user.role),
  );
  return (
    <section className="panel">
      <h1>{homeTitle[user.role]}</h1>
      <p>Xin chào, {user.name}.</p>
      <nav aria-label="Công việc theo vai trò" className="role-actions">
        <Link className="button button--quiet" to="/campaign">
          Xem chiến dịch tuyển dụng
        </Link>
        {tools.map(({ path, homeLabel, homePath }) => (
          <Link className="button" key={path} to={homePath ?? path}>
            {homeLabel}
          </Link>
        ))}
      </nav>
      {user.role === "Applicant" && <ApplicantPositions key={JSON.stringify([user.id, token])} />}
    </section>
  );
}

function NotFound() {
  return (
    <section className="panel">
      <h1>Không tìm thấy trang</h1>
      <Link className="button" to="/">
        Về trang chủ
      </Link>
    </section>
  );
}

// Register feature-owned arrays here. homeLabel adds a link for eligible roles.
export const featureRoutes = [
  ...campaignRoutes,
  ...campaignEditorRoutes,
  ...applicantRoutes,
  ...createReviewRoutes({ scheduleAvailable: true }),
  ...interviewSetupRoutes,
  ...scheduleRoutes,
  ...interviewerRoutes,
  ...resultRoutes,
];

export const routes = [
  ...featureRoutes,
  ...(!featureRoutes.some(({ path }) => path === applicationHandoff.path)
    ? [applicationHandoff]
    : []),
  { path: "/login", Component: LoginPage },
  ...Object.entries(roleHome).map(([role, path]) => ({ path, Component: RoleHome, roles: [role] })),
  { path: "*", Component: NotFound },
];
