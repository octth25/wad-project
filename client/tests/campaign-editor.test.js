import assert from "node:assert/strict";
import { test } from "node:test";
import { toCampaignDraft, validateCampaign } from "../src/features/campaigns/campaignForm.js";

const position = {
  id: null,
  title: "Content",
  description: "Write",
  requirements: "Vietnamese",
  quota: "2",
};
const form = {
  title: "Tuyển thành viên",
  description: "Hoạt động sinh viên",
  instructions: "Nộp CV",
  opensOn: "2026-10-15",
  closesOn: "2026-10-30",
  departments: [{ id: null, name: "Điều phối", positions: [position, { ...position }] }],
};

test("campaign validation connects invalid dates and quotas to the displayed field paths", () => {
  const broken = structuredClone(form);
  broken.opensOn = "2026-02-30";
  broken.closesOn = "2026-11-05";
  broken.departments[0].positions[0].quota = "0";
  broken.departments[0].positions[1].requirements = "  ";
  assert.deepEqual(Object.keys(validateCampaign(broken, "2026-11-05")).sort(), [
    "closesOn",
    "departments.0.positions.0.quota",
    "departments.0.positions.1.requirements",
    "opensOn",
  ]);
  assert.deepEqual(validateCampaign(form, "2026-11-05"), {});
});

test("building a draft keeps saved position IDs and avoids recycling published IDs", () => {
  const editing = structuredClone(form);
  editing.departments[0].positions[0].id = "formerly-named";
  const published = { departments: [{ id: "old", positions: [{ id: "content" }] }] };
  const draft = toCampaignDraft(editing, published);
  assert.equal(draft.departments[0].id, "dieu-phoi");
  assert.deepEqual(
    draft.departments[0].positions.map(({ id }) => id),
    ["formerly-named", "content-2"],
  );
  assert.equal(draft.departments[0].positions[1].quota, 2);
  assert.equal(toCampaignDraft(form).departments[0].positions[0].id, "content");
});
