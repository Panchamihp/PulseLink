// Server-side validators (same rules as the frontend). Each function returns '' when valid, or an error message.

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const TEXT_REGEX = /^[A-Za-z][A-Za-z .'-]*$/;

const TYPO_DOMAINS = {
  'gamil.com': 'gmail.com', 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com',
  'gmail.con': 'gmail.com', 'gmail.co': 'gmail.com', 'gmaill.com': 'gmail.com',
  'yahooo.com': 'yahoo.com', 'yaho.com': 'yahoo.com', 'hotmial.com': 'hotmail.com',
  'outlok.com': 'outlook.com'
};

function validateEmail(value = '') {
  const email = value.trim();
  if (!email) return 'Email is required.';
  const parts = email.split('@');
  if (parts.length < 2) return 'Email must contain "@" (example: name@gmail.com).';
  if (parts.length > 2 || !parts[0] || !parts[1]) {
    return 'Email must have text before and after a single "@" (example: name@gmail.com).';
  }
  if (!parts[1].includes('.')) {
    return `Email domain "${parts[1]}" is incomplete. It needs an ending such as ".com" (example: name@gmail.com).`;
  }
  if (!EMAIL_REGEX.test(email)) return 'Enter a valid email address (example: name@gmail.com).';
  const fix = TYPO_DOMAINS[parts[1].toLowerCase()];
  if (fix) return `Did you mean ${parts[0]}@${fix}?`;
  return '';
}

function validatePassword(value = '') {
  if (!value) return 'Password is required.';
  const missing = [];
  if (value.length < 8) missing.push('at least 8 characters');
  if (!/[A-Z]/.test(value)) missing.push('an uppercase letter (A-Z)');
  if (!/[a-z]/.test(value)) missing.push('a lowercase letter (a-z)');
  if (!/[0-9]/.test(value)) missing.push('a number (0-9)');
  if (!/[^A-Za-z0-9]/.test(value)) missing.push('a special character (@ # $ % ! etc.)');
  if (value.length > 64) return 'Password is too long (maximum 64 characters).';
  if (missing.length) return `Weak password. It needs: ${missing.join(', ')}.`;
  return '';
}

function validatePhone(value = '') {
  const phone = value.replace(/[\s-]/g, '');
  if (!phone) return 'Phone number is required.';
  if (!/^\d+$/.test(phone)) return 'Phone number must contain digits only.';
  if (phone.length !== 10) return `Phone number must be exactly 10 digits (you entered ${phone.length}).`;
  if (!/^[6-9]/.test(phone)) return 'Mobile number must start with 6, 7, 8 or 9.';
  return '';
}

function validateContactNumber(value = '') {
  const num = value.replace(/[\s-]/g, '');
  if (!num) return 'Contact number is required.';
  if (!/^\+?\d+$/.test(num)) return 'Contact number must contain digits only.';
  const digits = num.replace('+', '');
  if (digits.length < 10 || digits.length > 13) return 'Contact number must be 10 to 13 digits.';
  return '';
}

function validateName(value = '', label = 'Name') {
  const v = value.trim();
  if (!v) return `${label} is required.`;
  if (v.length < 2) return `${label} must be at least 2 characters.`;
  if (!TEXT_REGEX.test(v)) return `${label} should contain letters only (no numbers or symbols).`;
  return '';
}

function validateRequired(value = '', label = 'This field') {
  return String(value).trim() ? '' : `${label} is required.`;
}

function validateAge(value) {
  if (value === '' || value === undefined || value === null) return 'Age is required.';
  const n = Number(value);
  if (!Number.isInteger(n)) return 'Age must be a whole number.';
  if (n < 18) return 'You must be at least 18 years old to donate blood.';
  if (n > 65) return 'Donors must be 65 years old or younger.';
  return '';
}

// Remove empty messages so the result only has real errors
function onlyErrors(obj) {
  return Object.fromEntries(Object.entries(obj).filter(([, msg]) => msg));
}

function validateDonorForm(f) {
  return onlyErrors({
    full_name: validateName(f.full_name, 'Full name'),
    email: validateEmail(f.email),
    password: validatePassword(f.password),
    phone: validatePhone(f.phone),
    blood_group: validateRequired(f.blood_group, 'Blood group'),
    age: validateAge(f.age),
    city: validateName(f.city, 'City'),
    state: validateName(f.state, 'State')
  });
}

function validateHospitalForm(f) {
  const nameErr = validateRequired(f.hospital_name, 'Hospital name') ||
    (f.hospital_name.trim().length < 3 ? 'Hospital name must be at least 3 characters.' : '');
  return onlyErrors({
    hospital_name: nameErr,
    email: validateEmail(f.email),
    password: validatePassword(f.password),
    contact_number: validateContactNumber(f.contact_number),
    city: validateName(f.city, 'City'),
    state: validateName(f.state, 'State')
  });
}

module.exports = { validateEmail, validatePassword, validatePhone, validateContactNumber, validateName, validateRequired, validateAge, onlyErrors, validateDonorForm, validateHospitalForm };
