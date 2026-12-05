import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  confirmSchedule,
  exportScheduleCsv,
  generateSchedule,
  getSchedule,
  saveSchedule,
  updateScheduleAssignment,
} from "../../api/schedules.js";
import { EmptyState, ErrorState, LoadingState } from "../../shared/Feedback.jsx";
import { FormField } from "../../shared/FormField.jsx";
import "./interviewSchedule.css";

const ALLOWED_DURATIONS = [15, 20, 30];

function isCalendarDate(value) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value < "0001-01-01" ||
    value >= "9999-12-31"
  ) {
    return false;
  }
  const time = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}

function isClockTime(value) {
  return typeof value === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function toMinutes(value) {
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
}

function formatMinutes(mins) {
  const clamped = ((mins % 1440) + 1440) % 1440;
  return `${String(Math.floor(clamped / 60)).padStart(2, "0")}:${String(clamped % 60).padStart(2, "0")}`;
}

export function validateScheduleParams(paramsForm) {
  const fields = {};
  const durationNum = Number(paramsForm.duration);

  if (!isCalendarDate(paramsForm.date)) {
    fields.date = "Vui lòng chọn ngày phỏng vấn hợp lệ (YYYY-MM-DD).";
  }
  if (
    !paramsForm.duration ||
    !Number.isInteger(durationNum) ||
    !ALLOWED_DURATIONS.includes(durationNum)
  ) {
    fields.duration = "Vui lòng chọn thời lượng 15, 20 hoặc 30 phút.";
  }
  if (!isClockTime(paramsForm.startsAt)) {
    fields.startsAt = "Vui lòng nhập giờ bắt đầu hợp lệ (HH:mm).";
  }
  if (!isClockTime(paramsForm.endsAt)) {
    fields.endsAt = "Vui lòng nhập giờ kết thúc hợp lệ (HH:mm).";
  } else if (
    isClockTime(paramsForm.startsAt) &&
    toMinutes(paramsForm.endsAt) - toMinutes(paramsForm.startsAt) <
      (fields.duration ? 1 : durationNum)
  ) {
    fields.endsAt = "Khung giờ phải đủ cho ít nhất một ca phỏng vấn.";
  }

  return fields;
}

export function validateAssignmentForm(assignForm) {
  const fields = {};
  if (typeof assignForm.interviewerId !== "string" || !assignForm.interviewerId.trim()) {
    fields.interviewerId = "Vui lòng nhập mã người phỏng vấn.";
  }
  if (typeof assignForm.roomId !== "string" || !assignForm.roomId.trim()) {
    fields.roomId = "Vui lòng nhập mã phòng phỏng vấn.";
  }
  if (!isClockTime(assignForm.startsAt)) {
    fields.startsAt = "Vui lòng nhập giờ bắt đầu hợp lệ (HH:mm).";
  }
  return fields;
}

export default function InterviewSchedulePage() {
  const [loadStatus, setLoadStatus] = useState("loading");
  const [loadError, setLoadError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const requestSeqRef = useRef(0);

  const [schedule, setSchedule] = useState(null);
  const [paramsForm, setParamsForm] = useState({
    date: "",
    startsAt: "",
    endsAt: "",
    duration: "20",
  });
  const [paramErrors, setParamErrors] = useState({});

  const [knownInterviewers, setKnownInterviewers] = useState([]);
  const [knownRooms, setKnownRooms] = useState([]);

  const [searchInput, setSearchInput] = useState("");
  const [statusInput, setStatusInput] = useState("ALL");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedStatus, setAppliedStatus] = useState("ALL");

  const [editingAppId, setEditingAppId] = useState(null);
  const [assignForm, setAssignForm] = useState({
    interviewerId: "",
    roomId: "",
    startsAt: "",
  });
  const [assignErrors, setAssignErrors] = useState({});

  const [pendingAction, setPendingAction] = useState(null);
  const [actionMessage, setActionMessage] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [confirmBlockers, setConfirmBlockers] = useState([]);

  function syncFromSchedule(nextSchedule, syncParams = true) {
    if (!nextSchedule) return;
    setSchedule(nextSchedule);

    if (syncParams) {
      setParamsForm({
        date: nextSchedule.date ?? "",
        startsAt: nextSchedule.startsAt ?? "",
        endsAt: nextSchedule.endsAt ?? "",
        duration:
          nextSchedule.duration !== undefined && nextSchedule.duration !== null
            ? String(nextSchedule.duration)
            : "",
      });
    }

    const nextRows = Array.isArray(nextSchedule.rows) ? nextSchedule.rows : [];
    if (nextRows.length === 0 && (nextSchedule.counts?.total ?? 0) === 0) {
      setKnownInterviewers([]);
      setKnownRooms([]);
      return;
    }

    setKnownInterviewers((prev) => {
      const map = new Map(prev.map((item) => [item.id, item]));
      for (const row of nextRows) {
        if (row.interviewerId) {
          map.set(row.interviewerId, {
            id: row.interviewerId,
            name: row.interviewerName || row.interviewerId,
          });
        }
      }
      return [...map.values()];
    });

    setKnownRooms((prev) => {
      const map = new Map(prev.map((item) => [item.id, item]));
      for (const row of nextRows) {
        if (row.roomId) {
          map.set(row.roomId, {
            id: row.roomId,
            name: row.roomName || row.roomId,
          });
        }
      }
      return [...map.values()];
    });
  }

  useEffect(() => {
    const controller = new AbortController();
    const seq = ++requestSeqRef.current;
    setLoadStatus("loading");
    setLoadError(null);

    getSchedule(controller.signal)
      .then((data) => {
        if (controller.signal.aborted || seq !== requestSeqRef.current) return;
        syncFromSchedule(data?.schedule, true);
        setParamErrors({});
        setActionError(null);
        setConfirmBlockers([]);
        setLoadStatus("ready");
      })
      .catch((error) => {
        if (
          controller.signal.aborted ||
          error?.name === "AbortError" ||
          seq !== requestSeqRef.current
        ) {
          return;
        }
        setLoadError(error);
        setLoadStatus("error");
      });

    return () => controller.abort();
  }, [attempt]);

  function retryLoad() {
    setAttempt((value) => value + 1);
  }

  const rows = Array.isArray(schedule?.rows) ? schedule.rows : [];
  const counts = schedule?.counts ?? {
    proposed: rows.filter((row) => row.status === "Proposed").length,
    conflict: rows.filter((row) => row.status === "Conflict").length,
    unassigned: rows.filter((row) => row.status === "Unassigned").length,
    total: rows.length,
  };
  const status = schedule?.status ?? "NotGenerated";
  const isConfirmed = status === "Confirmed";
  const isSaved = Boolean(schedule?.saved);
  const conflictRows = rows.filter((row) => row.status === "Conflict");
  const unassignedRows = rows.filter((row) => row.status === "Unassigned");
  const unresolvedRows = rows.filter((row) => row.status !== "Proposed");

  const filteredRows = rows.filter((row) => {
    if (appliedStatus !== "ALL" && row.status !== appliedStatus) {
      return false;
    }
    if (!appliedSearch) {
      return true;
    }
    const query = appliedSearch.toLowerCase();
    const fieldsToMatch = [
      row.applicationId,
      row.applicantName,
      row.positionTitle,
      row.positionId,
      row.interviewerName,
      row.interviewerId,
      row.roomName,
      row.roomId,
      row.startsAt,
      row.endsAt,
      row.status,
      row.reason,
    ];
    return fieldsToMatch.some(
      (val) => typeof val === "string" && val.toLowerCase().includes(query),
    );
  });

  const editingRow = editingAppId
    ? (rows.find((row) => row.applicationId === editingAppId) ?? null)
    : null;

  function updateParamField(name, value) {
    setParamsForm((current) => ({ ...current, [name]: value }));
    setActionMessage(null);
  }

  async function handleGenerateSubmit(event) {
    event.preventDefault();
    if (pendingAction || isConfirmed) return;

    setActionMessage(null);
    setActionError(null);
    setConfirmBlockers([]);

    const errors = validateScheduleParams(paramsForm);
    if (Object.keys(errors).length > 0) {
      setParamErrors(errors);
      setActionError("Vui lòng kiểm tra lại thông số tạo lịch phỏng vấn.");
      return;
    }

    setParamErrors({});
    setPendingAction("generate");

    try {
      const payload = {
        date: paramsForm.date.trim(),
        startsAt: paramsForm.startsAt.trim(),
        endsAt: paramsForm.endsAt.trim(),
        duration: Number(paramsForm.duration),
      };
      const response = await generateSchedule(payload);
      syncFromSchedule(response?.schedule, true);
      setParamErrors({});
      setActionError(null);
      setActionMessage("Đã tạo bản nháp lịch phỏng vấn thành công.");
    } catch (error) {
      if (error?.status === 409 && error?.code === "SCHEDULE_LOCKED") {
        setSchedule((current) =>
          current ? { ...current, status: "Confirmed", saved: true } : current,
        );
        setActionError(error.message || "Lịch phỏng vấn đã được xác nhận và khóa chỉnh sửa.");
      } else if (error?.status === 400 && error?.fields && Object.keys(error.fields).length > 0) {
        setParamErrors(error.fields);
        setActionError(error.message || "Thông số tạo lịch không khớp với thiết lập phỏng vấn.");
      } else {
        setActionError(error?.message || "Không tạo được lịch phỏng vấn nháp.");
      }
    } finally {
      setPendingAction(null);
    }
  }

  function handleFilterSubmit(event) {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    setAppliedStatus(statusInput);
  }

  function handleResetFilter() {
    setSearchInput("");
    setStatusInput("ALL");
    setAppliedSearch("");
    setAppliedStatus("ALL");
  }

  function openAssignEditor(row) {
    if (isConfirmed || pendingAction) return;
    setEditingAppId(row.applicationId);
    setAssignForm({
      interviewerId: row.interviewerId ?? "",
      roomId: row.roomId ?? "",
      startsAt: row.startsAt ?? schedule?.startsAt ?? "09:00",
    });
    setAssignErrors({});
    setActionMessage(null);
    setActionError(null);
  }

  function closeAssignEditor() {
    setEditingAppId(null);
    setAssignErrors({});
  }

  function updateAssignField(name, value) {
    setAssignForm((current) => ({ ...current, [name]: value }));
    setActionMessage(null);
  }

  async function handleAssignSubmit(event) {
    event.preventDefault();
    if (!editingAppId || pendingAction || isConfirmed) return;

    setActionMessage(null);
    setActionError(null);
    setConfirmBlockers([]);

    const errors = validateAssignmentForm(assignForm);
    if (Object.keys(errors).length > 0) {
      setAssignErrors(errors);
      setActionError("Vui lòng kiểm tra lại thông tin phân công ca phỏng vấn.");
      return;
    }

    setAssignErrors({});
    setPendingAction(`assign-${editingAppId}`);

    try {
      const payload = {
        interviewerId: assignForm.interviewerId.trim(),
        roomId: assignForm.roomId.trim(),
        startsAt: assignForm.startsAt.trim(),
      };
      const response = await updateScheduleAssignment(editingAppId, payload);
      syncFromSchedule(response?.schedule, false);
      setAssignErrors({});
      setActionError(null);
      const updatedRow = response?.schedule?.rows?.find((r) => r.applicationId === editingAppId);
      if (updatedRow?.status === "Conflict") {
        setActionMessage(
          `Đã cập nhật hồ sơ ${editingAppId}, nhưng phát hiện trùng lịch (${updatedRow.reason}). Vui lòng kiểm tra cảnh báo xung đột.`,
        );
      } else {
        setActionMessage(`Đã cập nhật ca phỏng vấn cho hồ sơ ${editingAppId}.`);
      }
      setEditingAppId(null);
    } catch (error) {
      if (error?.status === 409 && error?.code === "SCHEDULE_LOCKED") {
        setSchedule((current) =>
          current ? { ...current, status: "Confirmed", saved: true } : current,
        );
        setEditingAppId(null);
        setActionError(error.message || "Lịch phỏng vấn đã được xác nhận và khóa chỉnh sửa.");
      } else if (error?.status === 400 && error?.fields && Object.keys(error.fields).length > 0) {
        setAssignErrors(error.fields);
        setActionError(
          error.message || "Phân công ca không hợp lệ với điều kiện vị trí, phòng hoặc khung giờ.",
        );
      } else {
        setActionError(error?.message || "Không cập nhật được phân công ca phỏng vấn.");
      }
    } finally {
      setPendingAction(null);
    }
  }

  async function handleClearAssignment() {
    if (!editingAppId || pendingAction || isConfirmed) return;

    setActionMessage(null);
    setActionError(null);
    setConfirmBlockers([]);
    setAssignErrors({});
    setPendingAction(`clear-${editingAppId}`);

    try {
      const response = await updateScheduleAssignment(editingAppId, { assignment: null });
      syncFromSchedule(response?.schedule, false);
      setActionError(null);
      setActionMessage(`Đã bỏ phân công ca của hồ sơ ${editingAppId} (chuyển về Unassigned).`);
      setEditingAppId(null);
    } catch (error) {
      if (error?.status === 409 && error?.code === "SCHEDULE_LOCKED") {
        setSchedule((current) =>
          current ? { ...current, status: "Confirmed", saved: true } : current,
        );
        setEditingAppId(null);
      }
      setActionError(error?.message || "Không thể bỏ phân công ca phỏng vấn.");
    } finally {
      setPendingAction(null);
    }
  }

  async function handleSaveDraft() {
    if (pendingAction || isConfirmed || status === "NotGenerated") return;

    setActionMessage(null);
    setActionError(null);
    setConfirmBlockers([]);
    setPendingAction("save");

    try {
      const response = await saveSchedule();
      syncFromSchedule(response?.schedule, false);
      setActionMessage("Đã lưu bản nháp lịch phỏng vấn (Save Changes).");
    } catch (error) {
      if (error?.status === 409 && error?.code === "SCHEDULE_LOCKED") {
        setSchedule((current) =>
          current ? { ...current, status: "Confirmed", saved: true } : current,
        );
      }
      setActionError(error?.message || "Không lưu được bản nháp lịch phỏng vấn.");
    } finally {
      setPendingAction(null);
    }
  }

  async function handleExportCsv() {
    if (pendingAction) return;

    setActionMessage(null);
    setActionError(null);
    setPendingAction("export");

    try {
      const csvText = await exportScheduleCsv();
      const lines = typeof csvText === "string" ? csvText.trimEnd().split(/\r?\n/) : [];
      if (typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
        const blob = new Blob([csvText], { type: "text/csv;charset=utf-8" });
        const objectUrl = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = objectUrl;
        anchor.download = "clubflow-schedule.csv";
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(objectUrl);
      }
      setActionMessage(
        `Đã xuất bảng lịch phỏng vấn clubflow-schedule.csv (${Math.max(0, lines.length - 1)} dòng dữ liệu).`,
      );
    } catch (error) {
      setActionError(error?.message || "Không xuất được tệp CSV lịch phỏng vấn.");
    } finally {
      setPendingAction(null);
    }
  }

  async function handleConfirmSchedule() {
    if (pendingAction || isConfirmed) return;

    setActionMessage(null);
    setActionError(null);
    setConfirmBlockers([]);
    setPendingAction("confirm");

    try {
      const response = await confirmSchedule();
      syncFromSchedule(response?.schedule, false);
      setEditingAppId(null);
      setConfirmBlockers([]);
      setActionMessage("Đã phê duyệt và xác nhận lịch phỏng vấn chính thức (Confirmed).");
    } catch (error) {
      if (error?.status === 409 && error?.code === "SCHEDULE_LOCKED") {
        setSchedule((current) =>
          current ? { ...current, status: "Confirmed", saved: true } : current,
        );
        setEditingAppId(null);
        setActionError(error.message || "Lịch phỏng vấn đã được xác nhận trước đó.");
      } else {
        const apiIds = Array.isArray(error?.applicationIds) ? error.applicationIds : [];
        const derivedBlockingRows =
          apiIds.length > 0
            ? apiIds.map((id) => {
                const match = rows.find((r) => r.applicationId === id);
                if (match) return match;
                return {
                  applicationId: id,
                  applicantName: "",
                  positionTitle: "",
                  status: "Pending",
                  reason: "Hồ sơ chưa hoàn tất duyệt CV hoặc chưa được xếp lịch hợp lệ.",
                  needsReviewLink: true,
                };
              })
            : unresolvedRows;
        setConfirmBlockers(derivedBlockingRows);
        setActionError(error?.message || "Chưa đủ điều kiện để xác nhận lịch phỏng vấn.");
      }
    } finally {
      setPendingAction(null);
    }
  }

  const derivedEndPreview =
    isClockTime(assignForm.startsAt) && Number.isInteger(Number(schedule?.duration))
      ? formatMinutes(toMinutes(assignForm.startsAt) + Number(schedule.duration))
      : null;

  return (
    <section className="panel schedule-page">
      <div className="schedule-page__header">
        <div className="schedule-page__title-row">
          <div>
            <h1>Lịch phỏng vấn (Interview Scheduling)</h1>
            {schedule && (
              <p className="schedule-page__meta">
                Trạng thái lịch:{" "}
                <strong>
                  {status === "Confirmed"
                    ? "Confirmed (Đã xác nhận chính thức)"
                    : status === "Draft"
                      ? `Draft (${isSaved ? "Bản nháp đã lưu" : "Bản nháp chưa lưu"})`
                      : "NotGenerated (Chưa tạo bản nháp)"}
                </strong>{" "}
                · Ngày phỏng vấn: <strong>{schedule.date || "—"}</strong> · Khung giờ:{" "}
                <strong>
                  {schedule.startsAt || "—"} – {schedule.endsAt || "—"}
                </strong>{" "}
                ({schedule.duration ?? "—"} phút/ca)
              </p>
            )}
          </div>
          <div className="schedule-page__header-actions">
            <Link className="button button--quiet" to="/executive/interview-setup">
              Thiết lập phỏng vấn
            </Link>
            <Link className="button button--quiet" to="/executive">
              Về trang điều hành
            </Link>
          </div>
        </div>
        <p className="schedule-page__lead">
          Tạo lịch phỏng vấn nháp cho các hồ sơ đã qua vòng lọc CV (Shortlisted), kiểm tra xung đột
          giữa ứng viên, người phỏng vấn và phòng, điều chỉnh từng ca, lưu bản nháp, xuất CSV và phê
          duyệt xác nhận lịch phỏng vấn.
        </p>
      </div>

      {loadStatus === "loading" && <LoadingState message="Đang tải dữ liệu lịch phỏng vấn…" />}

      {loadStatus === "error" && (
        <ErrorState
          message={loadError?.message ?? "Không tải được dữ liệu lịch phỏng vấn."}
          onRetry={retryLoad}
        />
      )}

      {loadStatus === "ready" && schedule && (
        <>
          {isConfirmed && (
            <div className="schedule-page__banner" role="status">
              <p>
                <strong>Lịch phỏng vấn đã xác nhận (Confirmed — Chế độ chỉ xem):</strong> Cấu hình
                chiến dịch, kết quả lọc CV và lịch phỏng vấn đã được khóa. Mọi thao tác tạo lại
                lịch, chỉnh sửa ca và lưu nháp đều bị vô hiệu hóa. Bạn vẫn có thể xem bảng lịch đã
                xác nhận và xuất tệp CSV.
              </p>
            </div>
          )}

          {actionMessage && (
            <div className="schedule-page__banner" role="status">
              <p>{actionMessage}</p>
            </div>
          )}

          {actionError && (
            <div className="schedule-page__banner schedule-page__banner--danger">
              <p role="alert">{actionError}</p>
              {confirmBlockers.length > 0 && (
                <>
                  <p>
                    <strong>Hồ sơ đang chặn xác nhận:</strong>{" "}
                    {confirmBlockers.map((item) => item.applicationId).join(", ")}
                  </p>
                  <ul className="schedule-page__banner-list">
                    {confirmBlockers.map((item) => (
                      <li key={item.applicationId}>
                        <strong>{item.applicationId}</strong>
                        {item.applicantName ? ` — ${item.applicantName}` : ""}
                        {item.positionTitle ? ` (${item.positionTitle})` : ""}
                        {item.status ? `: ${item.status}` : ""}
                        {item.reason ? ` — ${item.reason}` : ""}
                      </li>
                    ))}
                  </ul>
                  {confirmBlockers.some((item) => item.needsReviewLink) && (
                    <div className="schedule-page__chips">
                      {confirmBlockers
                        .filter((item) => item.needsReviewLink)
                        .map((item) => (
                          <Link
                            key={item.applicationId}
                            className="button button--quiet"
                            to={`/executive/applications/${encodeURIComponent(item.applicationId)}`}
                          >
                            Duyệt hồ sơ {item.applicationId}
                          </Link>
                        ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          <div>
            <h2 id="schedule-summary-heading" className="schedule-page__section-title">
              Thống kê lịch phỏng vấn
            </h2>
            <div className="schedule-page__stats-grid">
              <div className="schedule-page__stat-card">
                <p className="schedule-page__stat-label">Hồ sơ qua vòng CV (Shortlisted)</p>
                <p className="schedule-page__stat-value" id="stat-shortlisted-count">
                  {counts.total}
                </p>
                <p className="schedule-page__stat-sub">Đủ điều kiện xếp lịch phỏng vấn</p>
              </div>
              <div className="schedule-page__stat-card">
                <p className="schedule-page__stat-label">Ca hợp lệ (Proposed)</p>
                <p className="schedule-page__stat-value" id="stat-proposed-count">
                  {counts.proposed}
                </p>
                <p className="schedule-page__stat-sub">Đã gán đủ người phỏng vấn và phòng</p>
              </div>
              <div className="schedule-page__stat-card">
                <p className="schedule-page__stat-label">Trùng lịch (Conflict)</p>
                <p className="schedule-page__stat-value" id="stat-conflict-count">
                  {counts.conflict}
                </p>
                <p className="schedule-page__stat-sub">
                  Trùng ứng viên, người phỏng vấn hoặc phòng
                </p>
              </div>
              <div className="schedule-page__stat-card">
                <p className="schedule-page__stat-label">Chưa xếp lịch (Unassigned)</p>
                <p className="schedule-page__stat-value" id="stat-unassigned-count">
                  {counts.unassigned}
                </p>
                <p className="schedule-page__stat-sub">Cần gán ca hoặc điều chỉnh thiết lập</p>
              </div>
            </div>
          </div>

          {conflictRows.length > 0 && (
            <div className="schedule-page__banner schedule-page__banner--danger" role="status">
              <p>
                <strong>Phát hiện xung đột lịch phỏng vấn ({conflictRows.length} hồ sơ):</strong>{" "}
                Không thể xác nhận lịch khi còn ca phỏng vấn bị trùng thời gian.
              </p>
              <ul className="schedule-page__banner-list">
                {conflictRows.map((row) => (
                  <li key={row.applicationId}>
                    <strong>{row.applicationId}</strong> ({row.applicantName} — {row.positionTitle})
                    lúc{" "}
                    <strong>
                      {row.startsAt} – {row.endsAt}
                    </strong>{" "}
                    với <strong>{row.interviewerName}</strong> tại <strong>{row.roomName}</strong>:{" "}
                    {row.reason}{" "}
                    {Array.isArray(row.conflictWith) && row.conflictWith.length > 0
                      ? `(Trùng với: ${row.conflictWith.join(", ")})`
                      : ""}
                  </li>
                ))}
              </ul>
              {!isConfirmed && (
                <div className="schedule-page__chips">
                  <button
                    type="button"
                    className="button button--quiet"
                    disabled={Boolean(pendingAction)}
                    onClick={() => openAssignEditor(conflictRows[0])}
                  >
                    Xử lý xung đột cho {conflictRows[0].applicationId}
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="schedule-page__section">
            <h2 className="schedule-page__section-title">
              1. Thông số tạo lịch phỏng vấn (Automated Scheduling Parameters)
            </h2>
            <p className="schedule-page__hint">
              Chọn ngày phỏng vấn, khung giờ và thời lượng mỗi ca khớp với thiết lập phỏng vấn của
              chiến dịch để hệ thống tự động xếp lịch theo thứ tự ưu tiên.
            </p>

            <form
              onSubmit={handleGenerateSubmit}
              noValidate
              aria-busy={pendingAction === "generate"}
            >
              <div className="schedule-page__params-grid">
                <FormField
                  label="Ngày phỏng vấn"
                  id="schedule-param-date"
                  name="date"
                  type="date"
                  value={paramsForm.date}
                  onChange={(event) => updateParamField("date", event.target.value)}
                  required
                  disabled={Boolean(pendingAction) || isConfirmed}
                  error={paramErrors.date}
                />

                <div className="form-field">
                  <label htmlFor="schedule-param-duration">Thời lượng mỗi ca (phút)</label>
                  <select
                    id="schedule-param-duration"
                    name="duration"
                    value={paramsForm.duration}
                    onChange={(event) => updateParamField("duration", event.target.value)}
                    required
                    disabled={Boolean(pendingAction) || isConfirmed}
                    aria-invalid={paramErrors.duration ? true : undefined}
                    aria-describedby={
                      paramErrors.duration ? "schedule-param-duration-error" : undefined
                    }
                  >
                    <option value="">Chọn thời lượng</option>
                    {ALLOWED_DURATIONS.map((mins) => (
                      <option key={mins} value={String(mins)}>
                        {mins} phút
                      </option>
                    ))}
                  </select>
                  {paramErrors.duration && (
                    <p className="field-error" id="schedule-param-duration-error">
                      {paramErrors.duration}
                    </p>
                  )}
                </div>

                <FormField
                  label="Giờ bắt đầu khung lịch"
                  id="schedule-param-starts-at"
                  name="startsAt"
                  type="time"
                  value={paramsForm.startsAt}
                  onChange={(event) => updateParamField("startsAt", event.target.value)}
                  required
                  disabled={Boolean(pendingAction) || isConfirmed}
                  error={paramErrors.startsAt}
                />

                <FormField
                  label="Giờ kết thúc khung lịch"
                  id="schedule-param-ends-at"
                  name="endsAt"
                  type="time"
                  value={paramsForm.endsAt}
                  onChange={(event) => updateParamField("endsAt", event.target.value)}
                  required
                  disabled={Boolean(pendingAction) || isConfirmed}
                  error={paramErrors.endsAt}
                />
              </div>

              <div className="schedule-page__toolbar-actions">
                <button
                  className="button"
                  type="submit"
                  disabled={Boolean(pendingAction) || isConfirmed}
                >
                  {isConfirmed
                    ? "Đã khóa tạo lịch"
                    : pendingAction === "generate"
                      ? "Đang tạo lịch nháp…"
                      : status === "NotGenerated"
                        ? "Tạo lịch nháp (Generate Draft)"
                        : "Tạo lại lịch nháp (Regenerate Schedule)"}
                </button>
              </div>
            </form>
          </div>

          <div className="schedule-page__section">
            <div className="schedule-page__section-header">
              <h2 id="schedule-table-heading" className="schedule-page__section-title">
                2. Bảng phân công lịch phỏng vấn ({filteredRows.length} / {rows.length} hồ sơ)
              </h2>
              <div className="schedule-page__toolbar-actions">
                <button
                  type="button"
                  className="button button--quiet"
                  disabled={Boolean(pendingAction) || isConfirmed || status === "NotGenerated"}
                  onClick={handleSaveDraft}
                >
                  {pendingAction === "save" ? "Đang lưu bản nháp…" : "Lưu bản nháp (Save Changes)"}
                </button>
                <button
                  type="button"
                  className="button button--quiet"
                  disabled={Boolean(pendingAction)}
                  onClick={handleExportCsv}
                >
                  {pendingAction === "export"
                    ? "Đang xuất CSV…"
                    : "Xuất lịch CSV (Export Timetable)"}
                </button>
              </div>
            </div>

            <form onSubmit={handleFilterSubmit} className="schedule-page__toolbar">
              <div className="schedule-page__toolbar-grid">
                <FormField
                  label="Tìm kiếm theo mã hồ sơ, ứng viên, vị trí, người phỏng vấn hoặc phòng"
                  id="schedule-search"
                  name="search"
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Tìm mã hồ sơ, tên, phòng…"
                />

                <div className="form-field">
                  <label htmlFor="schedule-status-filter">Lọc theo trạng thái ca phỏng vấn</label>
                  <select
                    id="schedule-status-filter"
                    name="statusFilter"
                    value={statusInput}
                    onChange={(event) => setStatusInput(event.target.value)}
                  >
                    <option value="ALL">Tất cả trạng thái</option>
                    <option value="Proposed">Proposed (Hợp lệ)</option>
                    <option value="Conflict">Conflict (Trùng lịch)</option>
                    <option value="Unassigned">Unassigned (Chưa xếp lịch)</option>
                  </select>
                </div>
              </div>
              <div className="schedule-page__toolbar-actions">
                <button type="submit" className="button button--quiet">
                  Áp dụng bộ lọc
                </button>
                {(appliedSearch ||
                  appliedStatus !== "ALL" ||
                  searchInput ||
                  statusInput !== "ALL") && (
                  <button
                    type="button"
                    className="button button--quiet"
                    onClick={handleResetFilter}
                  >
                    Xóa bộ lọc
                  </button>
                )}
              </div>
            </form>

            {editingRow && !isConfirmed && (
              <div
                className="schedule-page__editor"
                role="region"
                aria-labelledby="schedule-editor-heading"
              >
                <h3 id="schedule-editor-heading" className="schedule-page__editor-title">
                  {editingRow.status === "Unassigned"
                    ? `Gán ca phỏng vấn cho hồ sơ ${editingRow.applicationId}`
                    : editingRow.status === "Conflict"
                      ? `Xử lý trùng lịch cho hồ sơ ${editingRow.applicationId}`
                      : `Chỉnh sửa ca phỏng vấn cho hồ sơ ${editingRow.applicationId}`}
                </h3>
                <p className="schedule-page__hint">
                  Ứng viên: <strong>{editingRow.applicantName}</strong> · Vị trí:{" "}
                  <strong>
                    {editingRow.positionTitle} ({editingRow.positionId})
                  </strong>{" "}
                  · Trạng thái hiện tại: <strong>{editingRow.status}</strong>
                  {editingRow.reason ? ` (${editingRow.reason})` : ""}
                </p>

                <form
                  onSubmit={handleAssignSubmit}
                  noValidate
                  aria-busy={pendingAction === `assign-${editingRow.applicationId}`}
                >
                  <div className="schedule-page__editor-grid">
                    <div>
                      <FormField
                        label="Mã người phỏng vấn (Interviewer ID)"
                        id="assign-interviewer-id"
                        name="interviewerId"
                        type="text"
                        value={assignForm.interviewerId}
                        onChange={(event) => updateAssignField("interviewerId", event.target.value)}
                        required
                        disabled={Boolean(pendingAction)}
                        error={assignErrors.interviewerId}
                      />
                      {knownInterviewers.length > 0 && (
                        <div className="schedule-page__chips">
                          {knownInterviewers.map((person) => (
                            <button
                              key={person.id}
                              type="button"
                              className="button button--quiet"
                              disabled={Boolean(pendingAction)}
                              onClick={() => updateAssignField("interviewerId", person.id)}
                            >
                              Chọn {person.id} ({person.name})
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <FormField
                        label="Mã phòng phỏng vấn (Room ID)"
                        id="assign-room-id"
                        name="roomId"
                        type="text"
                        value={assignForm.roomId}
                        onChange={(event) => updateAssignField("roomId", event.target.value)}
                        required
                        disabled={Boolean(pendingAction)}
                        error={assignErrors.roomId}
                      />
                      {knownRooms.length > 0 && (
                        <div className="schedule-page__chips">
                          {knownRooms.map((room) => (
                            <button
                              key={room.id}
                              type="button"
                              className="button button--quiet"
                              disabled={Boolean(pendingAction)}
                              onClick={() => updateAssignField("roomId", room.id)}
                            >
                              Chọn {room.id} ({room.name})
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <FormField
                        label="Giờ bắt đầu ca (HH:mm)"
                        id="assign-starts-at"
                        name="startsAt"
                        type="time"
                        value={assignForm.startsAt}
                        onChange={(event) => updateAssignField("startsAt", event.target.value)}
                        required
                        disabled={Boolean(pendingAction)}
                        error={assignErrors.startsAt}
                      />
                      <p className="schedule-page__reason">
                        Khung lịch nháp: {schedule.startsAt} – {schedule.endsAt}
                        {derivedEndPreview
                          ? ` · Ca dự kiến: ${assignForm.startsAt} – ${derivedEndPreview}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <div className="schedule-page__toolbar-actions">
                    <button type="submit" className="button" disabled={Boolean(pendingAction)}>
                      {pendingAction === `assign-${editingRow.applicationId}`
                        ? "Đang lưu phân công…"
                        : "Lưu phân công ca"}
                    </button>
                    <button
                      type="button"
                      className="button button--quiet"
                      disabled={Boolean(pendingAction)}
                      onClick={handleClearAssignment}
                    >
                      {pendingAction === `clear-${editingRow.applicationId}`
                        ? "Đang bỏ phân công…"
                        : "Bỏ phân công (Chuyển về Unassigned)"}
                    </button>
                    <button
                      type="button"
                      className="button button--quiet"
                      disabled={Boolean(pendingAction)}
                      onClick={closeAssignEditor}
                    >
                      Đóng
                    </button>
                  </div>
                </form>
              </div>
            )}

            {rows.length === 0 ? (
              <EmptyState
                message={
                  status === "NotGenerated"
                    ? "Chưa có dòng lịch phỏng vấn nào (0 hồ sơ). Hãy lọc CV sang trạng thái Shortlisted và nhấn Tạo lịch nháp."
                    : "Danh sách lịch phỏng vấn hiện đang trống (0 hồ sơ)."
                }
              />
            ) : filteredRows.length === 0 ? (
              <EmptyState message="Không có hồ sơ nào khớp với điều kiện tìm kiếm hoặc bộ lọc hiện tại." />
            ) : null}

            <div
              className="schedule-page__table-wrapper"
              role="region"
              aria-labelledby="schedule-table-heading"
              tabIndex={0}
            >
              <table className="schedule-page__table">
                <thead>
                  <tr>
                    <th scope="col">Mã hồ sơ</th>
                    <th scope="col">Ứng viên</th>
                    <th scope="col">Vị trí ứng tuyển</th>
                    <th scope="col">Ngày</th>
                    <th scope="col">Khung giờ</th>
                    <th scope="col">Người phỏng vấn</th>
                    <th scope="col">Phòng</th>
                    <th scope="col">Trạng thái &amp; Lý do</th>
                    <th scope="col">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td colSpan={9}>Không có dữ liệu ca phỏng vấn để hiển thị.</td>
                    </tr>
                  ) : (
                    filteredRows.map((row) => {
                      const actionLabel =
                        row.status === "Conflict"
                          ? "Xử lý trùng (Resolve)"
                          : row.status === "Unassigned"
                            ? "+ Gán ca (+ Assign Slot)"
                            : "Chỉnh sửa (Edit)";

                      return (
                        <tr key={row.applicationId}>
                          <td>
                            <strong>{row.applicationId}</strong>
                          </td>
                          <td>{row.applicantName}</td>
                          <td>
                            {row.positionTitle} ({row.positionId})
                          </td>
                          <td>{schedule.date}</td>
                          <td>
                            {row.startsAt && row.endsAt
                              ? `${row.startsAt} – ${row.endsAt}`
                              : "Chưa xếp giờ"}
                          </td>
                          <td>
                            {row.interviewerName
                              ? `${row.interviewerName} (${row.interviewerId})`
                              : "Chưa phân công"}
                          </td>
                          <td>
                            {row.roomName ? `${row.roomName} (${row.roomId})` : "Chưa chọn phòng"}
                          </td>
                          <td>
                            <span
                              className={`schedule-page__status-badge${
                                row.status === "Conflict"
                                  ? " schedule-page__status-badge--conflict"
                                  : ""
                              }`}
                            >
                              {row.status}
                            </span>
                            {row.reason && <p className="schedule-page__reason">{row.reason}</p>}
                            {Array.isArray(row.conflictWith) && row.conflictWith.length > 0 && (
                              <p className="schedule-page__reason">
                                Trùng với hồ sơ: <strong>{row.conflictWith.join(", ")}</strong>
                              </p>
                            )}
                          </td>
                          <td>
                            <button
                              type="button"
                              className={
                                row.status === "Proposed" ? "button button--quiet" : "button"
                              }
                              disabled={isConfirmed || Boolean(pendingAction)}
                              onClick={() => openAssignEditor(row)}
                            >
                              {actionLabel}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={9}>
                      Tổng cộng: {counts.total} hồ sơ Shortlisted · {counts.proposed} Proposed ·{" "}
                      {counts.conflict} Conflict · {counts.unassigned} Unassigned
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className="schedule-page__section">
            <h2 id="schedule-confirm-heading" className="schedule-page__section-title">
              3. Tóm tắt trước xác nhận &amp; Phê duyệt lịch (Approve &amp; Confirm Schedule)
            </h2>
            <p className="schedule-page__hint">
              Lịch phỏng vấn chỉ được xác nhận sau khi đợt nhận hồ sơ đã đóng, toàn bộ hồ sơ đã được
              chấm vòng CV, bản nháp đã được lưu, và mọi hồ sơ Shortlisted đều có ca hợp lệ (0
              Conflict, 0 Unassigned). Sau khi xác nhận, cấu hình chiến dịch, kết quả lọc CV và lịch
              phỏng vấn sẽ chuyển sang chế độ chỉ xem.
            </p>

            <div className="schedule-page__confirm-grid">
              <div className="schedule-page__confirm-item">
                <p className="schedule-page__stat-label">Trạng thái bản nháp</p>
                <p className="schedule-page__lead">
                  <strong>{status}</strong> ({isSaved ? "Đã lưu bản nháp" : "Bản nháp chưa lưu"})
                </p>
              </div>
              <div className="schedule-page__confirm-item">
                <p className="schedule-page__stat-label">Tiến độ phân công</p>
                <p className="schedule-page__lead">
                  <strong>
                    {counts.proposed} / {counts.total}
                  </strong>{" "}
                  hồ sơ hợp lệ ({counts.conflict} Conflict, {counts.unassigned} Unassigned)
                </p>
              </div>
              <div className="schedule-page__confirm-item">
                <p className="schedule-page__stat-label">Khung lịch áp dụng</p>
                <p className="schedule-page__lead">
                  <strong>{schedule.date || "—"}</strong> · {schedule.startsAt || "—"} –{" "}
                  {schedule.endsAt || "—"} ({schedule.duration ?? "—"} phút)
                </p>
              </div>
            </div>

            {unresolvedRows.length > 0 && !isConfirmed && (
              <div className="schedule-page__banner schedule-page__banner--danger">
                <p>
                  <strong>
                    Hồ sơ đang chặn xác nhận trong bảng lịch ({unresolvedRows.length}):
                  </strong>
                </p>
                <ul className="schedule-page__banner-list">
                  {unresolvedRows.map((row) => (
                    <li key={row.applicationId}>
                      <strong>{row.applicationId}</strong> — {row.applicantName} (
                      {row.positionTitle}): <strong>{row.status}</strong>
                      {row.reason ? ` — ${row.reason}` : ""}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="schedule-page__confirm-actions">
              <button
                type="button"
                className="button"
                disabled={Boolean(pendingAction) || isConfirmed}
                onClick={handleConfirmSchedule}
              >
                {isConfirmed
                  ? "Đã phê duyệt & xác nhận lịch (Confirmed)"
                  : pendingAction === "confirm"
                    ? "Đang xác nhận lịch phỏng vấn…"
                    : "Phê duyệt & Xác nhận lịch (Approve & Confirm Schedule)"}
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export const scheduleRoutes = [
  {
    path: "/executive/schedule",
    Component: InterviewSchedulePage,
    roles: ["Executive"],
    homeLabel: "Lịch phỏng vấn",
  },
];
