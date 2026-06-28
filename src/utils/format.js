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

export function truncateText(text, max = 48) {
  if (!text) return '';
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

export function formatTableDateTime(iso) {
  if (!iso) return { date: '—', time: '' };
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' }),
    time: d.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })
  };
}

export function formatOrderType(type) {
  if (type === 'walk_in') return 'Walk-in';
  if (type === 'delivery') return 'Delivery';
  if (type === 'pickup') return 'Pickup';
  return type?.replace('_', ' ') ?? '—';
}
