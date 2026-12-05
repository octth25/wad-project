const pdfLimit = 5 * 1024 * 1024;

export function wordCount(value) {
  return value.trim().split(/\s+/u).filter(Boolean).length;
}

export function validateApplication({ student, motivation, availabilityIds }, file, accountEmail) {
  const fields = {};
  if (!student.name.trim() || student.name.trim().length > 120)
    fields["student.name"] = "Nhập họ và tên, tối đa 120 ký tự.";
  if (!student.studentId.trim() || student.studentId.trim().length > 30)
    fields["student.studentId"] = "Nhập mã sinh viên, tối đa 30 ký tự.";
  if (student.email.trim().toLowerCase() !== accountEmail.toLowerCase()) {
    fields["student.email"] = "Dùng địa chỉ email của tài khoản đang đăng nhập.";
  }
  const words = wordCount(motivation);
  if (words < 1 || words > 300) fields.motivation = "Nhập từ 1 đến 300 từ.";
  if (!availabilityIds.length) fields.availabilityIds = "Chọn ít nhất một khung giờ.";
  if (!file?.size) fields.cv = "Chọn tệp CV PDF.";
  else if (file.size > pdfLimit) fields.cv = "Tệp CV phải có dung lượng tối đa 5 MiB.";
  else if (
    !/\.pdf$/iu.test(file.name.trim()) ||
    file.name.trim().length > 120 ||
    // eslint-disable-next-line no-control-regex -- Reject ASCII control characters in CV filenames.
    /[\\/\u0000-\u001f\u007f\uD800-\uDFFF]/u.test(file.name) ||
    (file.type && file.type !== "application/pdf")
  ) {
    fields.cv = "Chọn tệp PDF có tên hợp lệ, tối đa 120 ký tự.";
  }
  return fields;
}

export function fieldError(fields, name) {
  return fields[name] ?? Object.entries(fields).find(([path]) => path.startsWith(name + "."))?.[1];
}

export async function encodePdf(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const decoder = new TextDecoder("ascii");
  if (
    decoder.decode(bytes.subarray(0, 5)) !== "%PDF-" ||
    !decoder.decode(bytes.subarray(-1024)).includes("%%EOF")
  ) {
    throw new Error("Tệp đã chọn không phải là PDF hợp lệ.");
  }
  const chunks = [];
  for (let index = 0; index < bytes.length; index += 16384) {
    chunks.push(String.fromCharCode(...bytes.subarray(index, index + 16384)));
  }
  return btoa(chunks.join(""));
}
