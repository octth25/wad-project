import { EmptyState } from "../../shared/Feedback.jsx";
import "./campaigns.css";

const dateFormat = new Intl.DateTimeFormat("vi-VN", { dateStyle: "long", timeZone: "UTC" });

function CampaignDate({ value }) {
  return <time dateTime={value}>{dateFormat.format(new Date(`${value}T00:00:00Z`))}</time>;
}

export default function CampaignContent({ campaign, preview = false, positionAction }) {
  return (
    <article className="recruitment">
      <header className="recruitment__hero">
        <p className="recruitment__club">{campaign.club.name}</p>
        <h1>{campaign.title}</h1>
        <p className="recruitment__description">{campaign.description}</p>
        <p className="recruitment__state">
          {preview
            ? "Xem trước bản nháp"
            : campaign.acceptingApplications
              ? "Đang nhận hồ sơ"
              : "Hiện không nhận hồ sơ"}
        </p>
      </header>
      <div className="recruitment__body">
        <section className="recruitment__guide" aria-labelledby="application-guide">
          <h2 id="application-guide">Thông tin ứng tuyển</h2>
          <dl className="recruitment__dates">
            <div>
              <dt>Mở hồ sơ</dt>
              <dd>
                <CampaignDate value={campaign.opensOn} />
              </dd>
            </div>
            <div>
              <dt>Đóng hồ sơ</dt>
              <dd>
                <CampaignDate value={campaign.closesOn} />
              </dd>
            </div>
          </dl>
          <p className="recruitment__description">{campaign.instructions}</p>
        </section>
        <section className="recruitment__positions" aria-labelledby="open-positions">
          <h2 id="open-positions">Vị trí tuyển dụng</h2>
          {!campaign.departments.length && (
            <EmptyState message="Chưa có vị trí tuyển dụng để hiển thị." />
          )}
          {campaign.departments.map((department) => (
            <section className="recruitment__department" key={department.id}>
              <h3>{department.name}</h3>
              {!department.positions.length && (
                <EmptyState message="Phòng ban này chưa có vị trí để hiển thị." />
              )}
              <ul className="recruitment__position-list">
                {department.positions.map((position) => (
                  <li key={position.id} className="recruitment__position">
                    <h4>{position.title}</h4>
                    <p className="recruitment__description">{position.description}</p>
                    <p>
                      <strong>Yêu cầu</strong>
                      <br />
                      {position.requirements}
                    </p>
                    <div className="recruitment__position-actions">
                      <span>
                        Chỉ tiêu <strong>{position.quota}</strong>
                      </span>
                      {positionAction?.(position)}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </section>
      </div>
    </article>
  );
}
