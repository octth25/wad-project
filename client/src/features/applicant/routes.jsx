import ApplyPage from "./ApplyPage.jsx";
import { ApplicationDetailPage, MyApplicationsPage } from "./ApplicationsPages.jsx";
import "./applicant.css";

export const applicantRoutes = [
  { path: "/positions/:positionId/apply", Component: ApplyPage, roles: ["Applicant"] },
  {
    path: "/applications",
    Component: MyApplicationsPage,
    roles: ["Applicant"],
    homeLabel: "Hồ sơ của tôi",
  },
  { path: "/applications/:id", Component: ApplicationDetailPage, roles: ["Applicant"] },
];
