export const DISCOUNT_TYPES = {
  NONE: 'none',
  FIXED: 'fixed',
  PERCENT: 'percent'
};

function roundMoney(amount) {
  return Math.round(amount * 100) / 100;
}

export function applyOrderDiscount(subtotal, { type = DISCOUNT_TYPES.NONE, value = 0 } = {}) {
  const base = Math.max(0, Number(subtotal) || 0);
  let discountAmount = 0;

  if (type === DISCOUNT_TYPES.FIXED) {
    discountAmount = Math.min(Math.max(0, Number(value) || 0), base);
  } else if (type === DISCOUNT_TYPES.PERCENT) {
    const pct = Math.min(100, Math.max(0, Number(value) || 0));
    discountAmount = roundMoney((base * pct) / 100);
    discountAmount = Math.min(discountAmount, base);
  }

  const total = roundMoney(Math.max(0, base - discountAmount));

  return {
    subtotal: base,
    discountAmount: roundMoney(discountAmount),
    total
  };
}

export function formatDiscountLabel(discountType, discountValue, discountAmount) {
  if (!discountAmount || discountAmount <= 0) return '';
  if (discountType === DISCOUNT_TYPES.PERCENT) {
    return `${discountValue}% off`;
  }
  if (discountType === DISCOUNT_TYPES.FIXED) {
    return `₱${discountValue} off`;
  }
  return 'Discount';
}
