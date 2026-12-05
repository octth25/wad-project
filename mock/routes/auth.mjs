import { fail, invalid, ok, route } from "../lib/http.mjs";
import { allRoles } from "../lib/state.mjs";
import { requiredText } from "../lib/validation.mjs";

function tokenFor(user) {
  return `clubflow-demo-${user.id}`;
}

function publicUser({ id, name, email, role }) {
  return { id, name, email, role };
}

export function authenticatedUser(state, auth) {
  const matches = /^Bearer (\S+)$/i.exec(auth ?? "");
  if (!matches) fail(401, "UNAUTHENTICATED", "Please sign in.");
  const user = state.accounts.find((candidate) => tokenFor(candidate) === matches[1]);
  if (!user) fail(401, "UNAUTHENTICATED", "The sign-in token is invalid.");
  return user;
}

function signIn({ state, body }) {
  const fields = {};
  requiredText(fields, body, "email", 254);
  if (typeof body.password !== "string" || !body.password || body.password.length > 128) {
    fields.password = "Enter a password with 1–128 characters.";
  }
  invalid(fields);
  const email = body.email.trim().toLowerCase();
  const user = state.accounts.find(
    (account) => account.email === email && account.password === body.password,
  );
  if (!user) fail(401, "INVALID_CREDENTIALS", "Check the email and password.");
  return ok({ token: tokenFor(user), user: publicUser(user) });
}

export const routes = [
  route("POST", "/auth/login", null, signIn),
  route("GET", "/auth/me", allRoles, ({ user }) => ok({ user: publicUser(user) })),
];
