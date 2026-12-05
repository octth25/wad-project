export const maxRows = 30;

export function newDepartment() {
  return { id: null, key: crypto.randomUUID(), name: "", positions: [] };
}

export function newPosition() {
  return {
    id: null,
    key: crypto.randomUUID(),
    title: "",
    description: "",
    requirements: "",
    quota: "",
  };
}

export function fromCampaign(campaign) {
  if (!campaign)
    return {
      title: "",
      description: "",
      instructions: "",
      opensOn: "",
      closesOn: "",
      departments: [],
    };
  const { title, description, instructions, opensOn, closesOn, departments } = campaign;
  return {
    title,
    description,
    instructions,
    opensOn,
    closesOn,
    departments: departments.map((department) => ({
      ...department,
      key: department.id,
      positions: department.positions.map((position) => ({
        ...position,
        key: position.id,
        quota: String(position.quota),
      })),
    })),
  };
}

function isDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < "0001-01-01" || value >= "9999-12-31")
    return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}

function textError(errors, field, value, limit) {
  if (!value.trim()) errors[field] = "Nhập thông tin cho mục này.";
  else if (value.trim().length > limit) errors[field] = `Nhập tối đa ${limit} ký tự.`;
}

export function validateCampaign(form, interviewDate) {
  const errors = {};
  textError(errors, "title", form.title, 120);
  textError(errors, "description", form.description, 2000);
  textError(errors, "instructions", form.instructions, 2000);

  const validOpen = isDate(form.opensOn);
  if (!validOpen) errors.opensOn = "Chọn ngày mở hồ sơ hợp lệ.";
  if (!isDate(form.closesOn)) errors.closesOn = "Chọn ngày đóng hồ sơ hợp lệ.";
  else if (validOpen && form.closesOn < form.opensOn)
    errors.closesOn = "Ngày đóng hồ sơ không được trước ngày mở.";
  else if (interviewDate && form.closesOn >= interviewDate)
    errors.closesOn = "Ngày đóng hồ sơ phải trước ngày phỏng vấn.";

  if (!form.departments.length) errors.departments = "Thêm ít nhất một phòng ban.";
  form.departments.forEach((department, index) => {
    const group = `departments.${index}`;
    textError(errors, `${group}.name`, department.name, 120);
    if (!department.positions.length)
      errors[`${group}.positions`] = "Thêm ít nhất một vị trí tuyển dụng.";
    department.positions.forEach((position, index) => {
      const field = `${group}.positions.${index}`;
      textError(errors, `${field}.title`, position.title, 120);
      textError(errors, `${field}.description`, position.description, 2000);
      textError(errors, `${field}.requirements`, position.requirements, 2000);
      const quota = Number(position.quota);
      if (!Number.isInteger(quota) || quota < 1 || quota > 500)
        errors[`${field}.quota`] = "Nhập số nguyên từ 1 đến 500.";
    });
  });
  return errors;
}

function unusedId(label, fallback, reserved) {
  const slug =
    label
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{Mark}/gu, "")
      .replaceAll("đ", "d")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || fallback;
  let value = slug.slice(0, 40);
  for (let index = 2; reserved.has(value); index++) {
    const suffix = `-${index}`;
    value = slug.slice(0, 40 - suffix.length) + suffix;
  }
  reserved.add(value);
  return value;
}

export function toCampaignDraft(form, ...snapshots) {
  const existing = [form, ...snapshots].flatMap((snapshot) => snapshot?.departments ?? []);
  const departmentIds = new Set(existing.map(({ id }) => id).filter(Boolean));
  const positionIds = new Set(
    existing
      .flatMap(({ positions }) => positions)
      .map(({ id }) => id)
      .filter(Boolean),
  );
  const { title, description, instructions, opensOn, closesOn } = form;
  return {
    title: title.trim(),
    description: description.trim(),
    instructions: instructions.trim(),
    opensOn,
    closesOn,
    departments: form.departments.map(({ id, name, positions }) => ({
      id: id ?? unusedId(name, "department", departmentIds),
      name: name.trim(),
      positions: positions.map(({ id, title, quota, description, requirements }) => ({
        id: id ?? unusedId(title, "position", positionIds),
        title: title.trim(),
        quota: Number(quota),
        description: description.trim(),
        requirements: requirements.trim(),
      })),
    })),
  };
}
