import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getNotifications, getResults, publishResult, recordResult } from "../../api/results.js";
import { EmptyState, ErrorState, LoadingState } from "../../shared/Feedback.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import { useReviewRequest } from "../review/useReviewRequest.js";
import { decisionLabels, resultActions } from "./resultDecision.js";

const timeFormat = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  dateStyle: "short",
  timeStyle: "short",
});
const lockedCodes = new Set([
  "RESULT_PUBLISHED",
  "APPLICATION_NOT_FOUND",
  "APPLICATION_NOT_SHORTLISTED",
  "SCHEDULE_NOT_CONFIRMED",
  "ASSESSMENT_REQUIRED",
]);

function ResultTime({ value }) {
  return <time dateTime={value}>{timeFormat.format(new Date(value))}</time>;
}

function ResultCollection({ title, load, property, emptyMessage, render }) {
  const { user, token } = useAuth();
  return (
    <CollectionContent
      key={JSON.stringify([user.id, token])}
      title={title}
      load={load}
      property={property}
      emptyMessage={emptyMessage}
      render={render}
    />
  );
}

function CollectionContent({ title, load, property, emptyMessage, render }) {
  const resource = useReviewRequest(load);
  const rows = resource.data?.[property];
  return (
    <section className="results-page">
      <h1>{title}</h1>
      {resource.status === "loading" && <LoadingState />}
      {resource.status === "error" && (
        <ErrorState message={resource.error.message} onRetry={resource.retry} />
      )}
      {rows && (rows.length > 0 ? render(rows) : <EmptyState message={emptyMessage} />)}
    </section>
  );
}

function ResultCard({ initial }) {
  const fieldId = useId();
  const request = useRef(null);
  const errorMessage = useRef(null);
  const [result, setResult] = useState(initial);
  const [choice, setChoice] = useState(initial.decision ?? "");
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState(null);
  const [locked, setLocked] = useState(false);
  const [message, setMessage] = useState("");
  const { applicationId, applicantName, positionTitle, assessment, decision, publishedAt } = result;
  const actions = resultActions(result, choice, pending || locked);
  const fieldError = failure?.fields?.decision;

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (failure) errorMessage.current?.focus();
  }, [failure]);

  async function mutate(publish) {
    if (request.current || !(publish ? actions.canPublish : actions.canSave)) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setFailure(null);
    setMessage("");
    try {
      const response = publish
        ? await publishResult(applicationId, controller.signal)
        : await recordResult(applicationId, choice, controller.signal);
      if (controller.signal.aborted) return;
      const updated = response.result;
      if (updated.applicationId !== applicationId) {
        throw new Error("Kết quả trả về không khớp với hồ sơ đang mở.");
      }
      setResult(updated);
      setChoice(updated.decision ?? "");
      setMessage(publish ? "Đã công bố kết quả." : "Đã lưu quyết định.");
    } catch (error) {
      if (!controller.signal.aborted) {
        setFailure(error);
        if (lockedCodes.has(error.code)) setLocked(true);
      }
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return (
    <article className="panel results-card" aria-labelledby={fieldId + "-heading"}>
      <h2 id={fieldId + "-heading"}>{positionTitle}</h2>
      <p>
        {applicationId} · {applicantName}
      </p>
      <h3>Đánh giá phỏng vấn</h3>
      {assessment ? (
        <>
          <p>
            Điểm {assessment.score} / 5 · <ResultTime value={assessment.submittedAt} />
          </p>
          <p className="results-feedback">{assessment.feedback}</p>
        </>
      ) : (
        <p>Đang chờ đánh giá phỏng vấn.</p>
      )}
      <h3>Kết quả tuyển dụng</h3>
      {publishedAt ? (
        <p>
          Đã công bố <strong>{decisionLabels[decision]}</strong> ·{" "}
          <ResultTime value={publishedAt} />
        </p>
      ) : (
        <p>
          {decision ? (
            <>
              Bản nháp đã lưu <strong>{decisionLabels[decision]}</strong>
            </>
          ) : (
            "Chưa lưu quyết định."
          )}
        </p>
      )}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void mutate(false);
        }}
        aria-busy={pending}
      >
        {failure && (
          <p role="alert" tabIndex={-1} ref={errorMessage}>
            {failure.message}
          </p>
        )}
        {locked && <p>Tải lại trang để xem trạng thái hiện tại của hồ sơ.</p>}
        <div className="form-field">
          <label htmlFor={fieldId}>Quyết định cho hồ sơ {applicationId}</label>
          <select
            id={fieldId}
            value={choice}
            disabled={!actions.editable}
            onChange={(event) => {
              setChoice(event.target.value);
              setFailure(null);
              setMessage("");
            }}
            aria-invalid={fieldError ? true : undefined}
            aria-describedby={fieldError ? fieldId + "-error" : undefined}
          >
            <option value="" disabled>
              Chọn kết quả
            </option>
            {Object.entries(decisionLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {fieldError && (
            <p className="field-error" id={fieldId + "-error"}>
              {fieldError}
            </p>
          )}
        </div>
        {actions.dirty && <p>Thay đổi chưa lưu. Lưu quyết định trước khi công bố.</p>}
        <div className="results-actions">
          <button className="button button--quiet" type="submit" disabled={!actions.canSave}>
            Lưu quyết định
          </button>
          <button
            className="button"
            type="button"
            disabled={!actions.canPublish}
            onClick={() => void mutate(true)}
          >
            Công bố kết quả
          </button>
        </div>
        {pending && <LoadingState message="Đang xử lý kết quả…" />}
        {message && <p role="status">{message}</p>}
      </form>
    </article>
  );
}

export function ResultsPage() {
  return (
    <ResultCollection
      title="Kết quả tuyển dụng"
      load={getResults}
      property="results"
      emptyMessage="Chưa có hồ sơ trong lịch phỏng vấn đã xác nhận."
      render={(rows) => (
        <ul className="results-grid">
          {rows.map((result) => (
            <li key={result.applicationId}>
              <ResultCard initial={result} />
            </li>
          ))}
        </ul>
      )}
    />
  );
}

export function NotificationsPage() {
  const emptyMessage = "Bạn chưa có thông báo kết quả.";
  return (
    <ResultCollection
      title="Thông báo kết quả"
      load={getNotifications}
      property="notifications"
      emptyMessage={emptyMessage}
      render={(rows) => {
        const published = rows.filter(
          ({ publishedAt, result }) => publishedAt && Object.hasOwn(decisionLabels, result),
        );
        if (published.length === 0) return <EmptyState message={emptyMessage} />;
        return (
          <ul className="results-grid">
            {published.map(({ id, applicationId, positionTitle, result, publishedAt }) => (
              <li key={id}>
                <article className="panel results-card">
                  <h2>{positionTitle}</h2>
                  <p>
                    <strong>{decisionLabels[result]}</strong> · <ResultTime value={publishedAt} />
                  </p>
                  <Link
                    className="button button--quiet"
                    to={"/applications/" + encodeURIComponent(applicationId)}
                  >
                    Xem hồ sơ {applicationId}
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        );
      }}
    />
  );
}
