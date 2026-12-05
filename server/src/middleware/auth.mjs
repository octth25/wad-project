import jwt from "jsonwebtoken";
import { HttpError } from "./errors.mjs";

const algorithm = "HS256";
const roles = ["Executive", "Applicant", "Interviewer"];

export function issueToken(user, config) {
  return jwt.sign({ role: user.role }, config.jwtSecret, {
    algorithm,
    subject: user.id,
    expiresIn: "24h",
  });
}

export function createAuth({ pool, config }) {
  async function authenticate(req, _res, next) {
    const bearer = /^Bearer (\S+)$/i.exec(req.get("Authorization") ?? "");
    if (!bearer) throw new HttpError(401, "UNAUTHENTICATED", "Please sign in.");
    const invalid = () => new HttpError(401, "UNAUTHENTICATED", "The sign-in token is invalid.");
    let claims;
    try {
      claims = jwt.verify(bearer[1], config.jwtSecret, { algorithms: [algorithm] });
    } catch {
      throw invalid();
    }
    if (
      typeof claims.sub !== "string" ||
      !roles.includes(claims.role) ||
      !Number.isInteger(claims.exp)
    )
      throw invalid();
    const {
      rows: [user],
    } = await pool.query("SELECT id, name, email, role FROM users WHERE id = $1", [claims.sub]);
    if (!user || user.role !== claims.role) throw invalid();
    req.user = user;
    next();
  }

  function requireRole(...allowed) {
    return [
      authenticate,
      (req, _res, next) => {
        if (!allowed.includes(req.user.role))
          throw new HttpError(403, "FORBIDDEN", "You do not have permission to do that.");
        next();
      },
    ];
  }

  return { authenticate, requireRole };
}
