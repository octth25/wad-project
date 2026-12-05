import { invalid } from "../middleware/errors.mjs";
import { isDate, requiredText } from "../validation.mjs";
import { campaignId, club } from "./campaign-state.mjs";

function validateId(fields, key, id, used) {
  if (typeof id !== "string" || !/^[a-z0-9-]{1,40}$/.test(id) || used.has(id)) {
    fields[key] = "Use a unique ID of 1–40 lowercase letters, digits or hyphens.";
  }
  used.add(id);
}

function validatePositions(fields, positions, key, positionIds) {
  if (!Array.isArray(positions) || !positions.length || positions.length > 30) {
    fields[key] = "Add 1–30 positions.";
    return;
  }
  positions.forEach((position, index) => {
    const prefix = `${key}.${index}.`;
    validateId(fields, `${prefix}id`, position?.id, positionIds);
    requiredText(fields, position, "title", 120, prefix);
    requiredText(fields, position, "description", 2000, prefix);
    requiredText(fields, position, "requirements", 2000, prefix);
    if (!Number.isInteger(position?.quota) || position.quota < 1 || position.quota > 500) {
      fields[`${prefix}quota`] = "Use a whole number from 1 to 500.";
    }
  });
}

export function buildDraft(body) {
  const { title, description, instructions, opensOn, closesOn, departments } = body;
  const fields = {};
  requiredText(fields, body, "title", 120);
  requiredText(fields, body, "description", 2000);
  requiredText(fields, body, "instructions", 2000);
  if (!isDate(opensOn)) fields.opensOn = "Use a valid opening date.";
  if (!isDate(closesOn)) fields.closesOn = "Use a valid closing date.";
  else if (isDate(opensOn) && opensOn > closesOn)
    fields.closesOn = "Close on or after the opening date.";
  if (!Array.isArray(departments) || !departments.length || departments.length > 30) {
    fields.departments = "Add 1–30 departments.";
  } else {
    const departmentIds = new Set();
    const positionIds = new Set();
    departments.forEach((department, index) => {
      const prefix = `departments.${index}.`;
      validateId(fields, `${prefix}id`, department?.id, departmentIds);
      requiredText(fields, department, "name", 120, prefix);
      validatePositions(fields, department?.positions, `${prefix}positions`, positionIds);
    });
  }
  invalid(fields);
  return {
    id: campaignId,
    club,
    title: title.trim(),
    description: description.trim(),
    instructions: instructions.trim(),
    opensOn,
    closesOn,
    status: "Draft",
    departments: departments.map(({ id, name, positions }) => ({
      id,
      name: name.trim(),
      positions: positions.map(({ id, title, description, requirements, quota }) => ({
        id,
        title: title.trim(),
        description: description.trim(),
        requirements: requirements.trim(),
        quota,
      })),
    })),
  };
}
