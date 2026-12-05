import { resolve } from "node:path";
import { loadEnvFile } from "node:process";
import { fileURLToPath } from "node:url";
import { isDate } from "./validation.mjs";

const serverDirectory = fileURLToPath(new URL("../", import.meta.url));

export function readConfig(env) {
  const port = env.PORT ?? "3001";
  const today = env.APP_TODAY ?? "2026-10-16";
  const demo = env.DEMO_ADVANCE_ENABLED ?? "true";
  if (!env.JWT_SECRET || !env.JWT_SECRET.trim()) {
    throw new Error("JWT_SECRET is required.");
  }
  if (!/^postgres(?:ql)?:\/\//.test(env.DATABASE_URL ?? "")) {
    throw new Error("DATABASE_URL must be a PostgreSQL connection URL.");
  }
  if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535)
    throw new Error("Invalid PORT.");
  if (!isDate(today)) throw new Error("APP_TODAY must be a real YYYY-MM-DD date.");
  if (demo !== "true" && demo !== "false")
    throw new Error("DEMO_ADVANCE_ENABLED must be true or false.");
  return Object.freeze({
    port: Number(port),
    databaseUrl: env.DATABASE_URL,
    jwtSecret: env.JWT_SECRET,
    uploadDir: resolve(serverDirectory, env.UPLOAD_DIR || ".local/uploads"),
    appToday: today,
    demoAdvanceEnabled: demo === "true",
  });
}

export function loadConfig() {
  const workingDirectory = resolve(".");
  const envDirectory =
    workingDirectory === resolve(serverDirectory, "..") ? serverDirectory : workingDirectory;
  try {
    loadEnvFile(resolve(envDirectory, ".env"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  return readConfig(process.env);
}
