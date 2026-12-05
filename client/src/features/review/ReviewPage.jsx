import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { getApplication } from "../../api/applications.js";
import {
  getScreening,
  getScreeningSchedule,
  readScreeningQuery,
  updateScreening,
} from "../../api/screening.js";
import { ErrorState, LoadingState } from "../../shared/Feedback.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import ReviewDetail from "./ReviewDetail.jsx";
import { ReviewFilters, ReviewList, ReviewStats, reviewPath } from "./ReviewList.jsx";
import { useReviewRequest } from "./useReviewRequest.js";
import "./review.css";

function ScheduleHandoff({ available }) {
  const label = "Chuyển sang lập lịch phỏng vấn";
  if (available) {
    return (
      <div className="review-handoff">
        <Link className="button" to="/executive/schedule">
          {label}
        </Link>
      </div>
    );
  }
  return (
    <div className="review-handoff">
      <button
        className="button button--quiet"
        type="button"
        disabled
        aria-describedby="review-schedule-unavailable"
      >
        {label}
      </button>
      <p id="review-schedule-unavailable">Màn hình lập lịch phỏng vấn chưa được tích hợp.</p>
    </div>
  );
}

function ReviewSession({ scheduleAvailable }) {
  const { id } = useParams();
  const { search } = useLocation();
  const query = useMemo(() => readScreeningQuery(search), [search]);
  const loadList = useCallback((signal) => getScreening(query, signal), [query]);
  const loadDetail = useCallback((signal) => getApplication(signal, id), [id]);
  const [revision, setRevision] = useState(0);
  const list = useReviewRequest(loadList, revision);
  const schedule = useReviewRequest(getScreeningSchedule);
  const detail = useReviewRequest(id ? loadDetail : null, revision);
  const canRetryDetail =
    detail.status === "error" && detail.error.status !== 403 && detail.error.status !== 404;
  const [lockedByServer, setLockedByServer] = useState(false);
  const locked = lockedByServer || schedule.data?.schedule.status === "Confirmed";
  const pendingRequest = useRef(null);
  const [pendingId, setPendingId] = useState(null);
  const listHeading = useRef(null);
  const priorId = useRef(id);

  useEffect(() => () => pendingRequest.current?.abort(), []);
  useEffect(() => {
    if (!id && priorId.current) listHeading.current?.focus();
    priorId.current = id;
  }, [id]);

  function retryFailedReads() {
    if (schedule.status === "error") schedule.retry();
    if (list.status === "error") list.retry();
    if (canRetryDetail) detail.retry();
  }

  async function update(applicationId, changes) {
    if (pendingRequest.current || locked || schedule.status !== "ready") return null;
    const controller = new AbortController();
    pendingRequest.current = controller;
    setPendingId(applicationId);
    try {
      const response = await updateScreening(applicationId, changes, controller.signal);
      if (controller.signal.aborted) return null;
      setRevision((value) => value + 1);
      return response.application;
    } catch (error) {
      if (controller.signal.aborted) return null;
      if (error.code === "SCHEDULE_LOCKED") setLockedByServer(true);
      throw error;
    } finally {
      pendingRequest.current = null;
      if (!controller.signal.aborted) setPendingId(null);
    }
  }

  return (
    <div className="review-page">
      <h1>Duyệt hồ sơ ứng tuyển</h1>
      {list.data && <ReviewStats stats={list.data.stats} />}
      {list.data?.stats.shortlisted > 0 && <ScheduleHandoff available={scheduleAvailable} />}
      {locked && <p role="status">Lịch phỏng vấn đã xác nhận. Hồ sơ chỉ có thể xem.</p>}
      {schedule.status === "loading" && (
        <LoadingState message="Đang kiểm tra trạng thái lịch phỏng vấn…" />
      )}
      {schedule.status === "error" && (
        <ErrorState
          message={"Không kiểm tra được trạng thái lịch: " + schedule.error.message}
          onRetry={retryFailedReads}
        />
      )}
      <ReviewFilters key={search} query={query} errors={list.error?.fields} />
      <div className={id ? "review-layout review-layout--selected" : "review-layout"}>
        <ReviewList
          read={list}
          query={query}
          selectedId={id}
          headingRef={listHeading}
          onRetry={retryFailedReads}
        />
        {id && (
          <ReviewDetail
            id={id}
            key={id}
            read={detail}
            canRetry={canRetryDetail}
            onRetry={retryFailedReads}
            canEdit={schedule.status === "ready" && !locked}
            mutation={{ update, pendingId, busy: pendingId !== null }}
          />
        )}
      </div>
    </div>
  );
}

export function createReviewRoutes({ scheduleAvailable = false } = {}) {
  function ReviewRoute() {
    const { user, token } = useAuth();
    return (
      <ReviewSession key={JSON.stringify([user.id, token])} scheduleAvailable={scheduleAvailable} />
    );
  }
  return [
    {
      path: reviewPath + "/:id?",
      Component: ReviewRoute,
      roles: ["Executive"],
      homePath: reviewPath,
      homeLabel: "Duyệt hồ sơ ứng tuyển",
    },
  ];
}
