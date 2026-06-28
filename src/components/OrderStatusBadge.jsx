import { getStatusMeta } from '../data/mockOrders';

export default function OrderStatusBadge({ status }) {
  const meta = getStatusMeta(status);
  return (
    <span className={`mod-status-badge mod-status-badge--${meta.color}`}>
      {meta.label}
    </span>
  );
}
