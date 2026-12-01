import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);
const keyLength = 64;
const dummySalt = Buffer.alloc(16);
const dummyKey = Buffer.alloc(keyLength);

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, keyLength);
  return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
}

export async function verifyPassword(password, hash) {
  const match = /^scrypt\$([a-f0-9]{32})\$([a-f0-9]{128})$/.exec(hash ?? "");
  const salt = match ? Buffer.from(match[1], "hex") : dummySalt;
  const expected = match ? Buffer.from(match[2], "hex") : dummyKey;
  // Unknown emails do the same KDF work as known emails with a wrong password.
  const actual = await derive(password, salt, keyLength);
  return timingSafeEqual(actual, expected) && match !== null;
}
