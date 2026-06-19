export function createPaymentId() {
  return `PAY-${String(Date.now()).slice(-4)}`;
}
