const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UPPERCASE_REGEX = /[A-Z]/;
const SPECIAL_CHAR_REGEX = /[^A-Za-z0-9]/;

export function validateName(name) {
  if (typeof name !== 'string') return 'Name is required.';
  const trimmed = name.trim();
  if (trimmed.length < 20 || trimmed.length > 60) {
    return 'Name must be between 20 and 60 characters.';
  }
  return null;
}

export function validateEmail(email) {
  if (typeof email !== 'string') return 'Email is required.';
  const trimmed = email.trim();
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return null;
}

export function validateAddress(address) {
  if (typeof address !== 'string') return 'Address is required.';
  const trimmed = address.trim();
  if (trimmed.length === 0) return 'Address is required.';
  if (trimmed.length > 400) {
    return 'Address must not exceed 400 characters.';
  }
  return null;
}

export function validatePassword(password) {
  if (typeof password !== 'string') return 'Password is required.';
  if (password.length < 8 || password.length > 16) {
    return 'Password must be between 8 and 16 characters.';
  }
  if (!UPPERCASE_REGEX.test(password)) {
    return 'Password must include at least one uppercase letter.';
  }
  if (!SPECIAL_CHAR_REGEX.test(password)) {
    return 'Password must include at least one special character.';
  }
  return null;
}

export function validateRating(rating) {
  const num = Number(rating);
  if (!Number.isInteger(num) || num < 1 || num > 5) {
    return 'Rating must be an integer between 1 and 5.';
  }
  return null;
}

export function collectValidationErrors(checks) {
  const errors = {};
  for (const [field, error] of Object.entries(checks)) {
    if (error) errors[field] = error;
  }
  return Object.keys(errors).length > 0 ? errors : null;
}

/**
 * Resolves a safe SQL ORDER BY clause from an allow-listed column map.
 */
export function buildOrderClause(sortBy, sortOrder, allowedColumns, defaultColumn) {
  const column = allowedColumns[sortBy] || defaultColumn;
  const direction = sortOrder?.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  return `${column} ${direction}`;
}
