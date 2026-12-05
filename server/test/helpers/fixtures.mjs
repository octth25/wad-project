import { seed } from "../../db/seed.mjs";

export const demoPassword = "wad-hcmus2026";
export const demoEmails = {
  exec: "executive@example.test",
  studentA: "student-a@example.test",
  studentB: "student-b@example.test",
  interviewer: "interviewer-content@example.test",
  communicationsInterviewer: "interviewer-comms@example.test",
};

export function login(request, email = demoEmails.exec, password = demoPassword) {
  return request("/auth/login", { method: "POST", body: { email, password } });
}

export async function signedIn(request, email) {
  const response = await login(request, email);
  // Keep feature assertions focused on their own endpoint even in the pre-auth red checkpoint.
  return response.data.token ?? "missing-auth-implementation";
}

export function seeded({ profile = "standard", ...options } = {}) {
  return async ({ pool, config }) => {
    await seed(pool, config, { profile });
    return options;
  };
}
