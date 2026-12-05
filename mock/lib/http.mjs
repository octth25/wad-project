export class ApiError extends Error {
  constructor(status, code, message, fields = {}, extra = {}) {
    super(message);
    this.status = status;
    this.body = { error: { code, message, fields, ...extra } };
  }
}

export function fail(status, code, message, extra) {
  throw new ApiError(status, code, message, {}, extra);
}

export function invalid(fields) {
  if (Object.keys(fields).length) {
    throw new ApiError(400, "VALIDATION_ERROR", "Check the submitted fields.", fields);
  }
}

export function route(method, path, roles, handler) {
  return { method, path, roles, handler };
}

export function ok(body, status = 200) {
  return { status, body };
}

export function download(body, contentType, filename) {
  const safeName = filename.replace(/[^a-zA-Z0-9. -]/g, "_");
  return {
    status: 200,
    type: contentType,
    disposition: `attachment; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(filename).replace(/[!'()*]/g, (char) => "%" + char.charCodeAt(0).toString(16).toUpperCase())}`,
    body,
  };
}

export function csv(headers, rows, filename) {
  return {
    ...download(undefined, "text/csv; charset=utf-8", filename),
    csv: { headers, rows },
  };
}

function csvCell(value) {
  let text = String(value ?? "");
  if (/^[\s]*[=+\-@]/u.test(text) || /^[\t\r\n]/u.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

function csvBody({ headers, rows }, empty) {
  return (
    [headers, ...(empty ? [] : rows)].map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n"
  );
}

const emptyCounts = new Set(["counts", "stats"]);
function stripLists(value, key) {
  if (Array.isArray(value)) return [];
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([name, item]) => [
        name,
        emptyCounts.has(key) || name === "total" ? 0 : stripLists(item, name),
      ]),
    );
  }
  return value;
}

export function respond(res, result, mode) {
  const { status, type = "application/json; charset=utf-8", disposition } = result;
  const empty = mode === "empty";
  let body = result.body;
  if (result.csv) body = csvBody(result.csv, empty);
  if (type.startsWith("application/json")) body = JSON.stringify(empty ? stripLists(body) : body);
  const headers = {
    "Content-Type": type,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  };
  if (disposition) headers["Content-Disposition"] = disposition;
  res.writeHead(status, headers);
  res.end(body);
}

const maxBytes = 8 * 1024 * 1024;

export async function readBody(req) {
  const tooLarge = { body: "JSON body must be at most 8 MiB." };
  if (Number(req.headers["content-length"]) > maxBytes) {
    req.resume();
    invalid(tooLarge);
  }
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size <= maxBytes) chunks.push(chunk);
  }
  if (size > maxBytes) invalid(tooLarge);
  if (!size) return {};
  if (req.headers["content-type"]?.split(";")[0].trim().toLowerCase() !== "application/json") {
    invalid({ body: "Send an application/json body." });
  }
  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    invalid({ body: "Send valid JSON." });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    invalid({ body: "Send a JSON object." });
  }
  return body;
}

export function requireUnlocked(state) {
  if (state.schedule?.confirmed)
    fail(409, "SCHEDULE_LOCKED", "The confirmed schedule is read-only.");
}
