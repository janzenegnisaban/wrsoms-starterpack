import { WHITE_LABEL_CONFIG } from '../config/whiteLabel';

const symbol = WHITE_LABEL_CONFIG.currencySymbol;

export function formatCurrency(amount) {
  return symbol + amount.toLocaleString('en-PH', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });
}

export function formatCurrencyDecimal(amount) {
  return symbol + amount.toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

export function getInitials(name) {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function formatTodayDate() {
  return new Date().toLocaleDateString('en-PH', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

export function getCustomerGallonLabel(customer) {
  if (!customer) return '';
  return customer.nickname?.trim() || customer.name || '';
}

export function getCustomerOrderLabel(customer) {
  if (!customer) return '';
  const nickname = customer.nickname?.trim();
  if (!nickname || nickname === customer.name) return customer.name;
  return `${nickname} (${customer.name})`;
}
