import { NotificationsPage, ResultsPage } from "./ResultsPages.jsx";
import "./results.css";

export const resultRoutes = [
  {
    path: "/executive/results",
    Component: ResultsPage,
    roles: ["Executive"],
    homeLabel: "Kết quả tuyển dụng",
  },
  {
    path: "/notifications",
    Component: NotificationsPage,
    roles: ["Applicant"],
    homeLabel: "Thông báo kết quả",
  },
];
