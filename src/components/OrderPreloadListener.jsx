import { useEffect } from 'react';
import { useOrder } from '../context/OrderContext';

export default function OrderPreloadListener({ onNavigateToPos }) {
  const { loadCustomerForOrder } = useOrder();

  useEffect(() => {
    function handleStartOrder(e) {
      const { customer, orderType } = e.detail ?? {};
      if (!customer) return;
      loadCustomerForOrder(customer, orderType ? { orderType } : {});
      onNavigateToPos?.();
    }

    window.addEventListener('start-order-with-customer', handleStartOrder);
    return () => window.removeEventListener('start-order-with-customer', handleStartOrder);
  }, [loadCustomerForOrder, onNavigateToPos]);

  return null;
}
