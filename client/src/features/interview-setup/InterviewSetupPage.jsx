import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getExecutiveCampaign } from "../../api/campaigns.js";
import { getInterviewSetup, updateInterviewSetup } from "../../api/interviewSetup.js";
import { EmptyState, ErrorState, LoadingState } from "../../shared/Feedback.jsx";
import { FormField } from "../../shared/FormField.jsx";
import "./interviewSetup.css";

const ALLOWED_DURATIONS = [15, 20, 30];

function isCalendarDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value < "0001-01-01" || value >= "9999-12-31") {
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

export function extractPositionOptions(data, previousOptions = [], publishedCampaign = null) {
  const rawSetup = data?.setup ?? {};
  const rawCatalog = data?.catalog ?? {};
  const catalogInterviewers = Array.isArray(rawCatalog.interviewers) ? rawCatalog.interviewers : [];
  const rooms = Array.isArray(rawCatalog.rooms) ? rawCatalog.rooms : [];
  const windows = Array.isArray(rawCatalog.windows) ? rawCatalog.windows : [];
  const setupInterviewers = Array.isArray(rawSetup.interviewers) ? rawSetup.interviewers : [];
  const catalogPositions = Array.isArray(rawCatalog.positions) ? rawCatalog.positions : [];
  const publishedDepartments = Array.isArray(publishedCampaign?.departments)
    ? publishedCampaign.departments
    : [];
  const publishedPositions = publishedDepartments.flatMap((dept) =>
    Array.isArray(dept?.positions) ? dept.positions : [],
  );

  if (
    catalogInterviewers.length === 0 &&
    rooms.length === 0 &&
    windows.length === 0 &&
    setupInterviewers.length === 0 &&
    catalogPositions.length === 0 &&
    publishedPositions.length === 0
  ) {
    return [];
  }

  const map = new Map();
  for (const item of previousOptions) {
    if (item?.id) map.set(item.id, item);
  }
  for (const pos of publishedPositions) {
    if (pos?.id) {
      map.set(pos.id, { id: pos.id, title: pos.title || pos.name || pos.id });
    }
  }
  for (const pos of catalogPositions) {
    if (typeof pos === "string" && pos) {
      if (!map.has(pos)) map.set(pos, { id: pos, title: pos });
    } else if (pos?.id) {
      map.set(pos.id, { id: pos.id, title: pos.title || pos.name || pos.id });
    }
  }
  for (const entry of setupInterviewers) {
    const ids = Array.isArray(entry?.positionIds) ? entry.positionIds : [];
    for (const id of ids) {
      if (typeof id === "string" && id && !map.has(id)) {
        map.set(id, { id, title: id });
      }
    }
  }
  return [...map.values()];
}

export function validateSetupForm(form, catalog, positionOptions) {
  const fields = {};
  const durationNum = Number(form.duration);

  if (!isCalendarDate(form.date)) {
    fields.date = "Vui lòng chọn ngày phỏng vấn hợp lệ (YYYY-MM-DD).";
  }
  if (!form.duration || !Number.isInteger(durationNum) || !ALLOWED_DURATIONS.includes(durationNum)) {
    fields.duration = "Vui lòng chọn thời lượng 15, 20 hoặc 30 phút.";
  }
  if (!isClockTime(form.startsAt)) {
    fields.startsAt = "Vui lòng nhập giờ bắt đầu hợp lệ (HH:mm).";
  }
  if (!isClockTime(form.endsAt)) {
    fields.endsAt = "Vui lòng nhập giờ kết thúc hợp lệ (HH:mm).";
  } else if (
    isClockTime(form.startsAt) &&
    toMinutes(form.endsAt) - toMinutes(form.startsAt) < (fields.duration ? 1 : durationNum)
  ) {
    fields.endsAt = "Giờ kết thúc phải đủ thời gian cho ít nhất một ca phỏng vấn.";
  }

  const knownInterviewerIds = new Set((catalog?.interviewers ?? []).map((item) => item.id));
  const knownPositionIds = new Set((positionOptions ?? []).map((item) => item.id));
  const knownWindowIds = new Set((catalog?.windows ?? []).map((item) => item.id));
  const knownRoomIds = new Set((catalog?.rooms ?? []).map((item) => item.id));

  if (!Array.isArray(form.interviewers) || form.interviewers.length > knownInterviewerIds.size) {
    fields.interviewers = "Danh sách người phỏng vấn không hợp lệ.";
  } else {
    const seenInterviewers = new Set();
    form.interviewers.forEach((entry, index) => {
      const prefix = `interviewers.${index}.`;
      if (!knownInterviewerIds.has(entry?.id) || seenInterviewers.has(entry.id)) {
        fields[`${prefix}id`] = "Chọn người phỏng vấn hợp lệ và không trùng lặp.";
      }
      seenInterviewers.add(entry?.id);

      if (
        !Array.isArray(entry?.positionIds) ||
        new Set(entry.positionIds).size !== entry.positionIds.length ||
        (knownPositionIds.size > 0 && !entry.positionIds.every((id) => knownPositionIds.has(id)))
      ) {
        fields[`${prefix}positionIds`] = "Chọn các vị trí hợp lệ trong chiến dịch.";
      }

      if (
        !Array.isArray(entry?.availabilityIds) ||
        new Set(entry.availabilityIds).size !== entry.availabilityIds.length ||
        !entry.availabilityIds.every((id) => knownWindowIds.has(id))
      ) {
        fields[`${prefix}availabilityIds`] = "Chọn các khung giờ hợp lệ của câu lạc bộ.";
      }
    });
  }

  if (
    !Array.isArray(form.roomIds) ||
    new Set(form.roomIds).size !== form.roomIds.length ||
    !form.roomIds.every((id) => knownRoomIds.has(id))
  ) {
    fields.roomIds = "Chọn các phòng phỏng vấn hợp lệ từ danh mục.";
  }

  return fields;
}

export default function InterviewSetupPage() {
  const [loadStatus, setLoadStatus] = useState("loading");
  const [loadError, setLoadError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  const [catalog, setCatalog] = useState({ windows: [], rooms: [], interviewers: [] });
  const [positionOptions, setPositionOptions] = useState([]);
  const [form, setForm] = useState({
    date: "",
    startsAt: "",
    endsAt: "",
    duration: "20",
    interviewers: [],
    roomIds: [],
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [saveMessage, setSaveMessage] = useState(null);
  const [pending, setPending] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  function applySetupResponse(data, campaignData = null) {
    const rawSetup = data?.setup ?? {};
    const rawCatalog = data?.catalog ?? {};
    const windows = Array.isArray(rawCatalog.windows) ? rawCatalog.windows : [];
    const rooms = Array.isArray(rawCatalog.rooms) ? rawCatalog.rooms : [];
    const catalogInterviewers = Array.isArray(rawCatalog.interviewers) ? rawCatalog.interviewers : [];
    const setupInterviewers = Array.isArray(rawSetup.interviewers) ? rawSetup.interviewers : [];

    const locked = Boolean(
      campaignData?.locked ||
        data?.confirmed ||
        data?.locked ||
        rawSetup.confirmed ||
        rawSetup.locked ||
        rawSetup.status === "Confirmed" ||
        rawCatalog.confirmed ||
        rawCatalog.locked,
    );
    if (locked) {
      setIsConfirmed(true);
    }

    setCatalog({ windows, rooms, interviewers: catalogInterviewers });
    setPositionOptions((prev) => extractPositionOptions(data, prev, campaignData?.published ?? null));

    const normalizedInterviewers = catalogInterviewers.map((person) => {
      const existing = setupInterviewers.find((entry) => entry?.id === person.id);
      return {
        id: person.id,
        positionIds: Array.isArray(existing?.positionIds) ? [...existing.positionIds] : [],
        availabilityIds: Array.isArray(existing?.availabilityIds) ? [...existing.availabilityIds] : [],
      };
    });

    setForm({
      date: rawSetup.date ?? "",
      startsAt: rawSetup.startsAt ?? "",
      endsAt: rawSetup.endsAt ?? "",
      duration:
        rawSetup.duration !== undefined && rawSetup.duration !== null ? String(rawSetup.duration) : "",
      interviewers: normalizedInterviewers,
      roomIds: Array.isArray(rawSetup.roomIds) ? [...rawSetup.roomIds] : [],
    });
  }

  useEffect(() => {
    const controller = new AbortController();
    setLoadStatus("loading");
    setLoadError(null);

    Promise.all([
      getInterviewSetup(controller.signal),
      getExecutiveCampaign(controller.signal).catch(() => null),
    ])
      .then(([data, campaignData]) => {
        if (controller.signal.aborted) return;
        applySetupResponse(data, campaignData);
        setFieldErrors({});
        setSubmitError(null);
        setLoadStatus("ready");
      })
      .catch((error) => {
        if (controller.signal.aborted || error?.name === "AbortError") return;
        setLoadError(error);
        setLoadStatus("error");
      });

    return () => controller.abort();
  }, [attempt]);

  function retryLoad() {
    setAttempt((count) => count + 1);
  }

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
    setSaveMessage(null);
  }

  function applyWindowBounds(win) {
    if (pending || isConfirmed) return;
    setForm((current) => ({
      ...current,
      startsAt: win.startsAt,
      endsAt: win.endsAt,
    }));
    setSaveMessage(null);
  }

  function toggleInterviewerItem(interviewerId, listKey, itemId) {
    setForm((current) => ({
      ...current,
      interviewers: current.interviewers.map((entry) => {
        if (entry.id !== interviewerId) return entry;
        const currentList = entry[listKey];
        const exists = currentList.includes(itemId);
        return {
          ...entry,
          [listKey]: exists
            ? currentList.filter((id) => id !== itemId)
            : [...currentList, itemId],
        };
      }),
    }));
    setSaveMessage(null);
  }

  function toggleRoom(roomId) {
    setForm((current) => {
      const exists = current.roomIds.includes(roomId);
      return {
        ...current,
        roomIds: exists
          ? current.roomIds.filter((id) => id !== roomId)
          : [...current.roomIds, roomId],
      };
    });
    setSaveMessage(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (pending || isConfirmed) return;

    setSaveMessage(null);
    setSubmitError(null);

    const validationErrors = validateSetupForm(form, catalog, positionOptions);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setSubmitError("Vui lòng kiểm tra lại các trường thông tin chưa hợp lệ.");
      return;
    }

    setFieldErrors({});
    setPending(true);

    try {
      const payload = {
        date: form.date.trim(),
        startsAt: form.startsAt.trim(),
        endsAt: form.endsAt.trim(),
        duration: Number(form.duration),
        interviewers: form.interviewers.map((entry) => ({
          id: entry.id,
          positionIds: entry.positionIds,
          availabilityIds: entry.availabilityIds,
        })),
        roomIds: form.roomIds,
      };
      const response = await updateInterviewSetup(payload);
      applySetupResponse(response);
      setFieldErrors({});
      setSubmitError(null);
      setSaveMessage("Đã lưu thiết lập phỏng vấn thành công.");
    } catch (error) {
      if (error?.status === 409 && error?.code === "SCHEDULE_LOCKED") {
        setIsConfirmed(true);
        setFieldErrors({});
        setSubmitError(
          error.message || "Lịch phỏng vấn đã được xác nhận. Thiết lập phỏng vấn chỉ ở chế độ xem.",
        );
      } else if (error?.status === 400 && error?.fields && Object.keys(error.fields).length > 0) {
        setFieldErrors(error.fields);
        setSubmitError(error.message || "Vui lòng kiểm tra lại các trường thông tin.");
      } else {
        setSubmitError(error?.message || "Không lưu được thiết lập phỏng vấn. Hãy thử lại.");
      }
    } finally {
      setPending(false);
    }
  }

  const assignedInterviewersCount = form.interviewers.filter(
    (entry) => entry.positionIds.length > 0,
  ).length;
  const isCatalogEmpty =
    catalog.interviewers.length === 0 &&
    catalog.rooms.length === 0 &&
    catalog.windows.length === 0;

  return (
    <section className="panel interview-setup">
      <div className="interview-setup__header">
        <div className="interview-setup__title-row">
          <h1>Thiết lập phỏng vấn</h1>
          <Link className="button button--quiet" to="/executive">
            Về trang điều hành
          </Link>
        </div>
        <p className="interview-setup__lead">
          Cấu hình ngày phỏng vấn, khung giờ, thời lượng mỗi ca, phân công người phỏng vấn theo vị
          trí và chọn phòng phỏng vấn hoạt động cho chiến dịch.
        </p>
      </div>

      {loadStatus === "loading" && (
        <LoadingState message="Đang tải thiết lập phỏng vấn…" />
      )}

      {loadStatus === "error" && (
        <ErrorState
          message={loadError?.message ?? "Không tải được thiết lập phỏng vấn."}
          onRetry={retryLoad}
        />
      )}

      {loadStatus === "ready" && (
        <>
          {isConfirmed && (
            <div className="interview-setup__banner" role="status">
              <p>
                <strong>Chế độ chỉ xem (Đã xác nhận lịch):</strong> Lịch phỏng vấn của chiến dịch
                đã được xác nhận. Mọi thông số thiết lập phỏng vấn đều bị khóa và không thể chỉnh
                sửa.
              </p>
            </div>
          )}

          {saveMessage && (
            <div className="interview-setup__banner" role="status">
              <p>{saveMessage}</p>
            </div>
          )}

          {submitError && (
            <div className="interview-setup__banner interview-setup__banner--danger">
              <p role="alert">{submitError}</p>
            </div>
          )}

          <div className="interview-setup__summary">
            <h2 className="interview-setup__section-title">Tổng quan cấu hình</h2>
            <div className="interview-setup__stats-grid">
              <div className="interview-setup__stat-card">
                <p className="interview-setup__stat-label">Người phỏng vấn trong danh mục</p>
                <p className="interview-setup__stat-value">{catalog.interviewers.length}</p>
              </div>
              <div className="interview-setup__stat-card">
                <p className="interview-setup__stat-label">Người phỏng vấn đã phân công</p>
                <p className="interview-setup__stat-value">{assignedInterviewersCount}</p>
              </div>
              <div className="interview-setup__stat-card">
                <p className="interview-setup__stat-label">Khung giờ câu lạc bộ</p>
                <p className="interview-setup__stat-value">{catalog.windows.length}</p>
              </div>
              <div className="interview-setup__stat-card">
                <p className="interview-setup__stat-label">Phòng phỏng vấn đã chọn</p>
                <p className="interview-setup__stat-value">
                  {form.roomIds.length} / {catalog.rooms.length}
                </p>
              </div>
            </div>
          </div>

          {isCatalogEmpty && (
            <EmptyState message="Danh mục thiết lập phỏng vấn hiện đang trống (0 người phỏng vấn, 0 khung giờ, 0 phòng phỏng vấn)." />
          )}

          <form onSubmit={handleSubmit} noValidate aria-busy={pending}>
            <div className="interview-setup__section">
              <h2 className="interview-setup__section-title">
                1. Ngày, khung giờ và thời lượng phỏng vấn
              </h2>
              <p className="interview-setup__hint">
                Mọi ca phỏng vấn trong chiến dịch dùng chung một ngày và một thời lượng (15, 20
                hoặc 30 phút). Ca phỏng vấn phải nằm trọn trong khung giờ đã chọn.
              </p>

              <div className="interview-setup__fields-grid">
                <FormField
                  label="Ngày phỏng vấn"
                  id="setup-date"
                  name="date"
                  type="date"
                  value={form.date}
                  onChange={(event) => updateField("date", event.target.value)}
                  required
                  disabled={pending || isConfirmed}
                  error={fieldErrors.date}
                />

                <div className="form-field">
                  <label htmlFor="setup-duration">Thời lượng mỗi ca (phút)</label>
                  <select
                    id="setup-duration"
                    name="duration"
                    value={form.duration}
                    onChange={(event) => updateField("duration", event.target.value)}
                    required
                    disabled={pending || isConfirmed}
                    aria-invalid={fieldErrors.duration ? true : undefined}
                    aria-describedby={fieldErrors.duration ? "setup-duration-error" : undefined}
                  >
                    <option value="">Chọn thời lượng</option>
                    {ALLOWED_DURATIONS.map((mins) => (
                      <option key={mins} value={String(mins)}>
                        {mins} phút
                      </option>
                    ))}
                  </select>
                  {fieldErrors.duration && (
                    <p className="field-error" id="setup-duration-error">
                      {fieldErrors.duration}
                    </p>
                  )}
                </div>

                <FormField
                  label="Giờ bắt đầu"
                  id="setup-starts-at"
                  name="startsAt"
                  type="time"
                  value={form.startsAt}
                  onChange={(event) => updateField("startsAt", event.target.value)}
                  required
                  disabled={pending || isConfirmed}
                  error={fieldErrors.startsAt}
                />

                <FormField
                  label="Giờ kết thúc"
                  id="setup-ends-at"
                  name="endsAt"
                  type="time"
                  value={form.endsAt}
                  onChange={(event) => updateField("endsAt", event.target.value)}
                  required
                  disabled={pending || isConfirmed}
                  error={fieldErrors.endsAt}
                />
              </div>

              <div className="interview-setup__windows-box">
                <h3 className="interview-setup__windows-title">
                  Khung giờ câu lạc bộ ({catalog.windows.length})
                </h3>
                {catalog.windows.length === 0 ? (
                  <EmptyState message="Chưa có khung giờ câu lạc bộ nào." />
                ) : (
                  <ul className="interview-setup__windows-list">
                    {catalog.windows.map((win) => (
                      <li key={win.id}>
                        <button
                          type="button"
                          className="button button--quiet"
                          disabled={pending || isConfirmed}
                          onClick={() => applyWindowBounds(win)}
                        >
                          Chọn khung {win.id} ({win.startsAt} – {win.endsAt})
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="interview-setup__section">
              <h2 className="interview-setup__section-title">
                2. Phân công người phỏng vấn và khung giờ rảnh ({catalog.interviewers.length})
              </h2>
              <p className="interview-setup__hint">
                Chỉ các tài khoản vai trò Người phỏng vấn (Interviewer) trong danh mục mới được
                phân công chấm phỏng vấn. Ứng viên không thể được gán làm người phỏng vấn.
              </p>

              {fieldErrors.interviewers && (
                <p className="field-error" id="setup-interviewers-error" role="alert">
                  {fieldErrors.interviewers}
                </p>
              )}

              {catalog.interviewers.length === 0 ? (
                <EmptyState message="Không có người phỏng vấn nào trong danh mục." />
              ) : (
                <div className="interview-setup__cards-grid">
                  {catalog.interviewers.map((person, index) => {
                    const entry = form.interviewers.find((item) => item.id === person.id) ?? {
                      id: person.id,
                      positionIds: [],
                      availabilityIds: [],
                    };
                    const idError = fieldErrors[`interviewers.${index}.id`];
                    const posError = fieldErrors[`interviewers.${index}.positionIds`];
                    const availError = fieldErrors[`interviewers.${index}.availabilityIds`];
                    const posErrorId = `interviewer-${index}-positions-error`;
                    const availErrorId = `interviewer-${index}-availability-error`;

                    return (
                      <article key={person.id} className="interview-setup__card">
                        <h3 className="interview-setup__card-title">
                          {person.name} ({person.id})
                        </h3>
                        {idError && (
                          <p className="field-error" id={`interviewer-${index}-id-error`}>
                            {idError}
                          </p>
                        )}

                        <fieldset
                          className="interview-setup__fieldset"
                          aria-describedby={posError ? posErrorId : undefined}
                        >
                          <legend className="interview-setup__legend">
                            Vị trí phụ trách ({entry.positionIds.length})
                          </legend>
                          {positionOptions.length === 0 ? (
                            <EmptyState message="Không có vị trí tuyển dụng nào." />
                          ) : (
                            <div className="interview-setup__checks">
                              {positionOptions.map((pos) => {
                                const inputId = `interviewer-${person.id}-pos-${pos.id}`;
                                const checked = entry.positionIds.includes(pos.id);
                                return (
                                  <div key={pos.id} className="interview-setup__check-row">
                                    <input
                                      id={inputId}
                                      type="checkbox"
                                      className="interview-setup__check-input"
                                      checked={checked}
                                      disabled={pending || isConfirmed}
                                      aria-invalid={posError ? true : undefined}
                                      aria-describedby={posError ? posErrorId : undefined}
                                      onChange={() =>
                                        toggleInterviewerItem(person.id, "positionIds", pos.id)
                                      }
                                    />
                                    <label
                                      htmlFor={inputId}
                                      className="interview-setup__check-label"
                                    >
                                      {pos.title === pos.id
                                        ? `Vị trí: ${pos.id}`
                                        : `${pos.title} (${pos.id})`}
                                    </label>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                          {posError && (
                            <p className="field-error" id={posErrorId}>
                              {posError}
                            </p>
                          )}
                        </fieldset>

                        <fieldset
                          className="interview-setup__fieldset"
                          aria-describedby={availError ? availErrorId : undefined}
                        >
                          <legend className="interview-setup__legend">
                            Khung giờ rảnh ({entry.availabilityIds.length})
                          </legend>
                          {catalog.windows.length === 0 ? (
                            <EmptyState message="Không có khung giờ nào." />
                          ) : (
                            <div className="interview-setup__checks">
                              {catalog.windows.map((win) => {
                                const inputId = `interviewer-${person.id}-win-${win.id}`;
                                const checked = entry.availabilityIds.includes(win.id);
                                return (
                                  <div key={win.id} className="interview-setup__check-row">
                                    <input
                                      id={inputId}
                                      type="checkbox"
                                      className="interview-setup__check-input"
                                      checked={checked}
                                      disabled={pending || isConfirmed}
                                      aria-invalid={availError ? true : undefined}
                                      aria-describedby={availError ? availErrorId : undefined}
                                      onChange={() =>
                                        toggleInterviewerItem(person.id, "availabilityIds", win.id)
                                      }
                                    />
                                    <label
                                      htmlFor={inputId}
                                      className="interview-setup__check-label"
                                    >
                                      {win.id} ({win.startsAt} – {win.endsAt})
                                    </label>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                          {availError && (
                            <p className="field-error" id={availErrorId}>
                              {availError}
                            </p>
                          )}
                        </fieldset>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="interview-setup__section">
              <h2 className="interview-setup__section-title">
                3. Phòng phỏng vấn hoạt động ({form.roomIds.length} / {catalog.rooms.length})
              </h2>
              <p className="interview-setup__hint">
                Chọn các phòng phỏng vấn hoạt động từ danh sách phòng có sẵn của câu lạc bộ. Mỗi
                phòng chỉ tổ chức tối đa một ca phỏng vấn tại một thời điểm.
              </p>

              {catalog.rooms.length === 0 ? (
                <EmptyState message="Không có phòng phỏng vấn nào trong danh mục." />
              ) : (
                <fieldset
                  className="interview-setup__fieldset"
                  aria-describedby={fieldErrors.roomIds ? "setup-rooms-error" : undefined}
                >
                  <legend className="interview-setup__legend">
                    Danh sách phòng phỏng vấn có sẵn
                  </legend>
                  <div className="interview-setup__cards-grid">
                    {catalog.rooms.map((room) => {
                      const inputId = `setup-room-${room.id}`;
                      const checked = form.roomIds.includes(room.id);
                      const availText =
                        Array.isArray(room.availabilityIds) && room.availabilityIds.length > 0
                          ? room.availabilityIds.join(", ")
                          : "không có khung giờ";

                      return (
                        <div key={room.id} className="interview-setup__check-row">
                          <input
                            id={inputId}
                            type="checkbox"
                            className="interview-setup__check-input"
                            checked={checked}
                            disabled={pending || isConfirmed}
                            aria-invalid={fieldErrors.roomIds ? true : undefined}
                            aria-describedby={fieldErrors.roomIds ? "setup-rooms-error" : undefined}
                            onChange={() => toggleRoom(room.id)}
                          />
                          <label htmlFor={inputId} className="interview-setup__check-label">
                            {room.name} ({room.id}) — Khung giờ: {availText}
                          </label>
                        </div>
                      );
                    })}
                  </div>
                  {fieldErrors.roomIds && (
                    <p className="field-error" id="setup-rooms-error">
                      {fieldErrors.roomIds}
                    </p>
                  )}
                </fieldset>
              )}
            </div>

            <div className="interview-setup__actions">
              <button
                className="button"
                type="submit"
                disabled={pending || isConfirmed}
              >
                {isConfirmed
                  ? "Đã khóa thiết lập phỏng vấn"
                  : pending
                    ? "Đang lưu thiết lập…"
                    : "Lưu thiết lập phỏng vấn"}
              </button>
            </div>
          </form>
        </>
      )}
    </section>
  );
}

export const interviewSetupRoutes = [
  {
    path: "/executive/interview-setup",
    Component: InterviewSetupPage,
    roles: ["Executive"],
    homeLabel: "Thiết lập phỏng vấn",
  },
];
