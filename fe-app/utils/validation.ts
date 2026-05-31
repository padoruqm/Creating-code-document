/**
 * Kiểm tra email hợp lệ
 */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Kiểm tra độ mạnh mật khẩu theo rule của BE:
 * ≥8 ký tự, có chữ hoa + thường + số + ký tự đặc biệt, không có khoảng trắng
 */
export function isStrongPassword(password: string): boolean {
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s])[^\s]{8,}$/.test(password);
}

export function getPasswordStrength(password: string): 'weak' | 'medium' | 'strong' {
  if (!password) return 'weak';
  let score = 0;
  if (password.length >= 8)          score++;
  if (/[a-z]/.test(password))        score++;
  if (/[A-Z]/.test(password))        score++;
  if (/\d/.test(password))           score++;
  if (/[^\w\s]/.test(password))      score++;
  if (score <= 2) return 'weak';
  if (score <= 3) return 'medium';
  return 'strong';
}

/**
 * Kiểm tra username: 4–50 ký tự, chỉ chữ cái/số/gạch dưới
 */
export function isValidUsername(username: string): boolean {
  return /^[a-zA-Z0-9_]{4,50}$/.test(username);
}
