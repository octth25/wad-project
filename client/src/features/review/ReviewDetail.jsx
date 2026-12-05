import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { downloadApplicationCv } from "../../api/applications.js";
import { screeningStatuses } from "../../api/screening.js";
import { EmptyState, ErrorState, LoadingState } from "../../shared/Feedback.jsx";
import ReviewDownload from "./ReviewDownload.jsx";
import { reviewPath } from "./ReviewList.jsx";

const noteLimit = 2000;
const sizeFormatter = new Intl.NumberFormat("vi-VN");

export default function ReviewDetail({ id, read, canRetry, onRetry, canEdit, mutation }) {
  const { search } = useLocation();
  const application = read.data?.application;
  const heading = useRef(null);
  const errorSummary = useRef(null);
  const active = useRef(false);
  const [draft, setDraft] = useState(null);
  const [failure, setFailure] = useState(null);
  const [saved, setSaved] = useState(null);
  const note = draft ?? application?.internalNote ?? "";
  const dirty = Boolean(application) && note !== (application.internalNote ?? "");

  useEffect(() => {
    active.current = true;
    heading.current?.focus();
    return () => {
      active.current = false;
    };
  }, []);
  useEffect(() => {
    if (failure) errorSummary.current?.focus();
  }, [failure]);

  async function save(event) {
    event.preventDefault();
    if (!application || !canEdit || mutation.busy) return;
    const decision = event.nativeEvent.submitter?.value;
    if (!decision && !dirty) return;
    setFailure(null);
    setSaved(null);
    if (dirty && note.length > noteLimit) {
      setFailure({
        message: "Kiểm tra ghi chú nội bộ.",
        fields: { internalNote: "Dùng tối đa 2000 ký tự." },
      });
      return;
    }
    const changes = {};
    if (decision) changes.decision = decision;
    if (dirty) changes.internalNote = note;

    try {
      if ((await mutation.update(id, changes)) && active.current) {
        setDraft(null);
        setSaved(
          decision && dirty
            ? "Đã lưu quyết định và ghi chú."
            : decision
              ? "Đã lưu quyết định."
              : "Đã lưu ghi chú.",
        );
      }
    } catch (error) {
      if (active.current) setFailure(error);
    }
  }

  async function preparePdf(signal) {
    const blob = await downloadApplicationCv(id, signal);
    if (!blob.size || blob.type.split(";")[0] !== "application/pdf") {
      throw new Error("Không nhận được tệp CV PDF.");
    }
    return blob;
  }

  const noteError = failure?.fields?.internalNote;
  const decisionError = failure?.fields?.decision;
  const editable = canEdit && !mutation.busy;

  return (
    <section className="panel review-panel" aria-labelledby="review-detail-title">
      <div className="review-actions">
        <h2 id="review-detail-title" ref={heading} tabIndex={-1}>
          Hồ sơ {id}
        </h2>
        <Link className="button button--quiet" to={{ pathname: reviewPath, search }}>
          Đóng hồ sơ
        </Link>
      </div>
      {read.status === "loading" && <LoadingState message="Đang tải chi tiết hồ sơ…" />}
      {read.status === "error" &&
        (read.error.status === 404 ? (
          <EmptyState message="Không tìm thấy hồ sơ ứng tuyển này." />
        ) : (
          <ErrorState message={read.error.message} onRetry={canRetry ? onRetry : undefined} />
        ))}
      {failure && (
        <p role="alert" tabIndex={-1} ref={errorSummary}>
          {failure.message}
          {failure.fields?.body && <> {failure.fields.body}</>}
        </p>
      )}
      {saved && <p role="status">{saved}</p>}
      {application && (
        <>
          <h3>{application.positionTitle}</h3>
          <p>
            {application.student.name} · {screeningStatuses[application.screeningStatus]}
          </p>
          <h3>Lý do ứng tuyển</h3>
          <p className="review-motivation">{application.motivation}</p>
          <h3>CV đính kèm</h3>
          {application.cv ? (
            <>
              <p>
                {application.cv.name} · {application.cv.mediaType} ·{" "}
                {sizeFormatter.format(application.cv.size)} byte
              </p>
              <ReviewDownload
                prepare={preparePdf}
                filename={application.cv.name}
                label="Tải CV PDF"
                saveLabel="Lưu bản PDF"
                onRetry={onRetry}
              />
            </>
          ) : (
            <EmptyState message="Hồ sơ chưa có tệp CV." />
          )}
          <form className="review-note" onSubmit={save} aria-busy={mutation.pendingId === id}>
            <div className="form-field">
              <label htmlFor="review-note">Ghi chú nội bộ</label>
              <textarea
                id="review-note"
                rows={4}
                value={note}
                maxLength={noteLimit}
                readOnly={!editable}
                onChange={(event) => {
                  setDraft(event.target.value);
                  setSaved(null);
                }}
                aria-invalid={noteError ? true : undefined}
                aria-describedby={noteError ? "review-note-error" : undefined}
              />
              {noteError && (
                <p className="field-error" id="review-note-error">
                  {noteError}
                </p>
              )}
            </div>
            <button className="button button--quiet" type="submit" disabled={!editable || !dirty}>
              Lưu ghi chú
            </button>
            <fieldset
              className="review-decisions"
              aria-describedby={decisionError ? "review-decision-error" : undefined}
            >
              <legend>Quyết định sàng lọc</legend>
              {dirty && editable && <p>Quyết định sẽ lưu cùng ghi chú đang chỉnh sửa.</p>}
              {decisionError && (
                <p className="field-error" id="review-decision-error">
                  {decisionError}
                </p>
              )}
              <div className="review-actions">
                <button
                  className="button"
                  type="submit"
                  value="Shortlisted"
                  disabled={!editable || application.screeningStatus === "Shortlisted"}
                >
                  Qua vòng sàng lọc
                </button>
                <button
                  className="button button--quiet"
                  type="submit"
                  value="Rejected"
                  disabled={!editable || application.screeningStatus === "Rejected"}
                >
                  Loại hồ sơ
                </button>
              </div>
            </fieldset>
            {mutation.pendingId === id && <LoadingState message="Đang lưu hồ sơ…" />}
          </form>
        </>
      )}
    </section>
  );
}
