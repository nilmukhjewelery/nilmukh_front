export const GSTIN_PATTERN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export function normalizeGstNumber(value: string) {
  return value.replace(/[\s-]/g, "").toUpperCase();
}

export function isValidGstNumber(value: string) {
  const gstNumber = normalizeGstNumber(value);
  if (!gstNumber) return false;
  return GSTIN_PATTERN.test(gstNumber);
}
