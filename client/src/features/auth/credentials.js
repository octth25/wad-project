export function validateCredentials({ email, password }, emailTypeMismatch = false) {
  const errors = {};
  if (!email) errors.email = "Nhập địa chỉ email.";
  else if (email.length > 254 || emailTypeMismatch)
    errors.email = "Nhập địa chỉ email hợp lệ, tối đa 254 ký tự.";
  if (!password) errors.password = "Nhập mật khẩu.";
  else if (password.length > 128) errors.password = "Mật khẩu tối đa 128 ký tự.";
  return errors;
}
