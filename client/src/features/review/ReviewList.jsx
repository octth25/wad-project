import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  exportScreening,
  readScreeningQuery,
  screeningParams,
  screeningSorts,
  screeningStatuses,
} from "../../api/screening.js";
import { EmptyState, ErrorState, LoadingState } from "../../shared/Feedback.jsx";
import { FormField } from "../../shared/FormField.jsx";
import ReviewDownload from "./ReviewDownload.jsx";

export const reviewPath = "/executive/applications";
const statsLabels = {
  applications: "Hồ sơ",
  applicants: "Ứng viên",
  pending: "Chờ sàng lọc",
  shortlisted: "Qua vòng sàng lọc",
  rejected: "Không qua vòng sàng lọc",
};
const submittedDate = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  dateStyle: "short",
  timeStyle: "short",
});

function ReviewSelect({ name, label, value, options, error }) {
  const id = "review-" + name;
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        name={name}
        defaultValue={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? id + "-error" : undefined}
      >
        {Object.entries(options).map(([key, title]) => (
          <option key={key} value={key}>
            {title}
          </option>
        ))}
      </select>
      {error && (
        <p className="field-error" id={id + "-error"}>
          {error}
        </p>
      )}
    </div>
  );
}

export function ReviewFilters({ query, errors }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  function submit(event) {
    event.preventDefault();
    const fields = new URLSearchParams(new FormData(event.currentTarget));
    navigate({ pathname, search: "?" + screeningParams(readScreeningQuery(fields)) });
  }

  return (
    <form className="review-filters" onSubmit={submit}>
      <FormField
        label="Tìm hồ sơ"
        id="review-q"
        name="q"
        type="search"
        defaultValue={query.q}
        maxLength={120}
        error={errors?.q}
      />
      <ReviewSelect
        label="Trạng thái"
        name="status"
        value={query.status}
        options={{ "": "Tất cả", ...screeningStatuses }}
        error={errors?.status}
      />
      <ReviewSelect
        label="Sắp xếp"
        name="sort"
        value={query.sort}
        options={screeningSorts}
        error={errors?.sort}
      />
      <FormField
        label="Hồ sơ mỗi trang"
        id="review-page-size"
        name="pageSize"
        type="number"
        defaultValue={query.pageSize}
        required
        min={1}
        max={100}
        error={errors?.pageSize}
      />
      <button className="button" type="submit">
        Áp dụng bộ lọc
      </button>
    </form>
  );
}

export function ReviewStats({ stats }) {
  return (
    <dl className="review-stats" aria-label="Tổng số trong đợt tuyển">
      {Object.entries(statsLabels).map(([key, title]) => (
        <div key={key}>
          <dt>{title}</dt>
          <dd>{stats[key]}</dd>
        </div>
      ))}
    </dl>
  );
}

function ReviewPagination({ query, data }) {
  const { pathname } = useLocation();
  const { page, pageSize, total } = data;
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  const pageUrl = (next) => ({ pathname, search: "?" + screeningParams({ ...query, page: next }) });
  return (
    <nav className="review-actions" aria-label="Phân trang hồ sơ">
      {page > 1 && (
        <Link className="button button--quiet" to={pageUrl(Math.min(page - 1, lastPage))}>
          Trang trước
        </Link>
      )}
      <span>
        Trang {page} / {lastPage}
      </span>
      {page < lastPage && (
        <Link className="button button--quiet" to={pageUrl(page + 1)}>
          Trang sau
        </Link>
      )}
    </nav>
  );
}

export function ReviewList({ read, query, selectedId, headingRef, onRetry }) {
  const { search } = useLocation();
  const { status, data, error } = read;

  async function prepareCsv(signal) {
    const csv = await exportScreening(query, signal);
    return new Blob([csv], { type: "text/csv;charset=utf-8" });
  }

  return (
    <section className="panel review-panel" aria-labelledby="review-list-title">
      <h2 id="review-list-title" tabIndex={-1} ref={headingRef}>
        Danh sách hồ sơ
      </h2>
      {status === "loading" && <LoadingState message="Đang tải danh sách hồ sơ…" />}
      {status === "error" && (
        <ErrorState message={error.fields?.page ?? error.message} onRetry={onRetry} />
      )}
      {data && (
        <>
          <div className="review-actions">
            <p>{data.total} hồ sơ phù hợp</p>
            <ReviewDownload
              key={screeningParams(query, false).toString()}
              prepare={prepareCsv}
              filename="clubflow-screening.csv"
              label="Xuất CSV"
              saveLabel="Lưu tệp CSV"
              onRetry={onRetry}
            />
          </div>
          {data.applications.length === 0 ? (
            <EmptyState message="Không có hồ sơ phù hợp trên trang này." />
          ) : (
            <ul className="review-rows">
              {data.applications.map((application) => (
                <li key={application.id}>
                  <h3>{application.positionTitle}</h3>
                  <p>
                    {application.student.name} · {application.id}
                  </p>
                  <p>
                    {screeningStatuses[application.screeningStatus]} ·{" "}
                    <time dateTime={application.submittedAt}>
                      {submittedDate.format(new Date(application.submittedAt))}
                    </time>
                  </p>
                  <Link
                    className="button button--quiet"
                    to={{ pathname: reviewPath + "/" + encodeURIComponent(application.id), search }}
                    aria-current={selectedId === application.id ? "page" : undefined}
                  >
                    Xem {application.id}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <ReviewPagination query={query} data={data} />
        </>
      )}
    </section>
  );
}
