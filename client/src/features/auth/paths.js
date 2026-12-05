export const roleHome = Object.freeze({
  Executive: "/executive",
  Applicant: "/applicant",
  Interviewer: "/interviewer",
});

export function getReturnPath(path) {
  // eslint-disable-next-line no-control-regex -- Reject ASCII control characters before URL parsing.
  if (typeof path !== "string" || !/^\/(?!\/)/.test(path) || /[\\\u0000-\u001f]/u.test(path))
    return null;
  const url = new URL(path, "https://clubflow.invalid");
  if (
    url.origin !== "https://clubflow.invalid" ||
    url.pathname.startsWith("//") ||
    /^\/login\/?$/i.test(url.pathname)
  )
    return null;
  return url.pathname + url.search + url.hash;
}
