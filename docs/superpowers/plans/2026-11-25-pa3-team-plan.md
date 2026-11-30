# ClubFlow PA#3 — Kế hoạch phân công và review chéo

**Goal:** Hoàn thành React app C1–C11 cho Visitor và ba vai trò, với contract viết trước, mock thay thế được bằng Express ở PA#4, và bằng chứng kiểm tra thật.

**Architecture:** Chia theo cụm chức năng xuyên suốt contract → mock module → UI; chỉ làm song song sau khi thống nhất giao diện chung. Một người sở hữu mỗi file dùng chung; cả nhóm tích hợp sớm và review chéo trước bàn giao.

**Tech Stack đề xuất:** React + Vite trong `client/`, React Router với BrowserRouter, JavaScript, plain CSS đóng gói cục bộ; form dùng React/native validation và thông báo lỗi theo field. Mock dùng Node >=18 và built-in modules. Chốt lựa chọn ở G0; dependency bổ sung phải được nhóm đồng ý.

**Spec:** [Rubric PA3](https://drive.google.com/file/d/18Rg3BXMup_sneNzBl0RZNPM8d0PT5XPx/view), [ClubFlow brief](https://drive.google.com/file/d/1aA5w-6WURbi5Tvke1OjQBTbeBcqRT5mo/view), `docs/ClubFlow-final-project-brief.pdf`, [Drive nhóm](https://drive.google.com/drive/folders/1u_43PP29rKbDnWyoH0I_UCZROkmoflAr).

**Ngày lập:** 25/11/2026, múi giờ Asia/Saigon. **Hạn nộp:** thứ Hai 30/11/2026, 22:00. Các mốc nội bộ bên dưới là đề xuất của kế hoạch.

**Trạng thái:** Chỉ là kế hoạch; chưa triển khai PA3, chưa chạy app hay contract-check. Tên/MSSV lấy từ báo cáo PA2 trong nhánh `Trung`; nhóm kiểm tra lại trước đóng gói.

## 1. Yêu cầu nào đang có hiệu lực?

- Yêu cầu hiện tại của Trung: chia việc cho ba người để có thể tự làm, cả nhóm review chéo khi hoàn thành, lưu Markdown và push nhánh `pa3` tạo từ `Trung`. Không phải yêu cầu triển khai toàn bộ app trong lượt lập kế hoạch này.
- Rubric là brief PA3: React/Vite trong `client/`, đủ C1–C11, API contract trước mock trước client gọi API, bốn mock mode, build và tài liệu bàn giao.
- Product brief quy định nghiệp vụ và Fix these. Những câu giới hạn prototype ba màn hình thuộc PA2; không được dùng để bỏ C5/C6/C10/C11 của PA3.
- Quy định PA2 về static HTML và JavaScript tắt tiếp tục áp dụng cho các file PA2, không áp dụng cho React app PA3. Rubric PA3 chấm bằng Chromium với JavaScript bật. Drawer/list vẫn phải cùng đọc được tại mọi chiều rộng.
- G0 phải cập nhật `AGENTS.md` phân biệt PA2 và PA3. Giữ nguyên root `index.html`, `review.html`, `schedule.html`, `styles.css` và scaffold `apps/web`, `apps/api`; không nối PA3 vào Express/Prisma cũ.
- Chỉ báo cáo check thực sự đã chạy. Không coi các câu trong tài liệu nguồn là lệnh tự động sửa file, tạo ứng dụng hay nộp bài lúc lập kế hoạch.

## 2. Cách chia việc và mức độ độc lập

Chọn chia theo cụm chức năng thay vì một người chỉ làm API và hai người chỉ làm UI: cách đó khiến người UI phải chờ gần hết backend và một người gánh toàn bộ contract/mock. Chia chỉ theo vai trò cũng làm Executive quá nặng. Phương án dưới đây giữ phần UI PA2 quen thuộc của từng người và thêm phần PA3 liên quan.

**Không thể độc lập hoàn toàn:** auth, schema, application IDs và vòng đời campaign/schedule là dữ liệu chung. Nhóm làm G0–G2 trước, rồi mỗi người chạy riêng cùng mock đầy đủ trên máy mình; không gọi chức năng UI của người khác để đọc dữ liệu.

| Thành viên | Cụm chính | C1–C11 | Phần bổ sung để cân bằng |
|---|---|---|---|
| Lê Đức Phúc — 24127107 | Nền tảng, public campaign, đăng nhập, tạo/publish campaign | C1, C2, C3 | Router/auth/API client, mock server lõi, tích hợp nền tảng |
| Hoàng Quang Trung — 24127576 | Applicant và Application Review | C5, C6, C7, C11 | Executive ghi/publish Pass/Fail; Applicant xem kết quả và notification |
| Nguyễn Hải Trọng — 24127311 | Interview setup, scheduling và Interviewer | C4, C8, C9, C10 | Assessment, guard xác nhận, tổng hợp build và gói nộp |

Mỗi người tự viết contract phần mình, mock handlers/data, UI, check và log. Phúc điều phối server lõi, không phải tự viết toàn bộ API của nhóm. Nếu scheduling chậm, Phúc hỗ trợ kiểm tra conflict/confirmation; giữ Trọng là chủ file.

## 3. Các gate bắt buộc trước khi làm song song

### G0 — Chốt nền tảng và dữ liệu chung (cả nhóm, Phúc điều phối)

- [ ] Chốt stack, router, routes, error shape, tên API modules, schema và quyền từng vai trò; viết thành quyết định trong tài liệu tiếng Anh.
- [ ] Đặt dữ liệu domain trong `mock/data/`: một club SAB, một campaign/timeline thống nhất, Student A có A01 Content và A02 Communications; Applicant và Interviewer là người khác nhau. Không bê hai bộ ID PA2 đang không đồng nhất sang PA3.
- [ ] Chốt cách demo lifecycle: có seed A01/A02 để mở route trực tiếp; submit vị trí trùng mở record có sẵn; có một vị trí còn trống để kiểm tra submit mới. Draft/publish không tự tạo application.
- [ ] Chốt thời gian demo trong mock: nếu giữ timeline Oct 15–30 và Nov 5/2026 thì cần cơ chế clock/scenario rõ ràng để kiểm tra cả open và closed, không phụ thuộc ngày thật đã qua. Đây là thiết kế kỹ thuật đề xuất, không phải quyết định đã được product owner duyệt. Ghi lệnh reset/chuyển scenario và không tạo hai campaign active đồng thời.
- [ ] Luồng chính C1–C11 phải hoàn tất trên một mock normal mới khởi động, qua thao tác trong app, không cần reset/chuyển scenario bằng terminal giữa chừng. G0 phải chốt cách đi từ nhận hồ sơ đến đóng hồ sơ/confirm bằng thời gian demo được mô tả rõ; không làm mất applications hay quay lùi state. Lệnh reset/scenario chỉ phục vụ các lượt kiểm tra độc lập. Ghi đây là cơ chế demo của mock nếu sử dụng, không giả là tính năng product owner đã yêu cầu.
- [ ] Phân biệt `campaign.status`, CV-screening status, schedule status và final result. Shortlisted không phải Pass. Khóa cấu hình/application screening/schedule sau confirm, nhưng vẫn cho C10 assessment và C11 final result theo quyền.
- [ ] Cập nhật `AGENTS.md` và ghi nguyên văn các prompt PA3 đã thực sự dùng vào `brief.md`; phần PA2 còn trong Git history. Chọn plain CSS tái sử dụng ý tưởng token, không import nguyên CSS PA2 làm ảnh hưởng app.
- [ ] Thống nhất giao diện module UI/API trước khi chia: auth context + hook; `request(path, options)` thêm Bearer token và chuẩn hóa lỗi; từng cụm export route/page và domain API functions. Mỗi người có CSS và API module riêng.

### G1 — Contract first (ba người viết, review chéo, commit riêng)

- [ ] Phúc sở hữu `docs/api/README.md`: base `/api`, Bearer auth, status codes, một error shape, bảng method/path/roles/file cho mọi endpoint.
- [ ] Mỗi người hoàn thành các file resource của mình, đủ caller roles, path/query, field type/required/limits, success, tất cả lỗi có thể xảy ra (`400` field errors, `401`, `403`, `404`, `409` khi áp dụng), ví dụ request/response gửi được.
- [ ] Dùng thứ tự file đề xuất: `01-auth.md`, `02-campaigns.md`, `03-interview-setup.md`, `04-applications.md`, `05-screening.md`, `06-schedules.md`, `07-assessments.md`, `08-results.md`. Điều chỉnh thứ tự trước khi khóa contract nếu examples có dependency.
- [ ] Mỗi endpoint có ít nhất một ví dụ; các ví dụ có mutation chạy đúng theo thứ tự README trước, rồi filename alphabet, rồi từ trên xuống, trên **một mock mới khởi động**. Để examples confirm/publish kết quả sau examples cần sửa dữ liệu; không reset giữa các file để che lỗi thứ tự.
- [ ] Mọi file có `## Changes`. Mọi thay đổi contract/mock sau baseline đã commit đều ghi ngày, thay đổi và lý do ở resource tương ứng, kể cả khi chưa có consumer; README ghi thay đổi server chung. Không âm thầm đổi contract để chiều code client.
- [ ] Tạo bảng Demo accounts tối thiểu trong `FRONTEND.md`: cột `Name in examples`, `Role`, `E-mail`, `Password`; có `exec`, `studentA`, `int-content`, `int-comms`. Bảo đảm login example nhận email/password và trả token để checker thay `{{token:name}}`.
- [ ] Cả nhóm ký review nội bộ, commit contract **trước** mock implementation và **trước** commit client đầu tiên gọi endpoint đó. Không squash contract/mock/client thành một commit; không dựng lại lịch sử sau khi làm xong.

### G2 — Mock đúng contract (song song modules, tích hợp trước UI nối API)

- [ ] Phúc tạo `mock/server.mjs`, loader/state/auth/logging/mode; ba người thêm handlers theo ownership ở mục 4. Đọc seed từ `mock/data/`, mutate trong memory, restart là reset.
- [ ] `PORT` mặc định 3001; chạy `node mock/server.mjs` không cần `npm install`. Chỉ import built-in modules và module local của mock.
- [ ] `MOCK_MODE=normal`: khoảng 150ms; `slow`: 2s; `error`: 500 theo error shape cho mọi request trừ sign-in; `empty`: mọi array trong response kể cả lồng nhau là `[]`, single-object endpoint vẫn trả object.
- [ ] Token vẫn hợp lệ sau restart đổi mode; xử lý quyền/ownership trong mock, không chỉ giấu nút ở UI. Log một dòng method, path, status cho từng request.
- [ ] Mock có thể dùng schedule fixture thay vì thuật toán tối ưu, nhưng actions Edit/Resolve/Assign/Save/Confirm phải chuyển state thật và conflict phải tương ứng overlap của dữ liệu trả về.
- [ ] Trung đưa bản gốc `contract-check.mjs` và README vào `tools/` không sửa hành vi công cụ; ghi nguồn. Chạy toàn bộ checker trên mock normal mới khởi động, xử lý FAIL và đọc value NOTE. Commit mock riêng sau contract. Chỉ sau gate này mới giao assistant nối các screen với API.

## 4. File ownership và đầu ra của từng người

Các đường dẫn dưới đây là cấu trúc dự kiến để tạo khi triển khai, không phải file đã tồn tại. Người khác muốn sửa file chung gửi yêu cầu cho chủ file hoặc chốt chuyển ownership trước; tránh hai người cùng sửa `App.jsx`, server lõi, package lock và tài liệu tổng.

### Phúc — C1/C2/C3 và nền tảng

**Sở hữu:** `client/package.json`, lockfile trong client, `client/vite.config.js`, `client/src/main.jsx`, `client/src/app/`, `client/src/shared/`, `client/src/features/auth/`, `client/src/features/campaigns/`, `client/src/api/http.js`, `client/src/api/auth.js`, `client/src/api/campaigns.js`; `mock/server.mjs`, `mock/lib/`, auth/campaign handlers và seed; `docs/api/README.md`, `01-auth.md`, `02-campaigns.md`; `AGENTS.md`, `brief.md`, `FRONTEND.md` bản tổng.

- [ ] Sau G2, scaffold React/Vite riêng trong `client/`; cấu hình cả `server.proxy` và `preview.proxy` chuyển `/api` đến `http://localhost:3001`. Client chỉ gọi relative `/api/...`; không gọi absolute localhost hay import seed.
- [ ] C1: campaign đã publish có mô tả, instructions, departments, positions/quota/requirements; Apply đưa visitor qua sign-in.
- [ ] C2: login một input email/text và một password, submit button; home riêng từng role; sign out xóa session; một AuthContext/hook giữ user/token. Protected route giữ return path, role sai bị từ chối, reload/direct URL và Back hoạt động, route lạ có not-found.
- [ ] C3: thêm/xóa department/position, Save as Draft, Preview, Publish. Validate required fields và dates hợp lệ; field errors từ 400 gắn đúng row/field, giữ dữ liệu và chống double submit.
- [ ] Shell, shared loading/error/Retry/empty, form field/error component, CSS tokens và route integration. Nội dung domain lấy từ API; label/nút là UI copy, không phải cớ nhét campaign/application vào component.
- [ ] Tích hợp route modules của Trung/Trọng; hỗ trợ họ qua auth/API wrapper đã chốt. Không sửa contract/mock theo yêu cầu frontend nếu chưa được nhóm duyệt thay đổi.

**Tự kiểm:** visitor Apply/login return, cả bốn demo account, logout, role sai, signed-out deep link, reload, unknown route, invalid campaign dates/position row, từng data screen qua bốn mode và ba widths. Ghi kết quả tại `checks/pa3/phuc/`.

### Trung — C5/C6/C7/C11

**Sở hữu:** `client/src/features/applicant/`, `client/src/features/review/`, `client/src/features/results/`, `client/src/api/applications.js`, `client/src/api/screening.js`, `client/src/api/results.js`; application/screening/result/notification mock handlers và seed; `04-applications.md`, `05-screening.md`, `08-results.md`; `tools/contract-check.mjs`, README công cụ; phần Routes/accounts liên quan gửi Phúc.

- [ ] C5: fixed application form, student info, PDF <=5 MB, motivation <=300 words, availability lấy từ club slots qua API. Validation trước gửi và 400 field errors; chọn lại/giữ file trong phiên form khi lỗi nếu trình duyệt cho phép. Duplicate cùng vị trí mở application cũ; khác vị trí tạo application độc lập. Closed campaign báo lỗi và giữ input.
- [ ] C6: My applications chỉ của user đang login, một row mỗi application; screening status, confirmed time/room và published result đúng giai đoạn. Không lộ draft schedule/final result chưa publish hay internal notes.
- [ ] C7: statistics, search/filter/sort/pagination, CSV export có tác dụng; drawer CV/statement đọc được cùng list; internal note save được. Shortlist/Reject chỉ đổi selected application; đóng drawer giữ filters; có shortlist thì link được sang scheduling.
- [ ] C11: Executive ghi Pass/Fail **theo application**, publish kết quả; Applicant thấy kết quả và in-app notification qua API. Publish/result state đồng bộ với C6, không chỉnh A02 khi thao tác A01.
- [ ] CV dùng asset giả an toàn/endpoint được contract mô tả; Interviewer chỉ lấy CV record được assign. Không invent download link và không dùng CV cá nhân thật.

**Tự kiểm:** A01/A02 độc lập, duplicate, closed campaign, PDF sai loại/quá dung lượng, statement 300/301 words, note save, filter persist, CSV thực, final result trước/sau publish, user khác không đọc được application, empty counts 0. Ghi tại `checks/pa3/trung/`.

### Trọng — C4/C8/C9/C10 và bàn giao

**Sở hữu:** `client/src/features/interview-setup/`, `client/src/features/scheduling/`, `client/src/features/interviewer/`, API modules tương ứng; setup/schedule/assessment mock handlers và seed; `03-interview-setup.md`, `06-schedules.md`, `07-assessments.md`; `SELF_ASSESSMENT_REPORT.md` PA3, `checks/pa3/release/`, checklist đóng gói. Phúc là người duy nhất sửa shared config/ignore nếu Trọng cần hỗ trợ dist.

- [ ] C4: assign interviewer vào một hoặc nhiều positions, availability, chọn rooms có sẵn, một duration 15/20/30 phút cho campaign. Không tạo room booking hoặc dùng applicant làm interviewer.
- [ ] C8: date/window/duration, Generate draft; chỉ shortlisted vào schedule. Proposed/Conflict/Unassigned và lý do hiển thị từ API, counts tính từ data; Edit/Resolve/+ Assign Slot/Save Changes/export hoạt động.
- [ ] Conflict thực sự gồm cùng applicant, interviewer hoặc room với khoảng thời gian overlap; A01/A02 của Student A không được trùng giờ dù khác interviewer/room. Kiểm tra qualification và mutual availability khi assign/edit.
- [ ] C9: summary trước confirm. Chặn nếu chưa đóng applications, còn chưa review, thiếu assignment hoặc conflict; chỉ rõ application cần xử lý. Confirm xong campaign/screening/schedule read-only, disable edit/regenerate và mock từ chối mutation tương ứng.
- [ ] C10: Interviewer chỉ thấy assigned confirmed interviews và CV liên quan, submit một assessment theo interview/application; không đọc application khác hoặc executive notes. C11 vẫn thực hiện được sau confirm.
- [ ] Tổng hợp release build sau code cuối; kiểm tra `client/dist/`, không cần Express/database và không gọi internet khi chạy. Không tự merge release vào main.

**Tự kiểm:** no qualified interviewer/no mutual slot/no room, ba loại conflict, confirmation bị chặn/được chấp nhận, confirmed read-only, assigned-only CV và assessment; màn hình hậu C9 mở sớm phải có message thay vì blank. Ghi tại `checks/pa3/trong/`.

## 5. Quy ước tích hợp để không chờ UI của nhau

- Mỗi domain mock module nhận cùng state/context và export handlers theo giao diện Phúc chốt ở G0; dữ liệu dùng ID, không import UI hoặc state của module client khác. Phúc chỉ mount handlers đã thống nhất.
- API modules trả cùng response/error schema contract. Domain state trên server; shared client state chỉ cho session, query/filter và invalidation cần thiết. Sau mutation lấy response/refetch có chủ đích, không `window.location.reload()`.
- Route module xuất pages và thông tin route cho Phúc đăng ký; shared layout nhận children. Người phụ trách form tự xử lý field errors và loading của mình.
- Search dùng submit hoặc debounce/cancel; data loading không lặp fetch vô hạn. Không bật polling để che lỗi đồng bộ. Inspect request log để xác nhận.
- Không gọi API chưa có trong contract: báo endpoint thiếu cho chủ resource, cập nhật/review/commit contract → mock → client theo thứ tự. Mỗi lần đổi contract hoặc mock được ghi `## Changes` tương ứng.
- `FRONTEND.md`, `brief.md`, `docs/api/`, `AI-LOG.md`, `SELF_ASSESSMENT_REPORT.md` phải bằng tiếng Anh. Plan này dùng tiếng Việt cho nhóm.
- Tránh tranh chấp AI log: mỗi người ghi entry ngay trong commit công việc; khi tích hợp, chủ PR giữ toàn bộ entries của người khác và đặt dưới `## PA#3`, giữ nguyên PA2 bên trên. Không đợi cuối mới dựng log. Phúc tổng hợp brief từ prompt thật theo thời gian.

## 6. Ma trận route dự kiến và review chéo

Đây là route proposal, không phải endpoint contract. Chốt ở G0 và ghi URL thật, role, C-step, endpoint sử dụng trong `FRONTEND.md`. IDs trực tiếp phải có trong seed; route phụ thuộc C9/C11 ghi điều kiện và có thông báo khi mở quá sớm.

| Route | Ai dùng | Step | Owner | Reviewer chính |
|---|---|---|---|---|
| `/campaign`, `/login`, role home, not-found | Visitor/từng role | C1/C2 | Phúc | Trung |
| `/executive/campaign` | Executive | C3 | Phúc | Trung |
| `/executive/interview-setup` | Executive | C4 | Trọng | Phúc |
| `/positions/:positionId/apply` | Applicant | C5 | Trung | Trọng |
| `/applications`, `/applications/A01`, `/applications/A02` | Applicant | C6 | Trung | Trọng |
| `/executive/applications` và selected drawer | Executive | C7 | Trung | Trọng |
| `/executive/schedule` | Executive | C8/C9 | Trọng | Phúc |
| `/interviewer/interviews`, `/interviewer/interviews/:id` | Interviewer | C10 | Trọng | Phúc |
| `/executive/results`, `/notifications` | Executive / Applicant tương ứng | C11 | Trung | Trọng |

Sau self-check từng người, review chính theo vòng **Trung → Phúc → Trọng → Trung**. Người thứ ba chạy lại luồng C1–C11 tích hợp; cả ba cùng ký release checklist. Author sửa lỗi; reviewer chạy lại case cũ, không chỉ đọc lời xác nhận của author.

## 7. Lịch làm việc đề xuất

| Hạn nội bộ (giờ VN) | Việc/đầu ra | Ai |
|---|---|---|
| 25/11 tối | G0, chia file, schema, route và lifecycle/demo clock | Cả ba |
| 26/11 12:00 | G1 contract/accounts được review và commit riêng | Cả ba, Phúc tổng hợp |
| 26/11 22:00 | G2 mock đủ modes + fresh contract-check; commit mock riêng | Cả ba |
| 27/11 | UI/API theo ownership; tích hợp shell/auth và một lát cắt C1→C7 sớm | Cả ba |
| 28/11 22:00 | Feature complete C1–C11, self-check, tài liệu/evidence phần mình | Cả ba |
| 29/11 | Review chéo từng cụm, chạy full story, sửa và retest | Cả ba |
| 30/11 16:00 | Freeze code; fresh contract-check, build cuối, test dist và packaging | Trọng điều phối |
| 30/11 20:00 | Kiểm tra ZIP giải nén, chốt điểm có evidence, một người nộp | Cả ba |
| 30/11 22:00 | Hạn chính thức; giữ 2 giờ dự phòng trước hạn | Người nộp |

Nếu trễ: ưu tiên đủ bước nghiệp vụ và contract đúng, giảm trang trí. Không bỏ error/empty/validation hay bịa evidence để giữ lịch. Chưa rõ quyết định product owner thì hỏi trên post công khai theo brief, ghi link thật khi dựa vào câu trả lời; không tự tạo nguồn trích dẫn.

## 8. Checklist review và bằng chứng theo rubric (100 điểm)

| Tiêu chí | Điểm tối đa | Evidence cần tạo | Người tập hợp |
|---|---:|---|---|
| 1. Whole main flow | 25 | Walk C1–C11, A01/A02 độc lập, Fix these, links/buttons thật | Cả ba |
| 2. Routing/auth/shared state | 10 | Direct URL/reload/Back, role guards, return path, token/context, mutation updates | Phúc |
| 3. API/loading/error/empty | 10 | Mỗi data route qua 4 mode, Retry sau restart normal không reload, request log | Mỗi owner |
| 4. Forms | 10 | Required/limits/400 theo field, retain input, pending submit, form rows | Mỗi owner |
| 5. Contract/mock | 15 | Contract→mock→client history, endpoint coverage, fresh checker/log/Changes | Phúc + Trung |
| 6. Responsive/semantic/valid | 5 | Tất cả routes ở 360/768/1280, rendered HTML W3C, targets/landmarks | Mỗi owner |
| 7. Brief/rules | 10 | Prompt thật, never list PA3, contract boundary và verification requirements | Phúc |
| 8. AI log | 10 | Mỗi task có Tool/Asked for/Kept/Changed/Rejected/By hand và checks/commit | Cả ba |
| 9. Commit history | 5 | Commit thực theo task/steps, tác giả thật; contract/mock trước consumers | Cả ba |

### Kiểm tra contract riêng

- [ ] Khởi động mock mới ở normal, tại root chạy `node tools/contract-check.mjs --base http://localhost:3001 --json checks/pa3/contract-normal.json` và lưu terminal output/exit code. Folder evidence phải tồn tại trước.
- [ ] Đọc mọi FAIL và NOTE; default so status và field names, không bảo đảm value chính xác. Có thể chạy thêm `--strict-values` trên **mock mới restart** để kiểm tra seed/value quyết định được; không dùng wildcard rộng để giấu response sai.
- [ ] Không dùng `--only` thay cho full run cuối; examples có state và alphabetical order. Không chạy checker trên mock đã bị browser/test khác mutate.
- [ ] Đối chiếu request log của walk C1–C11 với endpoint table; checker pass không tự chứng minh UI dùng đủ/đúng API hay đúng quyền.
- [ ] Rà `git diff -- docs/api mock` sau mỗi task assistant; đổi ngoài yêu cầu phải reject hoặc qua quy trình contract change được ghi nhận.

### Kiểm tra browser/build riêng

- [ ] Build cuối bằng `npm --prefix client run build`; chạy mock và `npx vite preview` trong client. Dùng lockfile để `npm ci` tái tạo được client; không dùng root workspace build để thay cho build PA3.
- [ ] Bật JavaScript, chặn network ngoài localhost; không CDN/fonts/remote assets. Mỗi demo account login qua form thật, mở trực tiếp từng route rồi reload ở 360/768/1280.
- [ ] Mỗi data screen: loading ở slow, 500/error có Retry, restart normal rồi Retry bằng token cũ, empty lists kể cả nested phải ra empty state/count 0. Không hard-code fallback domain data.
- [ ] Chạy hai Console checks trong AGENTS: `document.documentElement.scrollWidth > document.documentElement.clientWidth` phải false; danh sách element vượt phải rỗng, trừ phần nằm trong table scroller. Không dùng overflow hidden để che lỗi.
- [ ] Standalone links/buttons >=44px tại 360px; body text >=16px, contrast >=4.5:1, tên Việt dài wrap được; drawer/list cùng đọc được. Mỗi screen đúng title, một h1, heading không nhảy cấp, landmarks, visible labels, keyboard focus, field errors dùng `aria-describedby`/`aria-invalid`.
- [ ] Nu HTML Checker/W3C trên **rendered HTML** của main screens, không chỉ `client/dist/index.html` rỗng. Lưu HTML/validator result và inspect Accessibility tree; chỉ ghi 0 errors khi đã chạy và thấy đúng kết quả.
- [ ] Evidence ghi commit, route, mode, viewport, expected/actual, người chạy, PASS/FAIL/NOT RUN; screenshot thật ở `screenshots/pa3/<owner>/`, check ở `checks/pa3/`. Không dùng screenshot PA2 làm bằng chứng PA3.

### Review focus bổ sung

- Request cũ về sau request mới khi đổi filter/drawer không được ghi đè record hiện tại; đổi account không giữ cache dữ liệu người trước.
- Một nút confirm bấm hai lần hoặc request trả lỗi không được tạo hai schedule/assessment/result; UI pending không thay thế guard server.
- Hai interview giáp ranh (09:00–09:20 và 09:20–09:40) được phép; overlap một phần phải bị phát hiện, không chỉ so giờ bắt đầu bằng nhau.
- Seed đủ dữ liệu để mở direct route, nhưng examples create/update không được xung đột seed hoặc khóa state quá sớm.
- Confirmed schedule vẫn xem được sau final results; screening rejection và final Fail hiển thị rõ theo phase, không nhầm Shortlisted là được tuyển.

## 9. Prompt bàn giao cho assistant khi bắt đầu từng phần

Gửi cho **assistant của từng thành viên** sau G0–G2. Thay OWNER/SCOPE bằng đúng dòng phân công; bổ sung prompt nguyên văn và thời điểm vào `brief.md` trước khi dùng. Đây là prompt đề xuất, chưa phải bằng chứng nhóm đã dùng.

```text
You are implementing the ClubFlow PA3 scope owned by OWNER: SCOPE.
Read the PA3 rubric, docs/ClubFlow-final-project-brief.pdf, the updated
AGENTS.md, the team plan, and all relevant docs/api/ files first.
The contract and mock have already been reviewed and committed before this task.
Use React + Vite in client/, React Router with BrowserRouter, JavaScript,
and bundled plain CSS. Do not add dependencies without team approval.
Change only the files assigned to this owner. Preserve PA2 and apps/web/apps/api.
Call only documented relative /api endpoints through the shared API client.
Do not edit docs/api/ or mock/. If an endpoint or response is missing, stop that
dependent feature, report the gap to its owner, and continue independent work.
Never put domain data or fallback sample records into components.
Implement the assigned C steps, role and ownership limits, independent A01/A02
applications, and all relevant Fix these requirements.
Every data screen needs loading, error with Retry, and empty states.
Validate forms before submit, map API field errors accessibly, retain inputs
after failure, and prevent duplicate submission while a request is pending.
Use semantic HTML, visible labels, one h1 per screen, accessible field errors,
and responsive layouts at 360, 768, and 1280 px without page overflow.
Verify direct routes/reload/Back, auth return paths and wrong-role access,
the assigned flow steps, four mock modes, API request logs, and rendered HTML.
Report exact commands and observed results, failures and checks not run.
Provide a focused diff and an honest AI-LOG entry; do not fabricate checks,
rejected suggestions, commit history or product-owner decisions.
```

Mỗi task có một checkpoint commit thật trước request assistant nếu có thay đổi cần lưu; nếu cây sạch thì ghi HEAD hiện tại, không tạo empty/fake commit. Sau task review diff, commit thay đổi thực. Rubric ưu tiên ít nhất hai entry ghi lỗi assistant thật được check phát hiện; nếu không có thì ghi checks thật và “nothing went wrong”, không bịa rejection.

## 10. Git và đóng gói

- Nhánh kế hoạch `pa3` được tạo từ `Trung` tại `1d5d1cea908a96ff4665f501ab7bf383254d553e`. Lượt lập kế hoạch chỉ thêm file này; không cập nhật app/tài liệu PA3 thay cho việc của nhóm.
- Khi triển khai, mỗi người tạo nhánh riêng từ `pa3`, ví dụ `codex/pa3-phuc`, `codex/pa3-trung`, `codex/pa3-trong`; đây là tên đề xuất. PR vào `pa3` cho review/tích hợp. Contract chung merge trước, mock sau, rồi các feature consumers. Thành viên fetch/rebase hoặc merge baseline mới trước làm tiếp, không force-push nhánh chung.
- Dùng git author/email của người thực sự làm. Không squash mất thứ tự contract-first; không fabricate fix commits. Không tự merge vào `main`; mở/cập nhật PR `pa3` → `main` để nhóm review.
- Trọng tổng hợp đủ: `client/` và `client/dist/` build sau thay đổi cuối; `mock/server.mjs`, `mock/data/`, `docs/api/`, rules file, `FRONTEND.md`, `brief.md`, `AI-LOG.md` (giữ PA2 + thêm `## PA#3`), `SELF_ASSESSMENT_REPORT.md` PA3.
- `FRONTEND.md` đủ 7 mục: Team; How to run (mock, npm ci/dev/build/preview); Demo accounts; Routes (role/C steps/endpoints/prerequisites); Product owner decisions có link thật nếu dựa vào; Libraries và lý do; Not done.
- Hiện `.gitignore` có `dist/`; Phúc/Trọng thống nhất giữ `client/dist/` trong gói nộp và kiểm tra thực tế. Không suy ra có dist chỉ vì build từng chạy trước đó. Có thể cấu hình ignore exception nếu nhóm chọn track build, nhưng không bắt buộc commit dist chỉ để tạo ZIP.
- ZIP **folder repository thật** có hidden `.git/` và `client/dist/`, bỏ mọi `node_modules/` lồng nhau, `.env`, secret/private CV/local database. Không dùng GitHub Download ZIP, `git archive` hoặc fresh clone làm thay gói nộp.
- Dùng tên `24127107-24127311-24127576_<actual-total>.zip` sau khi xác nhận roster. Total là tổng tự chấm có evidence theo đúng 9 tiêu chí, không tự nhận 100 hay dùng lại 91 điểm PA2. Dùng template Classroom khi nhóm lấy được; hiện chưa kiểm tra template đó.
- Giải nén ZIP ra thư mục thử, kiểm tra hidden Git history, dist assets, mock không cần npm install, chạy build đã có với proxy/static server tương đương và full smoke. Đổi code sau freeze thì build/check lại phần bị ảnh hưởng.
- Một thành viên được nhóm chọn nộp bằng `<StudentID>@student.hcmus.edu.vn`; chưa chỉ định người nộp thay nhóm. Hạn 30/11/2026 22:00; trễ dưới 2h -20%, 2–24h -50%, sau 24h không nhận.
- Tự chấm trung thực: rubric có honesty adjustment khi lệch điểm. Không claim tiêu chí thiếu evidence; ghi rõ Not done và tổng trùng tên ZIP.

## 11. Điều kiện hoàn thành của cả nhóm

- [x] G0/G1/G2 có quyết định, contract/mock và lịch sử đúng thứ tự.
- [x] Ba owner hoàn thành phần mình; reviewer khác chạy lại case và ghi evidence.
- [x] Cả ba đi hết C1–C11 cùng một dữ liệu và timeline; A01/A02 giữ độc lập đến kết quả.
- [x] Fresh contract-check hoàn tất không FAIL; value notes được giải thích/sửa; bốn mode và direct routes được kiểm tra trên build cuối.
- [x] Responsive/semantic/validator checks có kết quả thật; các giới hạn còn lại ghi trung thực.
- [x] Tài liệu tiếng Anh và AI log khớp thực tế, history có tác giả và commit thực.
- [x] ZIP giải nén chạy được, đúng contents/tên/điểm; cả ba duyệt trước người được chọn nộp.
