# Application Review verification record

Date: 2026-11-07 (Asia/Saigon)

## HTML validation

- Validator: official W3C Nu HTML Checker, `https://validator.w3.org/nu/`
- Checker version: 26.11.5
- File submitted: root `review.html`
- Result: **0 errors, 0 warnings** (`messages: []`).
- Initial run reported five warnings because the five statistic cards used `<article>` without headings. They were changed to `<div>` cards, then the checker was run again and returned no messages.

## Browser rendering

- Browser: Chromium 155.0.8059.79, controlled with the installed Playwright package.
- JavaScript: disabled in each browser context.
- Served locally over `127.0.0.1`; the page and `styles.css` both returned HTTP 200.
- Screenshots are full-page captures from those actual renders:
  - `screenshots/review-360.png` — 360 × 4081 px
  - `screenshots/review-768.png` — 768 × 3012 px
  - `screenshots/review-1280.png` — 1280 × 1806 px

| Viewport | Document client / scroll width | List and detail layout | Rows and status totals | Overflow/clipping check |
|---:|---:|---|---|---|
| 360 px | 360 / 360 px | Stacked, list then details | 8 rows; 3 shortlisted, 2 rejected, 3 awaiting review | No page-edge overflow nodes or measured text clipping |
| 768 px | 768 / 768 px | Stacked, list then details | 8 rows; 3 shortlisted, 2 rejected, 3 awaiting review | No page-edge overflow nodes or measured text clipping |
| 1280 px | 1280 / 1280 px | Side by side | 8 rows; 3 shortlisted, 2 rejected, 3 awaiting review | No page-edge overflow nodes or measured text clipping |

The page has no tables, so table-header and table-scroll behavior are not applicable. A first 1280px render showed that four toolbar columns clipped long select text; the toolbar was changed to two columns, rerendered, and the final screenshot shows the complete selected labels. Long Vietnamese names and position titles were visually inspected in the final captures and did not clip.

## Accessibility and static checks

- Playwright keyboarded through all 12 enabled tab stops at each width. Navigation, search/filter/sort controls, email link, and notes textarea received focus in document order. The measured focus outline was `3px solid`. Disabled export, pagination, and decision buttons were skipped.
- All 17 standalone links, buttons, inputs, and selects measured at least 44px high at each width. No table is present.
- HTML parsing found one `h1`, subsequent `h2`/`h3` headings in order, five associated labels, no duplicate IDs, and no script elements.
- CSS source check found all page-specific selectors scoped under `.review-page`.
- Contrast ratios calculated from the current fallback colors include body text/page 17.06:1, muted text/white 7.58:1, primary button 6.70:1, and shortlisted/rejected/awaiting badges 8.30:1, 8.20:1, and 8.75:1 respectively. These are color-pair calculations, not an assistive-technology audit.

## Not verified

- Navigation to `index.html` and `schedule.html` cannot be verified in this checkout because both local files are missing.
- Screen-reader output, real mobile devices, and the integrated result after merging teammate stylesheets were not tested.
- The full three-screen workflow, cross-screen campaign consistency, and scheduling assignments remain unverified due to the integration conflicts listed in `PROTOTYPE.md`.
