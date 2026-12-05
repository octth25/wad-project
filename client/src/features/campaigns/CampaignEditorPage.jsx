import { useEffect, useRef, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  advanceDemo,
  getExecutiveCampaign,
  publishCampaign,
  saveCampaignDraft,
} from "../../api/campaigns.js";
import { ErrorState, LoadingState } from "../../shared/Feedback.jsx";
import { useResource } from "../../shared/useResource.js";
import CampaignContent from "./CampaignContent.jsx";
import CampaignFields from "./CampaignFields.jsx";
import { fromCampaign, toCampaignDraft, validateCampaign } from "./campaignForm.js";
import "./campaign-editor.css";

const phaseLabels = {
  NotPublished: "Chưa công bố",
  Upcoming: "Chưa đến ngày mở hồ sơ",
  Open: "Đang nhận hồ sơ",
  Closed: "Đã đóng hồ sơ",
  PostInterview: "Đã qua ngày phỏng vấn",
};
const advanceLabels = {
  Upcoming: "Chuyển tới ngày mở hồ sơ",
  Open: "Chuyển tới sau ngày đóng hồ sơ",
  Closed: "Chuyển tới sau ngày phỏng vấn",
};
const dateFormat = new Intl.DateTimeFormat("vi-VN", { dateStyle: "long", timeZone: "UTC" });
const nextPaths = new Set(["/executive/interview-setup", "/executive/applications"]);

function dateLabel(date) {
  return dateFormat.format(new Date(`${date.slice(0, 10)}T00:00:00Z`));
}

function DemoClock({ info, pending, onAdvance }) {
  return (
    <section className="campaign-editor__clock">
      <h2>Đồng hồ mô phỏng</h2>
      <dl className="campaign-editor__meta">
        <div>
          <dt>Ngày mô phỏng</dt>
          <dd>
            <time dateTime={info.now}>{dateLabel(info.now)}</time>
          </dd>
        </div>
        <div>
          <dt>Trạng thái</dt>
          <dd>{phaseLabels[info.phase]}</dd>
        </div>
        <div>
          <dt>Ngày phỏng vấn</dt>
          <dd>
            <time dateTime={info.interviewDate}>{dateLabel(info.interviewDate)}</time>
          </dd>
        </div>
      </dl>
      {info.canAdvance && (
        <div className="campaign-editor__actions">
          <button
            type="button"
            className="button button--quiet"
            disabled={Boolean(pending)}
            onClick={onAdvance}
          >
            {pending === "advance" ? "Đang chuyển giai đoạn…" : advanceLabels[info.phase]}
          </button>
        </div>
      )}
    </section>
  );
}

function CampaignEditor({ initial }) {
  const routes = useOutletContext() ?? [];
  const [info, setInfo] = useState(initial);
  const [form, setForm] = useState(() =>
    fromCampaign(initial.locked ? initial.published : (initial.draft ?? initial.published)),
  );
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState(null);
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(null);
  const [preview, setPreview] = useState(false);
  const operation = useRef(null);

  useEffect(() => () => operation.current?.abort(), []);

  function update(next, field) {
    setForm(next);
    setDirty(true);
    setNotice("");
    setFailure(null);
    setErrors((current) =>
      Object.fromEntries(
        Object.entries(current).filter(([name]) => name !== field && !name.startsWith(field + ".")),
      ),
    );
  }

  async function mutate(action, work) {
    if (operation.current) return;
    const controller = new AbortController();
    operation.current = controller;
    setFailure(null);
    setNotice("");
    setPending(action);
    try {
      await work(controller.signal);
    } catch (error) {
      if (!controller.signal.aborted) {
        setErrors(error.fields ?? {});
        setFailure(error);
        if (error.code === "SCHEDULE_LOCKED") {
          setInfo((current) => ({ ...current, locked: true }));
        }
      }
    } finally {
      operation.current = null;
      if (!controller.signal.aborted) setPending(null);
    }
  }

  function submit(event) {
    event.preventDefault();
    if (operation.current || info.locked) return;
    const action = event.nativeEvent.submitter?.value === "publish" ? "publish" : "save";
    const validation = validateCampaign(form, action === "publish" ? info.interviewDate : null);
    setErrors(validation);
    setNotice("");
    if (Object.keys(validation).length) {
      setFailure({ message: "Kiểm tra các trường được đánh dấu trước khi tiếp tục." });
      const firstField = Object.keys(validation).find((key) =>
        event.currentTarget.elements.namedItem(key),
      );
      if (firstField) event.currentTarget.elements.namedItem(firstField).focus();
      return;
    }
    void mutate(action, async (signal) => {
      if (action === "save" || dirty || !info.draft) {
        const { draft } = await saveCampaignDraft(
          toCampaignDraft(form, info.published, info.draft),
          signal,
        );
        setInfo((current) => ({ ...current, draft }));
        setForm(fromCampaign(draft));
        setDirty(false);
      }
      if (action === "save") {
        setNotice("Đã lưu bản nháp.");
        return;
      }
      const { campaign } = await publishCampaign(signal);
      const phase = campaign.acceptingApplications
        ? "Open"
        : info.now.slice(0, 10) < campaign.opensOn
          ? "Upcoming"
          : "Closed";
      setInfo((current) => ({
        ...current,
        published: campaign,
        draft: null,
        phase,
        canAdvance: false,
      }));
      setForm(fromCampaign(campaign));
      setNotice("Đã công bố chiến dịch.");
      setInfo(await getExecutiveCampaign(signal));
    });
  }

  function advance() {
    void mutate("advance", async (signal) => {
      const transition = await advanceDemo(signal);
      setInfo((current) => ({
        ...current,
        ...transition,
        published: { ...current.published, acceptingApplications: transition.phase === "Open" },
      }));
      setNotice("Đã chuyển giai đoạn mô phỏng.");
    });
  }

  if (preview && info.draft) {
    return (
      <>
        <div className="campaign-editor__preview-actions">
          <button className="button button--quiet" type="button" onClick={() => setPreview(false)}>
            Quay lại chỉnh sửa
          </button>
        </div>
        <CampaignContent campaign={info.draft} preview />
      </>
    );
  }

  return (
    <div className="campaign-editor">
      <header>
        <h1>{info.published ? "Quản lý chiến dịch tuyển dụng" : "Tạo chiến dịch tuyển dụng"}</h1>
        <p>{info.club.name}</p>
        {info.locked && <p>Lịch phỏng vấn đã xác nhận. Cấu hình chiến dịch chỉ có thể xem.</p>}
        {info.published && (
          <div className="campaign-editor__actions">
            <Link className="button button--quiet" to="/campaign">
              Xem chiến dịch công khai
            </Link>
            {routes
              .filter(
                ({ path, homePath, homeLabel }) => nextPaths.has(homePath ?? path) && homeLabel,
              )
              .map(({ path, homePath, homeLabel }) => (
                <Link key={path} className="button button--quiet" to={homePath ?? path}>
                  {homeLabel}
                </Link>
              ))}
          </div>
        )}
      </header>
      <DemoClock info={info} pending={pending} onAdvance={advance} />
      <div>
        {failure && <ErrorState message={failure.message} />}
        {notice && <p role="status">{notice}</p>}
        <form onSubmit={submit} aria-busy={Boolean(pending)} noValidate>
          <fieldset disabled={info.locked || Boolean(pending)}>
            <CampaignFields form={form} errors={errors} update={update} />
          </fieldset>
          <div className="campaign-editor__actions">
            <button
              className="button button--quiet"
              type="submit"
              value="save"
              disabled={info.locked || Boolean(pending)}
            >
              {pending === "save" ? "Đang lưu…" : "Lưu bản nháp"}
            </button>
            <button
              className="button button--quiet"
              type="button"
              disabled={dirty || !info.draft || Boolean(pending)}
              onClick={() => setPreview(true)}
            >
              Xem trước chiến dịch
            </button>
            <button
              className="button"
              type="submit"
              value="publish"
              disabled={info.locked || Boolean(pending)}
            >
              {pending === "publish" ? "Đang công bố…" : "Công bố chiến dịch"}
            </button>
          </div>
          {!info.locked && (dirty || !info.draft) && (
            <p className="campaign-editor__hint">Lưu bản nháp để xem trước.</p>
          )}
        </form>
      </div>
    </div>
  );
}

function CampaignEditorPage() {
  const resource = useResource(getExecutiveCampaign);
  if (resource.status === "ready") return <CampaignEditor initial={resource.data} />;
  return (
    <section className="panel">
      <h1>Chiến dịch tuyển dụng</h1>
      {resource.status === "loading" ? (
        <LoadingState />
      ) : (
        <ErrorState message={resource.error.message} onRetry={resource.retry} />
      )}
    </section>
  );
}

export const campaignEditorRoutes = [
  {
    path: "/executive/campaign",
    Component: CampaignEditorPage,
    roles: ["Executive"],
    homeLabel: "Chiến dịch tuyển dụng",
  },
];
