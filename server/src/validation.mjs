export const isObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

export function requiredText(fields, source, key, max, prefix = "") {
  const value = source?.[key];
  if (
    typeof value !== "string" ||
    !value.trim() ||
    value.trim().length > max ||
    value.includes("\u0000") ||
    !value.isWellFormed()
  ) {
    fields[prefix + key] = `Enter 1–${max} characters.`;
  }
}

export function isDate(value) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value < "0001-01-01" ||
    value >= "9999-12-31"
  )
    return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}
