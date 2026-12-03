import { readFile, realpath } from "node:fs/promises";
import { isAbsolute, relative, resolve, sep } from "node:path";

const ownedKey = /^(?:[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}|seed\/[a-z\d-]+\/A\d+)\.pdf$/;

export function publicCvFilename(name) {
  if (typeof name !== "string" || name.length > 120 || !name.isWellFormed()) return "cv.pdf";
  const filename = name.replace(/[\\/\p{Cc}]/gu, "_").trim();
  return filename && /\.pdf$/iu.test(filename) ? filename : "cv.pdf";
}

function requireInside(root, file) {
  const location = relative(root, file);
  if (!location || isAbsolute(location) || location === ".." || location.startsWith(`..${sep}`)) {
    throw new Error("Invalid private CV storage location.");
  }
}

export async function readPrivateCv(uploadDir, storageKey) {
  if (typeof storageKey !== "string" || !ownedKey.test(storageKey) || isAbsolute(storageKey)) {
    throw new Error("Invalid private CV storage key.");
  }
  const root = await realpath(uploadDir);
  const candidate = resolve(root, storageKey);
  requireInside(root, candidate);
  const file = await realpath(candidate);
  requireInside(root, file);
  return readFile(file);
}
