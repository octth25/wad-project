import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  downloadApplicationCv,
  getApplication,
  getMyApplications,
  getPublicCampaign,
} from "../../api/applications.js";
import { EmptyState, ErrorState, LoadingState } from "../../shared/Feedback.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import { useApplicantData } from "./useApplicantData.js";

const screeningLabels = {
  Pending: "Chờ sàng lọc",
  Shortlisted: "Qua vòng sàng lọc",
  Rejected: "Không qua vòng sàng lọc",
};
const resultLabels = { Pass: "Trúng tuyển", Fail: "Không trúng tuyển" };

function applicationUrl(id) {
  return "/applications/" + encodeURIComponent(id);
}

function ApplicationProgress({ application }) {
  const { interview, result, screeningStatus } = application;
  return (
    <dl className="applicant-progress">
      <div>
        <dt>Sàng lọc CV</dt>
        <dd>{screeningLabels[screeningStatus]}</dd>
      </div>
      {interview && (
        <div>
          <dt>Lịch phỏng vấn đã xác nhận</dt>
          <dd>
            <time dateTime={interview.date}>{interview.date}</time>, {interview.startsAt} –{" "}
            {interview.endsAt}, {interview.roomName}
          </dd>
        </div>
      )}
      {result && (
        <div>
          <dt>Kết quả tuyển dụng</dt>
          <dd>{resultLabels[result]}</dd>
        </div>
      )}
    </dl>
  );
}

function DownloadCv({ applicationId, filename }) {
  const request = useRef(null);
  const objectUrl = useRef(null);
  const downloadLink = useRef(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const [href, setHref] = useState(null);

  useEffect(
    () => () => {
      request.current?.abort();
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    },
    [],
  );
  useEffect(() => {
    if (href) downloadLink.current?.focus();
  }, [href]);

  async function prepare() {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setError(null);
    try {
      const pdf = await downloadApplicationCv(applicationId, controller.signal);
      if (controller.signal.aborted) return;
      if (pdf.type.split(";")[0] !== "application/pdf" || !pdf.size) {
        throw new Error("Không nhận được tệp CV PDF.");
      }
      objectUrl.current = URL.createObjectURL(pdf);
      setHref(objectUrl.current);
    } catch (error) {
      if (!controller.signal.aborted) setError(error);
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return (
    <div>
      {error && <ErrorState message={error.message} onRetry={prepare} />}
      {pending && <LoadingState message="Đang tải tệp CV…" />}
      {href ? (
        <a className="button button--quiet" href={href} download={filename} ref={downloadLink}>
          Lưu bản PDF
        </a>
      ) : (
        !error && (
          <button
            className="button button--quiet"
            type="button"
            onClick={prepare}
            disabled={pending}
          >
            Tải CV PDF
          </button>
        )
      )}
    </div>
  );
}

function MyApplicationsContent() {
  const state = useApplicantData(getMyApplications);
  const applications = state.data?.applications;

  return (
    <section className="panel applicant-page">
      <h1>Hồ sơ của tôi</h1>
      {state.status === "loading" && <LoadingState />}
      {state.status === "error" && (
        <ErrorState message={state.error.message} onRetry={state.retry} />
      )}
      {applications?.length === 0 && <EmptyState message="Bạn chưa có hồ sơ ứng tuyển." />}
      {applications?.length > 0 && (
        <ul className="applicant-list">
          {applications.map((application) => (
            <li key={application.id}>
              <h2>{application.positionTitle}</h2>
              <p>Mã hồ sơ {application.id}</p>
              <ApplicationProgress application={application} />
              <Link
                className="button button--quiet"
                to={applicationUrl(application.id)}
                aria-label={"Xem hồ sơ " + application.id}
              >
                Xem hồ sơ
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link className="button button--quiet" to="/applicant">
        Xem vị trí ứng tuyển
      </Link>
    </section>
  );
}

export function MyApplicationsPage() {
  const { user, token } = useAuth();
  return <MyApplicationsContent key={JSON.stringify([user.id, token])} />;
}

function ApplicationDetailContent({ id }) {
  const { state: navigation } = useLocation();
  const state = useApplicantData(getApplication, id);
  const application = state.data?.application;

  return (
    <section className="panel applicant-page">
      <h1>Hồ sơ ứng tuyển {id}</h1>
      {state.status === "loading" && <LoadingState />}
      {state.status === "error" &&
        (state.error.code === "APPLICATION_NOT_FOUND" ? (
          <EmptyState message="Không tìm thấy hồ sơ ứng tuyển này." />
        ) : (
          <ErrorState
            message={state.error.message}
            onRetry={state.error.status === 403 ? undefined : state.retry}
          />
        ))}
      {application && (
        <>
          {navigation?.submittedApplicationId === application.id && (
            <p role="status">
              {navigation.existing ? "Đang hiển thị hồ sơ bạn đã nộp." : "Đã nộp hồ sơ ứng tuyển."}
            </p>
          )}
          <h2>{application.positionTitle}</h2>
          <ApplicationProgress application={application} />
          <h2>Thông tin hồ sơ</h2>
          <dl className="applicant-progress">
            <div>
              <dt>Họ và tên</dt>
              <dd>{application.student.name}</dd>
            </div>
            <div>
              <dt>Mã sinh viên</dt>
              <dd>{application.student.studentId}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{application.student.email}</dd>
            </div>
            {application.cv && (
              <div>
                <dt>Tệp CV</dt>
                <dd>{application.cv.name}</dd>
              </div>
            )}
          </dl>
          {application.cv && (
            <DownloadCv applicationId={application.id} filename={application.cv.name} />
          )}
          <h2>Lý do ứng tuyển</h2>
          <p className="applicant-motivation">{application.motivation}</p>
        </>
      )}
      <Link className="button button--quiet" to="/applications">
        Về hồ sơ của tôi
      </Link>
    </section>
  );
}

export function ApplicationDetailPage() {
  const { id } = useParams();
  const { user, token } = useAuth();
  return <ApplicationDetailContent key={JSON.stringify([user.id, token, id])} id={id} />;
}

export function ApplicantPositions() {
  const state = useApplicantData(getPublicCampaign);
  const campaign = state.data?.campaign;
  const positions = campaign?.departments.flatMap(({ positions }) => positions);

  return (
    <section className="applicant-page" aria-labelledby="applicant-positions-title">
      <h2 id="applicant-positions-title">Vị trí tuyển dụng</h2>
      {state.status === "loading" && <LoadingState />}
      {state.status === "error" &&
        (state.error.code === "CAMPAIGN_NOT_PUBLISHED" ? (
          <EmptyState message="Chưa có đợt tuyển được công bố." />
        ) : (
          <ErrorState message={state.error.message} onRetry={state.retry} />
        ))}
      {campaign && <p>{campaign.title}</p>}
      {positions?.length === 0 && <EmptyState message="Chưa có vị trí ứng tuyển." />}
      {positions?.length > 0 && (
        <ul className="applicant-list applicant-positions">
          {positions.map(({ id, title }) => (
            <li key={id}>
              <Link
                className="button button--quiet"
                to={"/positions/" + encodeURIComponent(id) + "/apply"}
              >
                {title}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
