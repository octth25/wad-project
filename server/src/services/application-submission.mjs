import { invalid } from "../middleware/errors.mjs";
import { requiredText } from "../validation.mjs";

const maxPdfBytes = 5 * 1024 * 1024;
const maxBase64Length = 4 * Math.ceil(maxPdfBytes / 3);

export function validateSubmission(body, user, windows) {
  const knownWindows = new Set(windows.map(({ id }) => id));
  const { student, motivation, availabilityIds, cv } = body;
  const fields = {};
  requiredText(fields, student, "name", 120, "student.");
  requiredText(fields, student, "studentId", 30, "student.");
  if (typeof student?.email !== "string" || student.email.trim().toLowerCase() !== user.email) {
    fields["student.email"] = "Use the signed-in email address.";
  }
  if (
    typeof motivation !== "string" ||
    !motivation.trim() ||
    !motivation.isWellFormed() ||
    motivation.includes("\u0000") ||
    motivation.trim().split(/\s+/u).length > 300
  ) {
    fields.motivation = "Enter a motivation statement of 1–300 words.";
  }
  if (
    !Array.isArray(availabilityIds) ||
    !availabilityIds.length ||
    new Set(availabilityIds).size !== availabilityIds.length ||
    !availabilityIds.every((id) => knownWindows.has(id))
  ) {
    fields.availabilityIds = "Choose one or more distinct club windows.";
  }
  const cvName = typeof cv?.name === "string" ? cv.name.split(/[\\/]/u).at(-1).trim() : "";
  if (
    typeof cv?.name !== "string" ||
    !cvName ||
    cv.name.trim().length > 120 ||
    // eslint-disable-next-line no-control-regex -- Reject ASCII control characters in CV filenames.
    /[\u0000-\u001f\u007f]/u.test(cv.name) ||
    !cv.name.isWellFormed()
  ) {
    fields["cv.name"] = "Use a PDF filename up to 120 characters.";
  }
  if (cv?.mediaType !== "application/pdf") fields["cv.mediaType"] = "Upload a PDF.";
  let bytes;
  if (
    typeof cv?.base64 !== "string" ||
    cv.base64.length < 8 ||
    cv.base64.length > maxBase64Length
  ) {
    fields["cv.base64"] = "Upload a PDF up to 5 MiB.";
  } else {
    bytes = Buffer.from(cv.base64, "base64");
    if (
      bytes.length > maxPdfBytes ||
      bytes.toString("base64") !== cv.base64 ||
      !bytes.subarray(0, 5).equals(Buffer.from("%PDF-"))
    ) {
      fields["cv.base64"] = "Upload valid base64 PDF data up to 5 MiB.";
    }
  }
  invalid(fields);
  const suffix = /\.pdf$/iu.test(cvName) ? "" : ".pdf";
  let publicName = cvName.slice(0, 120 - suffix.length);
  // A shortened label must not end in half of a valid Unicode character.
  if (!publicName.isWellFormed()) publicName = publicName.slice(0, -1);
  return {
    student: { name: student.name.trim(), studentId: student.studentId.trim(), email: user.email },
    motivation: motivation.trim(),
    availabilityIds,
    cv: { name: publicName + suffix, mediaType: cv.mediaType, bytes },
  };
}
