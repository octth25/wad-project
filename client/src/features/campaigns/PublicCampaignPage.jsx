import { Link, useParams } from "react-router-dom";
import { getPublicCampaign } from "../../api/campaigns.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { EmptyState, ErrorState, LoadingState } from "../../shared/Feedback.jsx";
import { useResource } from "../../shared/useResource.js";
import CampaignContent from "./CampaignContent.jsx";
import { applicationRoutePath, applyPath } from "./paths.js";

function CampaignStatus({ title, resource, children }) {
  return (
    <section className="panel">
      <h1>{title}</h1>
      {resource.status === "loading" ? (
        <LoadingState />
      ) : resource.error?.code === "CAMPAIGN_NOT_PUBLISHED" ? (
        <EmptyState message="Chưa có chiến dịch tuyển dụng được công bố." />
      ) : resource.error ? (
        <ErrorState message={resource.error.message} onRetry={resource.retry} />
      ) : (
        children
      )}
    </section>
  );
}

function PublicCampaignPage() {
  const resource = useResource(getPublicCampaign);
  const { user } = useAuth();

  if (resource.status !== "ready") return <CampaignStatus title="Tuyển dụng" resource={resource} />;
  const { campaign } = resource.data;
  const canApply = campaign.acceptingApplications && (!user || user.role === "Applicant");
  function renderApply(position) {
    return (
      <Link
        className="button"
        to={applyPath(position.id)}
        aria-label={`Ứng tuyển ${position.title}`}
      >
        Ứng tuyển
      </Link>
    );
  }
  return (
    <CampaignContent campaign={campaign} positionAction={canApply ? renderApply : undefined} />
  );
}

function ApplicationHandoff() {
  const { positionId } = useParams();
  const resource = useResource(getPublicCampaign);
  if (resource.status !== "ready") return <CampaignStatus title="Ứng tuyển" resource={resource} />;
  const { campaign } = resource.data;
  const position = campaign.departments
    .flatMap((department) => department.positions)
    .find(({ id }) => id === positionId);

  return (
    <section className="panel">
      <h1>{position ? position.title : "Không tìm thấy vị trí"}</h1>
      {position && (
        <p>
          {campaign.acceptingApplications
            ? "Biểu mẫu ứng tuyển sẽ được bổ sung ở C5."
            : "Chiến dịch hiện không nhận hồ sơ."}
        </p>
      )}
      <Link className="button button--quiet" to="/campaign">
        Về chiến dịch tuyển dụng
      </Link>
    </section>
  );
}

export const campaignRoutes = [
  { path: "/", Component: PublicCampaignPage },
  { path: "/campaign", Component: PublicCampaignPage },
];

export const applicationHandoff = {
  path: applicationRoutePath,
  Component: ApplicationHandoff,
  roles: ["Applicant"],
};
