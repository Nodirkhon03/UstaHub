export const uzbekPhoneDisplayRegex = /^\+998 \d{2} \d{3} \d{2} \d{2}$/;
export const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const passwordUppercaseRegex = /[A-Z]/;
export const passwordLowercaseRegex = /[a-z]/;
export const passwordNumberRegex = /\d/;
export const nameRegex = /^[A-Za-zА-Яа-яЁёЎўҚқҒғҲҳ\s]+$/u;

export function formatUzbekPhone(input: string) {
  let digits = input.replace(/\D/g, '');

  if (digits.startsWith('998')) {
    digits = digits.slice(3);
  }

  if (digits.startsWith('0')) {
    digits = digits.slice(1);
  }

  const rest = digits.slice(0, 9);
  const parts = [rest.slice(0, 2), rest.slice(2, 5), rest.slice(5, 7), rest.slice(7, 9)].filter(Boolean);

  return `+998${parts.length ? ` ${parts.join(' ')}` : ''}`;
}

export function toApiPhone(formattedPhone: string) {
  return formattedPhone.replace(/\s/g, '');
}

export function validateName(value: string) {
  const trimmed = value.trim();

  if (trimmed.length < 2) {
    return 'Name must be at least 2 characters';
  }

  if (!nameRegex.test(trimmed)) {
    return 'Use letters only';
  }

  return null;
}

export function validateEmail(value: string) {
  if (!emailRegex.test(value.trim().toLowerCase())) {
    return 'Enter a valid email address';
  }

  return null;
}

export function validateUzbekPhone(value: string) {
  if (!uzbekPhoneDisplayRegex.test(value)) {
    return 'Use +998 XX XXX XX XX';
  }

  return null;
}

export function getPasswordChecks(value: string) {
  return {
    minLength: value.length >= 8,
    uppercase: passwordUppercaseRegex.test(value),
    lowercase: passwordLowercaseRegex.test(value),
    number: passwordNumberRegex.test(value),
  };
}

export function validatePassword(value: string) {
  const checks = getPasswordChecks(value);

  if (!checks.minLength) {
    return 'Password too short';
  }

  if (!checks.uppercase || !checks.lowercase || !checks.number) {
    return 'Use uppercase, lowercase, and a number';
  }

  return null;
}

export function getPasswordStrength(value: string) {
  const checks = getPasswordChecks(value);
  const score = Object.values(checks).filter(Boolean).length;

  if (score <= 1) {
    return { label: 'Weak', progress: 0.25 };
  }

  if (score <= 3) {
    return { label: 'Medium', progress: 0.65 };
  }

  return { label: 'Strong', progress: 1 };
}
