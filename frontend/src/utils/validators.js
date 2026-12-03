const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UPPERCASE_REGEX = /[A-Z]/;
const SPECIAL_CHAR_REGEX = /[^A-Za-z0-9]/;

export function validateName(name) {
  const trimmed = (name || '').trim();
  if (trimmed.length < 20 || trimmed.length > 60) {
    return 'Name must be between 20 and 60 characters.';
  }
  return '';
}

export function validateEmail(email) {
  const trimmed = (email || '').trim();
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return '';
}

export function validateAddress(address) {
  const trimmed = (address || '').trim();
  if (!trimmed) return 'Address is required.';
  if (trimmed.length > 400) {
    return 'Address must not exceed 400 characters.';
  }
  return '';
}

export function validatePassword(password) {
  const val = password || '';
  if (val.length < 8 || val.length > 16) {
    return 'Password must be 8–16 characters long.';
  }
  if (!UPPERCASE_REGEX.test(val)) {
    return 'Password must include at least one uppercase letter.';
  }
  if (!SPECIAL_CHAR_REGEX.test(val)) {
    return 'Password must include at least one special character.';
  }
  return '';
}
