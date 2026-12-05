import { randomUUID } from "node:crypto";
import { mkdir, open, realpath, unlink } from "node:fs/promises";
import { basename, dirname, isAbsolute, join, relative, sep } from "node:path";

const ownedKey = /^(?:[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}|seed\/[a-z\d-]+\/A\d+)\.pdf$/;

export function createSeedFiles(uploadDir) {
  const written = [];

  async function write(bytes) {
    await mkdir(uploadDir, { recursive: true, mode: 0o700 });
    const key = `${randomUUID()}.pdf`;
    const file = await open(join(uploadDir, key), "wx", 0o600);
    written.push(key);
    try {
      await file.writeFile(bytes);
    } finally {
      await file.close();
    }
    return key;
  }

  async function discardUnreferenced(pool, keys) {
    if (!keys.length) return;
    // A lost COMMIT reply can hide a successful transaction. Never unlink a referenced file.
    let kept;
    let root;
    try {
      const { rows } = await pool.query(
        "SELECT storage_key FROM application_cvs WHERE storage_key = ANY($1::text[])",
        [keys],
      );
      kept = new Set(rows.map(({ storage_key: key }) => key));
      root = await realpath(uploadDir);
    } catch (error) {
      if (error.code !== "ENOENT") console.error("Could not verify seed CV cleanup.");
      return;
    }
    for (const key of keys) {
      if (kept.has(key) || !ownedKey.test(key)) continue;
      try {
        const file = join(root, key);
        const parent = await realpath(dirname(file));
        const location = relative(root, parent);
        if (isAbsolute(location) || location === ".." || location.startsWith(`..${sep}`)) continue;
        await unlink(join(parent, basename(file)));
      } catch (error) {
        if (error.code !== "ENOENT") console.error("Could not remove an unreferenced seed CV.");
      }
    }
  }

  return { write, written, discardUnreferenced };
}
