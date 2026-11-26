import { NotificationsPage, ResultsPage } from "./ResultsPages.jsx";
import "./results.css";

export const resultRoutes = [
  { path: "/executive/results", Component: ResultsPage, roles: ["Executive"] },
  { path: "/notifications", Component: NotificationsPage, roles: ["Applicant"] },
];
