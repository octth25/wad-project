# C3 campaign editor checks

November 26, 2026. Node.js v24.21.0, Vite 7.3.8 and headless Chrome. The browser used only the local Vite preview origin.

| Check | Observed outcome |
|---|---|
| Client tests and build | 10/10 tests passed. Vite production build succeeded. |
| First publication | Chrome opened the empty first-run state, filled campaign details, added and removed departments and positions, saved a draft, reloaded it, previewed it privately and published it. The public visitor view changed from no campaign to the published campaign. |
| Form errors and pending state | Chrome checked required fields, interview-date validation and the correct quota controls. A browser test response with HTTP 400 and a dotted field path marked the correct row and retained the typed title. Two immediate Save submits generated one PUT. |
| Demo clock and read-only | The browser advanced to closed and verified that the Apply links disappeared. The test created A01/A02 and confirmed the schedule via the API on the same mock process. After reload, the editor was read-only and the clock still advanced to the post-interview stage. |
| Mock modes | Chrome checked normal and slow, restored from an error using Retry after switching the mock back to normal, and opened the empty departments in empty mode. |
| Responsive and accessible | The editor passed overflow, target-size, label, landmark and single-H1 checks at 360, 768 and 1280 px. The Chrome accessibility tree exposed the campaign title textbox. Full-page captures are in `screenshots/pa3/phuc/`. |
| HTML validation | [Nu Html Checker](https://validator.github.io/validator/) CLI 26.11.26 (faec138) returned zero errors and warnings for the unpublished public view, editor, preview and read-only editor. |

The default seeded run answered 46/46 examples across 30/30 endpoints with 0 FAIL lines in the original checker. See [checker results](c3-contract-normal.json). The PDF and CSV notes refer to the non-JSON response bodies.

The Node mock suite passed 3/3 scenarios, including the first-run recruitment flow from no campaign to published results on A01 and A02 in the same server process. The browser walkthrough of C4–C11 depends on those feature integrations.
