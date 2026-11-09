# PA#2 Responsive & Accessibility Verification Report (`checks/responsive-verification.md`)

**Branch:** `pa2`
**Environment:** Headless Google Chrome (`--headless=new --force-device-scale-factor=1`) with JavaScript disabled (`Emulation.setScriptExecutionDisabled({ value: true })`)
**W3C Validator:** W3C Nu HTML Checker (`https://validator.w3.org/nu/`) via POST / File Upload (`text/html; charset=utf-8`)

---

## 1. W3C Nu HTML Checker Results (`0 errors, 0 warnings`)

| File | Validator Result | Text Evidence | Image Evidence |
| --- | --- | --- | --- |
| `index.html` | `0 errors, 0 warnings` | `checks/validator-index.txt` | `checks/validator-index.png` |
| `review.html` | `0 errors, 0 warnings` | `checks/validator-review.txt` | `checks/validator-review.png` |
| `schedule.html` | `0 errors, 0 warnings` | `checks/validator-schedule.txt` | `checks/validator-schedule.png` |

---

## 2. Full-Page Screenshots (`deviceScaleFactor: 1`, JavaScript Disabled)

All 9 screenshots in `screenshots/` were captured at `deviceScaleFactor: 1` (`scale: 1`) with JavaScript disabled so their PNG pixel widths match `360`, `768`, and `1280` exactly:

| Page | Viewport Width | Screenshot File | PNG Pixel Dimensions (`W × H`) | `documentElement.clientWidth` | `documentElement.scrollWidth` | `scrollWidth > clientWidth` | Overflowing Elements Outside `.table-scroll-wrapper` | Standalone Tap Targets `< 44px` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `index.html` | `360px` | `screenshots/index-360.png` | `360 × 4049` | `345` | `345` | `false` | `[]` (`0`) | `[]` (`0` of `16`, min `44px`) |
| `index.html` | `768px` | `screenshots/index-768.png` | `768 × 2664` | `753` | `753` | `false` | `[]` (`0`) | `[]` (`0` of `16`, min `44px`) |
| `index.html` | `1280px` | `screenshots/index-1280.png` | `1280 × 2491` | `1265` | `1265` | `false` | `[]` (`0`) | `[]` (`0` of `16`, min `44px`) |
| `review.html` | `360px` | `screenshots/review-360.png` | `360 × 4089` | `345` | `345` | `false` | `[]` (`0`) | `[]` (`0` of `12`, min `44px`) |
| `review.html` | `768px` | `screenshots/review-768.png` | `768 × 3012` | `753` | `753` | `false` | `[]` (`0`) | `[]` (`0` of `12`, min `44px`) |
| `review.html` | `1280px` | `screenshots/review-1280.png` | `1280 × 1806` | `1265` | `1265` | `false` | `[]` (`0`) | `[]` (`0` of `12`, min `44px`) |
| `schedule.html` | `360px` | `screenshots/schedule-360.png` | `360 × 4742` | `345` | `345` | `false` | `[]` (`0`) | `[]` (`0` of `18`, min `44px`) |
| `schedule.html` | `768px` | `screenshots/schedule-768.png` | `768 × 3614` | `753` | `753` | `false` | `[]` (`0`) | `[]` (`0` of `18`, min `44px`) |
| `schedule.html` | `1280px` | `screenshots/schedule-1280.png` | `1280 × 2660` | `1265` | `1265` | `false` | `[]` (`0`) | `[]` (`0` of `18`, min `44px`) |

---

## 3. `<input>` and `<select>` Text Visibility Verification (`scrollWidth <= clientWidth`)

Every `<input>` and `<select>` across all three pages was verified at `360px`, `768px`, and `1280px` to confirm `el.scrollWidth <= el.clientWidth` and sufficient inner content width (`availW`) for the displayed value/option text (`textW`):

### 3.1 `index.html` (`.campaign-page`)

- **Fix applied in `styles.css`**: Changed `.position-fields` at `@media (min-width: 48rem)` from `grid-template-columns: repeat(3, minmax(0, 1fr))` to `grid-template-columns: repeat(2, minmax(0, 1fr))` with `.position-fields > .field:first-child { grid-column: 1 / -1; }` so `Role Title` spans the full width and `Department / Team` + `Vacancies Quota` share the second row.

| Control ID | Value | `360px` (`availW` / `textW`) | `768px` (`availW` / `textW`) | `1280px` (`availW` / `textW`) | `scrollWidth > clientWidth` |
| --- | --- | --- | --- | --- | --- |
| `#campaign-name` | `SAB Recruitment 2026` | `237px` / `137.1px` | `278px` / `137.1px` | `393px` / `137.1px` | `false` |
| `#host-club` | `Student Activities Board (SAB)` | `237px` / `183.9px` | `278px` / `183.9px` | `393px` / `183.9px` | `false` |
| `#content-role` | `Content Team Specialist` | `211px` / `147.1px` | `595px` / `147.1px` | `825px` / `147.1px` | `false` |
| `#content-department` | `Media & Communications` | `211px` / `161.5px` | `267px` / `161.5px` | `382px` / `161.5px` | `false` |
| `#event-role` | `Event Operations Coordinator` | `211px` / `184.2px` | `595px` / `184.2px` | `825px` / `184.2px` | `false` |
| `#event-department` | `Logistics & Planning` | `211px` / `125.5px` | `267px` / `125.5px` | `382px` / `125.5px` | `false` |
| `#media-role` | `Media & Visual Designer` | `211px` / `152.6px` | `595px` / `152.6px` | `825px` / `152.6px` | `false` |
| `#media-department` | `Creative Arts` | `211px` / `78.6px` | `267px` / `78.6px` | `382px` / `78.6px` | `false` |

### 3.2 `review.html` (`.review-page`)

| Control ID | Selected Option / Placeholder | `360px` (`availW` / `textW`) | `768px` (`availW` / `textW`) | `1280px` (`availW` / `textW`) | `scrollWidth > clientWidth` |
| --- | --- | --- | --- | --- | --- |
| `#application-search` | `Name, application ID, or position` | `241px` / `232.3px` | `290px` / `232.3px` | `294px` / `232.3px` | `false` |
| `#status-filter` | `All statuses (8)` | `265px` / `101.9px` | `314px` / `101.9px` | `318px` / `101.9px` | `false` |
| `#position-filter` | `All positions` | `265px` / `86.4px` | `314px` / `86.4px` | `318px` / `86.4px` | `false` |
| `#application-sort` | `Newest submission` | `265px` / `135.6px` | `314px` / `135.6px` | `318px` / `135.6px` | `false` |

### 3.3 `schedule.html` (`.schedule-page`)

- **Fix applied in `styles.css`**:
  - At `768px` (`@media (min-width: 48rem)`): `.schedule-page .parameters-grid` places `.form-field:nth-child(3)` (`#slot-duration`), `.form-field:nth-child(4)` (`#active-rooms`), and `.form-field:nth-child(5)` (`#assigned-panelists`) across the full row (`grid-column: 1 / -1`), and `.schedule-page .toolbar-filters` stacks in 1 full-width column (`grid-template-columns: minmax(0, 1fr)`).
  - At `1280px` (`@media (min-width: 80rem)`): `.schedule-page .parameters-grid` uses a 3-column grid where `#assigned-panelists` spans 2 columns (`grid-column: span 2`), and `.schedule-page .toolbar-filters` uses `grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr)`.
  - At `<= 48rem`: `.schedule-page .form-control` uses `padding-inline: var(--space-2); font-size: 0.875rem;`, and `#assigned-panelists` also displays the full panelist list (`Nguyễn Thảo Vy, Phạm Minh Đức, Võ Hoàng Nam`) in its wrapping `.form-helper` caption.

| Control ID | Selected Option / Value | `360px` (`availW` / `textW`) | `768px` (`availW` / `textW`) | `1280px` (`availW` / `textW`) | `scrollWidth > clientWidth` |
| --- | --- | --- | --- | --- | --- |
| `#target-date` | `2026-11-05` | `261px` / `71.6px` | `310px` / `71.6px` | `358px` / `81.8px` | `false` |
| `#time-window` | `09:00 AM – 12:00 PM` | `261px` / `130.8px` | `310px` / `130.8px` | `358px` / `149.5px` | `false` |
| `#slot-duration` | `20 min per session` | `261px` / `115.0px` | `653px` / `115.0px` | `358px` / `131.5px` | `false` |
| `#active-rooms` | `3 Rooms: Room A, Room B, Room C` | `261px` / `220.9px` | `653px` / `220.9px` | `358px` / `252.4px` | `false` |
| `#assigned-panelists` | `3 Panelists: Nguyễn Thảo Vy, Phạm Minh Đức, Võ Hoàng Nam` | `261px` (full-row + wrapping `.form-helper`) | `653px` / `381.2px` | `757px` / `435.7px` | `false` |
| `#search-schedule` | `e.g., Lê Thu Hà, Nguyễn Thảo Vy, Room A...` | `245px` (placeholder) | `637px` / `264.9px` | `473px` / `302.7px` | `false` |
| `#filter-status` | `All Slot Statuses (8)` | `261px` / `117.8px` | `653px` / `117.8px` | `323px` / `134.6px` | `false` |

---

## 4. Console Expressions Used for Manual & Automated Verification

Run in Chrome DevTools Console at `360px`, `768px`, and `1280px` with `Disable JavaScript` checked:

```js
// 1. Page-level horizontal scroll check (must return false)
document.documentElement.scrollWidth > document.documentElement.clientWidth

// 2. Overflowing elements outside .table-scroll-wrapper (must return [])
[...document.querySelectorAll('body *')].filter(
  e => !e.closest('.table-wrapper, .table-scroll-wrapper') &&
       e.getBoundingClientRect().right > document.documentElement.clientWidth
)

// 3. Standalone button/link tap-target height check at 360px (must return [])
[...document.querySelectorAll('button, a[href]')].filter(
  e => e.offsetParent !== null &&
       !e.getAttribute('href')?.startsWith('mailto:') &&
       e.getBoundingClientRect().height < 44
)

// 4. Input/select scrollWidth check (must return [])
[...document.querySelectorAll('input, select')].filter(
  e => e.scrollWidth > e.clientWidth
)
```
