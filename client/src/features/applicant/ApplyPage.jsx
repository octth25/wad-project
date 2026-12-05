import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  applyForPosition,
  getApplicationOptions,
  getMyApplications,
  getPublicCampaign,
} from "../../api/applications.js";
import { EmptyState, ErrorState, LoadingState } from "../../shared/Feedback.jsx";
import { FormField } from "../../shared/FormField.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import { encodePdf, fieldError, validateApplication, wordCount } from "./applicationForm.js";
import { useApplicantData } from "./useApplicantData.js";

async function loadApply(signal, positionId) {
  const [{ campaign }, options, { applications }] = await Promise.all([
    getPublicCampaign(signal),
    getApplicationOptions(signal),
    getMyApplications(signal),
  ]);
  if (options.campaignId !== campaign.id) {
    throw new Error("Thông tin đợt tuyển đã thay đổi. Hãy tải lại.");
  }
  const positions = campaign.departments.flatMap((department) => department.positions);
  return {
    campaign,
    options,
    position: positions.find(({ id }) => id === positionId),
    hasPositions: positions.length > 0,
    existing: applications.some((application) => application.positionId === positionId),
  };
}

function ApplicationForm({ options, position, accountEmail, existing }) {
  const navigate = useNavigate();
  const request = useRef(null);
  const errorSummary = useRef(null);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState(null);
  const [motivation, setMotivation] = useState("");
  const error = (name) => fieldError(failure?.fields ?? {}, name);
  const motivationError = error("motivation");
  const availabilityError = error("availabilityIds");

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (failure) errorSummary.current?.focus();
  }, [failure]);

  async function submit(event) {
    event.preventDefault();
    if (request.current) return;
    setFailure(null);

    const form = new FormData(event.currentTarget);
    const body = { positionId: position.id };
    const file = form.get("cv");
    if (!existing) {
      body.student = {
        name: form.get("name").trim(),
        studentId: form.get("studentId").trim(),
        email: form.get("email").trim().toLowerCase(),
      };
      body.motivation = motivation.trim();
      body.availabilityIds = form.getAll("availabilityIds");
      const fields = validateApplication(body, file, accountEmail);
      if (Object.keys(fields).length) {
        setFailure({ message: "Kiểm tra các mục được đánh dấu.", fields });
        return;
      }
    }

    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    try {
      if (!existing) {
        let base64;
        try {
          base64 = await encodePdf(file);
        } catch {
          if (!controller.signal.aborted) {
            setFailure({
              message: "Kiểm tra tệp CV.",
              fields: { cv: "Không đọc được tệp PDF hợp lệ. Hãy chọn lại tệp." },
            });
          }
          return;
        }
        if (controller.signal.aborted) return;
        body.cv = { name: file.name.trim(), mediaType: "application/pdf", base64 };
      }
      const response = await applyForPosition(body, controller.signal);
      if (controller.signal.aborted) return;
      const id = response.application.id;
      navigate("/applications/" + encodeURIComponent(id), {
        replace: true,
        state: { submittedApplicationId: id, existing: response.existing },
      });
    } catch (failure) {
      if (!controller.signal.aborted) setFailure(failure);
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return (
    <form noValidate onSubmit={submit} aria-busy={pending} className="applicant-form">
      {failure && (
        <p role="alert" tabIndex={-1} ref={errorSummary}>
          {failure.message}
          {error("body") && <> {error("body")}</>}
          {error("positionId") && <> {error("positionId")}</>}
        </p>
      )}
      {existing ? (
        <p>Bạn đã nộp hồ sơ cho vị trí này.</p>
      ) : (
        <fieldset className="applicant-fields" disabled={pending}>
          <legend>Thông tin hồ sơ</legend>
          <div className="applicant-student">
            <FormField
              id="applicant-name"
              label="Họ và tên"
              name="name"
              autoComplete="name"
              required
              maxLength={120}
              error={error("student.name")}
            />
            <FormField
              id="applicant-student-id"
              label="Mã sinh viên"
              name="studentId"
              required
              maxLength={30}
              error={error("student.studentId")}
            />
            <FormField
              id="applicant-email"
              label="Email tài khoản"
              name="email"
              type="email"
              defaultValue={accountEmail}
              readOnly
              error={error("student.email")}
            />
          </div>
          <FormField
            id="applicant-cv"
            label="CV (PDF, tối đa 5 MiB)"
            name="cv"
            type="file"
            accept=".pdf,application/pdf"
            required
            error={error("cv")}
          />
          <div className="form-field">
            <label htmlFor="applicant-motivation">Lý do ứng tuyển (tối đa 300 từ)</label>
            <textarea
              id="applicant-motivation"
              name="motivation"
              rows={5}
              required
              value={motivation}
              onChange={(event) => setMotivation(event.target.value)}
              aria-invalid={motivationError ? true : undefined}
              aria-describedby={
                motivationError
                  ? "applicant-word-count applicant-motivation-error"
                  : "applicant-word-count"
              }
            />
            <p id="applicant-word-count">{wordCount(motivation)} / 300 từ</p>
            {motivationError && (
              <p className="field-error" id="applicant-motivation-error">
                {motivationError}
              </p>
            )}
          </div>
          <fieldset
            className="applicant-fields applicant-availability"
            aria-describedby={availabilityError ? "applicant-availability-error" : undefined}
          >
            <legend>Khung giờ có thể phỏng vấn · {options.date}</legend>
            {options.windows.map(({ id, startsAt, endsAt }, index) => (
              <label className="applicant-window" key={id} htmlFor={"applicant-window-" + index}>
                <input
                  id={"applicant-window-" + index}
                  name="availabilityIds"
                  type="checkbox"
                  value={id}
                  aria-invalid={availabilityError ? true : undefined}
                  aria-describedby={availabilityError ? "applicant-availability-error" : undefined}
                />
                {startsAt} – {endsAt}
              </label>
            ))}
            {availabilityError && (
              <p className="field-error" id="applicant-availability-error">
                {availabilityError}
              </p>
            )}
          </fieldset>
        </fieldset>
      )}
      <button className="button" type="submit" disabled={pending}>
        {pending ? "Đang xử lý…" : existing ? "Mở hồ sơ đã nộp" : "Nộp hồ sơ"}
      </button>
      {pending && <LoadingState message="Đang xử lý hồ sơ…" />}
    </form>
  );
}

function ApplyContent({ positionId, email }) {
  const state = useApplicantData(loadApply, positionId);
  const data = state.data;

  return (
    <section className="panel applicant-page">
      <h1>Ứng tuyển</h1>
      {state.status === "loading" && <LoadingState />}
      {state.status === "error" &&
        (state.error.code === "CAMPAIGN_NOT_PUBLISHED" ? (
          <EmptyState message="Chưa có đợt tuyển được công bố." />
        ) : (
          <ErrorState message={state.error.message} onRetry={state.retry} />
        ))}
      {data && !data.position && (
        <EmptyState
          message={
            data.hasPositions ? "Không tìm thấy vị trí ứng tuyển." : "Chưa có vị trí ứng tuyển."
          }
        />
      )}
      {data?.position && (
        <>
          <h2>{data.position.title}</h2>
          <p>{data.campaign.title}</p>
          {data.campaign.instructions && <p>{data.campaign.instructions}</p>}
          {!data.campaign.acceptingApplications && <p>Đợt tuyển hiện không nhận hồ sơ mới.</p>}
          {data.existing || data.options.windows.length > 0 ? (
            <ApplicationForm
              options={data.options}
              position={data.position}
              accountEmail={email}
              existing={data.existing}
            />
          ) : (
            <EmptyState message="Chưa có khung giờ phỏng vấn để chọn." />
          )}
        </>
      )}
      <Link className="button button--quiet" to="/applications">
        Hồ sơ của tôi
      </Link>
    </section>
  );
}

export default function ApplyPage() {
  const { positionId } = useParams();
  const { user, token } = useAuth();
  return (
    <ApplyContent
      key={JSON.stringify([user.id, token, positionId])}
      positionId={positionId}
      email={user.email}
    />
  );
}
