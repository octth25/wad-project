export class HttpError extends Error {
  constructor(status, code, message, fields = {}, details = {}) {
    super(message);
    Object.assign(this, { status, code, fields, details });
  }
}

export function invalid(fields) {
  if (Object.keys(fields).length) {
    throw new HttpError(400, "VALIDATION_ERROR", "Check the submitted fields.", fields);
  }
}

export function notFound(_req, _res, next) {
  next(new HttpError(404, "ROUTE_NOT_FOUND", "There is no matching API route."));
}

export function serializeError(error, _req, res, next) {
  if (res.headersSent) return next(error);
  let failure = error;
  if (!(error instanceof HttpError)) {
    if (error.type === "entity.too.large") {
      failure = new HttpError(413, "PAYLOAD_TOO_LARGE", "The request body is too large.");
    } else if (
      error.type === "entity.parse.failed" ||
      error.type === "request.size.invalid" ||
      error.type === "encoding.unsupported" ||
      error.type === "charset.unsupported"
    ) {
      failure = new HttpError(400, "VALIDATION_ERROR", "Check the submitted fields.", {
        body: "Use a valid JSON object.",
      });
    } else if (error instanceof URIError && error.status === 400) {
      failure = new HttpError(400, "INVALID_PATH", "Use a valid URL path.");
    } else {
      failure = new HttpError(500, "INTERNAL_ERROR", "The server could not complete the request.");
    }
  }
  const { status, code, message, fields, details } = failure;
  return res.status(status).json({ error: { ...details, code, message, fields } });
}
