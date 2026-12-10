const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatInr(amount) {
  return inrFormatter.format(Number(amount) || 0);
}

export function normalizeIndianPhoneInput(raw) {
  let digits = String(raw ?? '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
}

export function isValidIndianPhone(raw) {
  const digits = normalizeIndianPhoneInput(raw);
  return /^[6-9]\d{9}$/.test(digits);
}

export function formatIndianPhoneDisplay(raw) {
  const digits = normalizeIndianPhoneInput(raw);
  if (digits.length <= 5) {
    return digits;
  }
  return `${digits.slice(0, 5)} ${digits.slice(5)}`;
}
