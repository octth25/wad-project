import { hashPassword } from "../src/services/passwords.mjs";

// Public demo credentials for fictional accounts, matching FRONTEND.md and BACKEND.md.
const demoPassword = "wad-hcmus2026";
const accounts = [
  ["U-EXEC", "Nguyễn Minh Anh", "executive@example.test", "Executive"],
  ["U-STUDENT-A", "Nguyen Minh Student A", "student-a@example.test", "Applicant"],
  ["U-STUDENT-B", "Nguyen Minh Student B", "student-b@example.test", "Applicant"],
  ["U-CONTENT", "Trần Bảo Ngọc", "interviewer-content@example.test", "Interviewer"],
  ["U-COMMS", "Phạm Đức Tùng", "interviewer-comms@example.test", "Interviewer"],
];

export const demoAccountsSeed = {
  id: "accounts",
  async apply({ db }) {
    for (const account of accounts) {
      const hash = await hashPassword(demoPassword);
      await db.query(
        "INSERT INTO users (id, name, email, role, password_hash) VALUES ($1, $2, $3, $4, $5)",
        [...account, hash],
      );
    }
  },
};
