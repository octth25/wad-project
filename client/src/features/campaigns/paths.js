export const applicationRoutePath = "/positions/:positionId/apply";

export function applyPath(positionId) {
  return `/positions/${encodeURIComponent(positionId)}/apply`;
}
