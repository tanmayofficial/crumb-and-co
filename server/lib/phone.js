export class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}

/**
 * Normalizes an Indian mobile number to a 10-digit string (e.g. "9876543210").
 * Accepts formats like "+91 98765 43210", "91-9876543210", "09876543210", or "9876543210".
 * Returns null if invalid.
 */
export function normalizeIndianPhone(rawInput) {
  if (typeof rawInput !== 'string' && typeof rawInput !== 'number') {
    return null;
  }

  let digits = String(rawInput).replace(/\D/g, '');

  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }

  if (!/^[6-9]\d{9}$/.test(digits)) {
    return null;
  }

  return digits;
}

export function formatIndianPhone(normalizedTenDigits) {
  if (!normalizedTenDigits || normalizedTenDigits.length !== 10) {
    return normalizedTenDigits ?? '';
  }
  return `+91 ${normalizedTenDigits.slice(0, 5)} ${normalizedTenDigits.slice(5)}`;
}
