export const decisionLabels = { Pass: "Trúng tuyển", Fail: "Không trúng tuyển" };

export function resultActions(result, choice, blocked = false) {
  const dirty = choice !== (result.decision ?? "");
  const editable = Boolean(result.assessment) && !result.publishedAt && !blocked;
  return {
    dirty,
    editable,
    canSave: editable && dirty && Object.hasOwn(decisionLabels, choice),
    canPublish: editable && !dirty && Object.hasOwn(decisionLabels, result.decision),
  };
}
