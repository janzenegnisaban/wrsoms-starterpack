/** Reference number printed on the customer's GCash payment receipt (for owner verification). */
export const GCASH_RECEIPT_REF_LABEL = "Customer's GCash receipt ref no.";
export const GCASH_RECEIPT_REF_PLACEHOLDER = 'e.g. 1234567890123';
export const GCASH_RECEIPT_REF_HINT =
  'Enter the reference number from the customer\'s GCash receipt so the owner can match it in GCash transaction history.';

export function normalizeGcashReference(value) {
  return String(value ?? '')
    .trim()
    .replace(/\s+/g, '');
}

export function isValidGcashReference(value) {
  const ref = normalizeGcashReference(value);
  return ref.length >= 4 && /^[A-Za-z0-9]+$/.test(ref);
}
