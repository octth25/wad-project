export const isObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);
export const isText = (value, max) =>
  typeof value === "string" && value.trim().length > 0 && value.trim().length <= max;
export const isId = (value) => typeof value === "string" && /^[a-z0-9-]{1,40}$/.test(value);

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

export const isTime = (value) =>
  typeof value === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);

export function minutes(time) {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
}

export function timeOf(mins) {
  return `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
}

export function knownIds(value, known, { min = 0 } = {}) {
  return (
    Array.isArray(value) &&
    value.length >= min &&
    value.length <= known.length &&
    value.every((id) => known.includes(id)) &&
    new Set(value).size === value.length
  );
}

export function requiredText(fields, source, key, max, prefix = "") {
  if (!isText(source?.[key], max)) fields[prefix + key] = `Enter 1–${max} characters.`;
}
