import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getAssignedApplicationCv,
  getInterview,
  getMyInterviews,
  submitAssessment,
} from "../../api/assessments.js";
import { EmptyState, ErrorState, LoadingState } from "../../shared/Feedback.jsx";
import { FormField } from "../../shared/FormField.jsx";
import { useResource } from "../../shared/useResource.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { ASSESSMENT_FEEDBACK_MAX, validateAssessment } from "./assessmentValidation.js";
import "./interviewer.css";

const SCORE_OPTIONS = [
  { value: "1", label: "1 – Chưa đáp ứng" },
  { value: "2", label: "2 – Cần cải thiện" },
  { value: "3", label: "3 – Đạt yêu cầu" },
  { value: "4", label: "4 – Tốt" },
  { value: "5", label: "5 – Xuất sắc" },
];

const sizeFormatter = new Intl.NumberFormat("vi-VN");
const timeFormatter = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  dateStyle: "short",
  timeStyle: "short",
});

function formatTimestamp(isoString) {
  if (!isoString) return "";
  const parsed = new Date(isoString);
  return Number.isNaN(parsed.getTime()) ? isoString : timeFormatter.format(parsed);
}

function AssignedInterviewsSession() {
  const resource = useResource(getMyInterviews);
  const rawInterviews = Array.isArray(resource.data?.interviews) ? resource.data.interviews : [];
  const interviews = [...rawInterviews].sort((a, b) =>
    String(a?.startsAt ?? "").localeCompare(String(b?.startsAt ?? "")),
  );
  const assessedCount = interviews.filter((item) => item?.assessment !== null && item?.assessment !== undefined).length;
  const pendingCount = interviews.length - assessedCount;

  return (
    <section className="panel interviewer-page">
      <div className="interviewer-page__header">
        <div className="interviewer-page__title-row">
          <h1>Lịch phỏng vấn được phân công</h1>
          <Link className="button button--quiet" to="/interviewer">
            Về trang người phỏng vấn
          </Link>
        </div>
        <p className="interviewer-page__lead">
          Danh sách các buổi phỏng vấn đã được xác nhận và phân công cho bạn, sắp xếp theo giờ bắt
          đầu. Bạn chỉ có thể xem hồ sơ, tải CV và gửi đánh giá cho các buổi phỏng vấn được phân
          công cho mình.
        </p>
      </div>

      {resource.status === "loading" && (
        <LoadingState message="Đang tải lịch phỏng vấn được phân công…" />
      )}

      {resource.status === "error" && (
        <ErrorState
          message={resource.error?.message ?? "Không tải được lịch phỏng vấn được phân công."}
          onRetry={resource.retry}
        />
      )}

      {resource.status === "ready" && (
        <>
          <div className="interviewer-page__stats">
            <div className="interviewer-page__stat-card">
              <p className="interviewer-page__stat-label">Tổng ca được phân công</p>
              <p className="interviewer-page__stat-value" id="interviewer-stat-total">
                {interviews.length}
              </p>
            </div>
            <div className="interviewer-page__stat-card">
              <p className="interviewer-page__stat-label">Đã gửi đánh giá</p>
              <p className="interviewer-page__stat-value" id="interviewer-stat-assessed">
                {assessedCount}
              </p>
            </div>
            <div className="interviewer-page__stat-card">
              <p className="interviewer-page__stat-label">Chờ gửi đánh giá</p>
              <p className="interviewer-page__stat-value" id="interviewer-stat-pending">
                {pendingCount}
              </p>
            </div>
          </div>

          {interviews.length === 0 ? (
            <EmptyState message="Chưa có lịch phỏng vấn nào được phân công (0 ca phỏng vấn). Lịch phỏng vấn chỉ hiển thị sau khi Ban điều hành phê duyệt và xác nhận lịch chính thức." />
          ) : (
            <ul className="interviewer-page__list">
              {interviews.map((item) => {
                const hasAssessment = Boolean(item.assessment);
                return (
                  <li key={item.id}>
                    <article className="interviewer-page__card">
                      <h2 className="interviewer-page__card-title">
                        {item.positionTitle} ({item.applicationId})
                      </h2>
                      <span className="interviewer-page__badge">
                        {hasAssessment
                          ? `Đã gửi đánh giá (${item.assessment.score}/5)`
                          : "Chờ gửi đánh giá"}
                      </span>
                      <dl className="interviewer-page__meta">
                        <div>
                          <dt>Ứng viên</dt>
                          <dd>{item.applicantName}</dd>
                        </div>
                        <div>
                          <dt>Ngày phỏng vấn</dt>
                          <dd>{item.date}</dd>
                        </div>
                        <div>
                          <dt>Khung giờ</dt>
                          <dd>
                            {item.startsAt} – {item.endsAt}
                          </dd>
                        </div>
                        <div>
                          <dt>Phòng phỏng vấn</dt>
                          <dd>
                            {item.roomName} ({item.roomId})
                          </dd>
                        </div>
                      </dl>
                      <div className="interviewer-page__actions">
                        <Link
                          className="button"
                          to={`/interviewer/interviews/${encodeURIComponent(item.id)}`}
                        >
                          {hasAssessment ? "Xem chi tiết đánh giá" : "Mở chi tiết & đánh giá"}
                        </Link>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

export function AssignedInterviewsPage() {
  const { user, token } = useAuth();
  return <AssignedInterviewsSession key={JSON.stringify([user?.id, token])} />;
}

function CvSection({ applicationId, cv }) {
  const [cvStatus, setCvStatus] = useState("idle");
  const [cvError, setCvError] = useState(null);
  const [cvUrl, setCvUrl] = useState(null);
  const requestRef = useRef(null);
  const urlRef = useRef(null);

  useEffect(() => {
    return () => {
      requestRef.current?.abort();
      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current);
        urlRef.current = null;
      }
    };
  }, []);

  async function loadCv() {
    if (requestRef.current) return;
    const controller = new AbortController();
    requestRef.current = controller;
    setCvStatus("loading");
    setCvError(null);

    try {
      const blob = await getAssignedApplicationCv(applicationId, controller.signal);
      if (controller.signal.aborted) return;
      if (!blob || !blob.size || blob.type.split(";")[0] !== "application/pdf") {
        throw new Error("Tệp nhận được từ máy chủ không phải định dạng PDF hợp lệ.");
      }
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const nextUrl = URL.createObjectURL(blob);
      urlRef.current = nextUrl;
      setCvUrl(nextUrl);
      setCvStatus("ready");
    } catch (error) {
      if (!controller.signal.aborted && error?.name !== "AbortError") {
        setCvError(error?.message || "Không tải được tệp CV PDF.");
        setCvStatus("error");
      }
    } finally {
      requestRef.current = null;
    }
  }

  return (
    <div className="interviewer-page__section">
      <h2 className="interviewer-page__section-title">CV ứng viên</h2>
      {!cv ? (
        <EmptyState message="Hồ sơ không có thông tin tệp CV." />
      ) : (
        <>
          <p className="interviewer-page__lead">
            Tệp đính kèm: <strong>{cv.name}</strong> ({cv.mediaType} ·{" "}
            {sizeFormatter.format(cv.size)} byte)
          </p>
          {cvStatus === "loading" && <LoadingState message="Đang tải tệp CV PDF…" />}
          {cvStatus === "error" && (
            <ErrorState message={cvError} onRetry={loadCv} />
          )}
          <div className="interviewer-page__actions">
            {cvStatus !== "ready" ? (
              <button
                type="button"
                className="button button--quiet"
                disabled={cvStatus === "loading"}
                onClick={loadCv}
              >
                {cvStatus === "loading" ? "Đang tải CV…" : "Tải CV PDF"}
              </button>
            ) : (
              <>
                <a className="button button--quiet" href={cvUrl} download={cv.name}>
                  Lưu tệp CV PDF ({cv.name})
                </a>
                <a
                  className="button button--quiet"
                  href={cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Mở CV trong thẻ mới
                </a>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function InterviewDetailSession({ interviewId }) {
  const loadInterview = useCallback((signal) => getInterview(interviewId, signal), [interviewId]);
  const resource = useResource(loadInterview);

  const [updatedInterview, setUpdatedInterview] = useState(null);
  const [score, setScore] = useState("");
  const [feedback, setFeedback] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitNotice, setSubmitNotice] = useState(null);
  const [pending, setPending] = useState(false);
  const submitRef = useRef(null);

  useEffect(() => () => submitRef.current?.abort(), []);

  const interview = updatedInterview ?? resource.data?.interview ?? null;
  const assessment = interview?.assessment ?? null;

  async function handleSubmit(event) {
    event.preventDefault();
    if (!interview || assessment || pending || submitRef.current) return;

    setSubmitError(null);
    setSubmitNotice(null);

    const validationErrors = validateAssessment({ score, feedback });
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setSubmitError("Vui lòng kiểm tra lại điểm đánh giá và nội dung nhận xét.");
      return;
    }

    setFieldErrors({});
    const controller = new AbortController();
    submitRef.current = controller;
    setPending(true);

    try {
      const response = await submitAssessment(
        interview.applicationId,
        { score: Number(score), feedback: feedback.trim() },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      if (response?.interview) {
        setUpdatedInterview(response.interview);
      }
      setFieldErrors({});
      setSubmitError(null);
      setSubmitNotice("Đã gửi đánh giá phỏng vấn thành công.");
    } catch (error) {
      if (controller.signal.aborted || error?.name === "AbortError") return;
      if (error?.status === 400 && error?.fields && Object.keys(error.fields).length > 0) {
        setFieldErrors(error.fields);
        setSubmitError(error.message || "Vui lòng kiểm tra lại các trường đánh giá.");
      } else if (error?.status === 409 && error?.code === "ASSESSMENT_EXISTS") {
        setSubmitError(
          error.message || "Buổi phỏng vấn này đã được gửi đánh giá trước đó. Đang tải lại kết quả đã lưu.",
        );
        resource.retry();
      } else if (error?.status === 409 && error?.code === "INTERVIEW_NOT_FINISHED") {
        setSubmitError(
          error.message || "Chưa thể gửi đánh giá trước khi buổi phỏng vấn kết thúc.",
        );
      } else {
        setSubmitError(error?.message || "Không gửi được đánh giá phỏng vấn. Hãy thử lại.");
      }
    } finally {
      submitRef.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return (
    <section className="panel interviewer-page">
      <div className="interviewer-page__header">
        <div className="interviewer-page__title-row">
          <h1>Chi tiết buổi phỏng vấn {interviewId}</h1>
          <Link className="button button--quiet" to="/interviewer/interviews">
            Quay lại danh sách phỏng vấn
          </Link>
        </div>
      </div>

      {resource.status === "loading" && !updatedInterview && (
        <LoadingState message="Đang tải thông tin buổi phỏng vấn…" />
      )}

      {resource.status === "error" && !updatedInterview && (
        resource.error?.status === 403 ? (
          <div className="interviewer-page__banner interviewer-page__banner--danger">
            <p role="alert">
              <strong>Không có quyền truy cập (403):</strong>{" "}
              {resource.error.message || "Buổi phỏng vấn này được phân công cho người phỏng vấn khác."}
            </p>
          </div>
        ) : resource.error?.status === 404 ? (
          <div className="interviewer-page__banner">
            <p role="status">
              <strong>Không tìm thấy buổi phỏng vấn (404):</strong>{" "}
              {resource.error.message ||
                "Không tìm thấy buổi phỏng vấn đã xác nhận cho mã hồ sơ này."}
            </p>
          </div>
        ) : (
          <ErrorState
            message={resource.error?.message ?? "Không tải được chi tiết buổi phỏng vấn."}
            onRetry={resource.retry}
          />
        )
      )}

      {interview && (
        <>
          <div className="interviewer-page__card">
            <h2 className="interviewer-page__card-title">
              {interview.positionTitle} ({interview.positionId})
            </h2>
            <dl className="interviewer-page__meta">
              <div>
                <dt>Mã hồ sơ</dt>
                <dd>{interview.applicationId}</dd>
              </div>
              <div>
                <dt>Ứng viên</dt>
                <dd>{interview.applicantName}</dd>
              </div>
              <div>
                <dt>Ngày phỏng vấn</dt>
                <dd>{interview.date}</dd>
              </div>
              <div>
                <dt>Khung giờ</dt>
                <dd>
                  {interview.startsAt} – {interview.endsAt}
                </dd>
              </div>
              <div>
                <dt>Phòng phỏng vấn</dt>
                <dd>
                  {interview.roomName} ({interview.roomId})
                </dd>
              </div>
              <div>
                <dt>Trạng thái đánh giá</dt>
                <dd>{assessment ? `Đã gửi (${assessment.score}/5)` : "Chưa gửi đánh giá"}</dd>
              </div>
            </dl>
          </div>

          <CvSection applicationId={interview.applicationId} cv={interview.cv} />

          <div className="interviewer-page__section">
            <h2 className="interviewer-page__section-title">Đánh giá sau phỏng vấn</h2>

            {submitNotice && (
              <div className="interviewer-page__banner" role="status">
                <p>{submitNotice}</p>
              </div>
            )}

            {submitError && (
              <div className="interviewer-page__banner interviewer-page__banner--danger">
                <p role="alert">{submitError}</p>
              </div>
            )}

            {assessment ? (
              <div className="interviewer-page__card" id="recorded-assessment">
                <h3 className="interviewer-page__card-title">Kết quả đánh giá đã ghi nhận</h3>
                <dl className="interviewer-page__meta">
                  <div>
                    <dt>Điểm đánh giá</dt>
                    <dd>
                      <strong>{assessment.score} / 5</strong>
                    </dd>
                  </div>
                  <div>
                    <dt>Thời điểm gửi</dt>
                    <dd>
                      <time dateTime={assessment.submittedAt}>
                        {formatTimestamp(assessment.submittedAt)}
                      </time>
                    </dd>
                  </div>
                </dl>
                <div>
                  <p className="interviewer-page__stat-label">Nhận xét chi tiết</p>
                  <p className="interviewer-page__feedback-text">{assessment.feedback}</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate aria-busy={pending}>
                <FormField
                  as="select"
                  label="Điểm đánh giá (1–5)"
                  id="assessment-score"
                  name="score"
                  value={score}
                  onChange={(event) => {
                    setScore(event.target.value);
                    setSubmitNotice(null);
                  }}
                  required
                  disabled={pending}
                  error={fieldErrors.score}
                >
                  <option value="">Chọn điểm</option>
                  {SCORE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </FormField>

                <FormField
                  as="textarea"
                  label="Nhận xét phỏng vấn (1–2000 ký tự)"
                  id="assessment-feedback"
                  name="feedback"
                  rows={5}
                  value={feedback}
                  onChange={(event) => {
                    setFeedback(event.target.value);
                    setSubmitNotice(null);
                  }}
                  required
                  disabled={pending}
                  error={fieldErrors.feedback}
                />
                <p className="interviewer-page__counter">
                  Độ dài hiện tại: {feedback.trim().length} / {ASSESSMENT_FEEDBACK_MAX} ký tự
                </p>

                <div className="interviewer-page__actions">
                  <button className="button" type="submit" disabled={pending}>
                    {pending ? "Đang gửi đánh giá…" : "Gửi đánh giá phỏng vấn"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export function InterviewDetailPage() {
  const { id } = useParams();
  const { user, token } = useAuth();
  return <InterviewDetailSession key={JSON.stringify([user?.id, token, id])} interviewId={id} />;
}

export const interviewerRoutes = [
  {
    path: "/interviewer/interviews",
    Component: AssignedInterviewsPage,
    roles: ["Interviewer"],
    homeLabel: "Lịch phỏng vấn được phân công",
  },
  {
    path: "/interviewer/interviews/:id",
    Component: InterviewDetailPage,
    roles: ["Interviewer"],
  },
];
