import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import {
  WALK_IN_CUSTOMER,
  computeOrderTotals,
  DEFAULT_REFILL_PRICE,
  REFILL_LINE_ID
} from '../data/mockServices';
import { applyOrderDiscount, DISCOUNT_TYPES } from '../utils/orderDiscount';
import { useServices } from './ServicesContext';

const OrderContext = createContext(null);

function createLineItem(service, qty = 1) {
  return {
    lineId: `${service.id}-${Date.now()}`,
    serviceId: service.id,
    name: service.name,
    shortcut: service.shortcut,
    price: service.price,
    unit: service.unit,
    category: service.category,
    qty
  };
}

function buildRefillLine(refillQty, refillUnitPrice, customer, refillService) {
  const nickname = customer.nickname?.trim() || customer.name;
  return {
    lineId: REFILL_LINE_ID,
    serviceId: refillService?.id ?? 'SVC-001',
    isCustomerRefill: true,
    name: `5-Gal Refill — ${nickname}`,
    shortcut: refillService?.shortcut ?? 'R5',
    price: refillUnitPrice,
    unit: 'gal',
    category: 'refill',
    qty: refillQty
  };
}

function applyRefillLine(items, refillQty, refillUnitPrice, customer, refillService) {
  const extras = items.filter((item) => item.lineId !== REFILL_LINE_ID);
  if (refillQty <= 0 || customer.id === 'walk-in') return extras;
  return [...extras, buildRefillLine(refillQty, refillUnitPrice, customer, refillService)];
}

export function OrderProvider({ children }) {
  const { defaultRefillPrice, defaultRefillService, findByShortcut } = useServices();
  const catalogRefillPrice = defaultRefillPrice ?? DEFAULT_REFILL_PRICE;
  const [items, setItems] = useState([]);
  const [customer, setCustomerState] = useState(WALK_IN_CUSTOMER);
  const [refillQty, setRefillQtyState] = useState(0);
  const [refillUnitPrice, setRefillUnitPriceState] = useState(catalogRefillPrice);
  const [orderType, setOrderType] = useState('walk_in');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [discountType, setDiscountTypeState] = useState(DISCOUNT_TYPES.NONE);
  const [discountValue, setDiscountValueState] = useState(0);
  const [serviceInput, setServiceInput] = useState('');
  const [serviceQty, setServiceQty] = useState(1);
  const [lastCheckout, setLastCheckout] = useState(null);

  const totals = useMemo(() => {
    const lineTotals = computeOrderTotals(items);
    const discounted = applyOrderDiscount(lineTotals.subtotal, {
      type: discountType,
      value: discountValue
    });
    return { ...discounted, itemCount: lineTotals.itemCount };
  }, [items, discountType, discountValue]);

  const clearDiscount = useCallback(() => {
    setDiscountTypeState(DISCOUNT_TYPES.NONE);
    setDiscountValueState(0);
  }, []);

  const setDiscountType = useCallback((type) => {
    setDiscountTypeState(type);
    if (type === DISCOUNT_TYPES.NONE) {
      setDiscountValueState(0);
    }
  }, []);

  const setDiscountValue = useCallback((value) => {
    setDiscountValueState(Math.max(0, Number(value) || 0));
  }, []);

  useEffect(() => {
    if (refillQty === 0) {
      setRefillUnitPriceState(catalogRefillPrice);
    }
  }, [catalogRefillPrice, refillQty]);

  const setCustomer = useCallback((nextCustomer) => {
    setCustomerState(nextCustomer);
    setRefillQtyState(0);
    setRefillUnitPriceState(catalogRefillPrice);
    setItems((prev) => prev.filter((item) => item.lineId !== REFILL_LINE_ID));
  }, [catalogRefillPrice]);

  const loadCustomerForOrder = useCallback((customerData, options = {}) => {
    setCustomerState(customerData);
    setRefillQtyState(0);
    setRefillUnitPriceState(catalogRefillPrice);
    setItems((prev) => prev.filter((item) => item.lineId !== REFILL_LINE_ID));
    if (options.orderType) setOrderType(options.orderType);
  }, [catalogRefillPrice]);

  const resetToWalkIn = useCallback(() => {
    setCustomerState(WALK_IN_CUSTOMER);
    setRefillQtyState(0);
    setRefillUnitPriceState(catalogRefillPrice);
    setItems((prev) => prev.filter((item) => item.lineId !== REFILL_LINE_ID));
  }, [catalogRefillPrice]);

  const setRefillQty = useCallback(
    (nextQty) => {
      const max = Math.max(1, nextCustomerGallonCount(customer));
      const qty = Math.max(0, Math.min(max, nextQty));
      setRefillQtyState(qty);
      setItems((prev) => applyRefillLine(prev, qty, refillUnitPrice, customer, defaultRefillService));
    },
    [customer, refillUnitPrice, defaultRefillService]
  );

  const setRefillUnitPrice = useCallback(
    (price) => {
      const unitPrice = Math.max(0, Number(price) || 0);
      setRefillUnitPriceState(unitPrice);
      setItems((prev) => applyRefillLine(prev, refillQty, unitPrice, customer, defaultRefillService));
    },
    [customer, refillQty, defaultRefillService]
  );

  const setRefillAll = useCallback(() => {
    const max = Math.max(1, nextCustomerGallonCount(customer));
    setRefillQtyState(max);
    setItems((prev) => applyRefillLine(prev, max, refillUnitPrice, customer, defaultRefillService));
  }, [customer, refillUnitPrice, defaultRefillService]);

  const addService = useCallback((service, qty = 1) => {
    if (!service || qty < 1) return false;

    setItems((prev) => {
      const extras = prev.filter((item) => item.lineId !== REFILL_LINE_ID);
      const refillLine = prev.find((item) => item.lineId === REFILL_LINE_ID);
      const existing = extras.find((item) => item.serviceId === service.id);
      let nextExtras;

      if (existing) {
        nextExtras = extras.map((item) =>
          item.serviceId === service.id ? { ...item, qty: item.qty + qty } : item
        );
      } else {
        nextExtras = [...extras, createLineItem(service, qty)];
      }

      return refillLine ? [...nextExtras, refillLine] : nextExtras;
    });
    return true;
  }, []);

  const applyServiceInput = useCallback(() => {
    const service = findByShortcut(serviceInput);
    if (!service) return false;

    const ok = addService(service, Number(serviceQty) || 1);
    if (ok) {
      setServiceInput('');
      setServiceQty(1);
    }
    return ok;
  }, [serviceInput, serviceQty, addService, findByShortcut]);

  const updateItemQty = useCallback((lineId, qty) => {
    if (qty < 1) return;

    if (lineId === REFILL_LINE_ID) {
      setRefillQty(qty);
      return;
    }

    setItems((prev) =>
      prev.map((item) => (item.lineId === lineId ? { ...item, qty } : item))
    );
  }, [setRefillQty]);

  const removeItem = useCallback((lineId) => {
    if (lineId === REFILL_LINE_ID) {
      setRefillQty(0);
      return;
    }

    setItems((prev) => prev.filter((item) => item.lineId !== lineId));
  }, [setRefillQty]);

  const clearOrder = useCallback(() => {
    setItems([]);
    setCustomerState(WALK_IN_CUSTOMER);
    setRefillQtyState(0);
    setRefillUnitPriceState(catalogRefillPrice);
    setOrderType('walk_in');
    setPaymentMethod('cash');
    setDiscountTypeState(DISCOUNT_TYPES.NONE);
    setDiscountValueState(0);
    setServiceInput('');
    setServiceQty(1);
  }, [catalogRefillPrice]);

  const checkout = useCallback(() => {
    if (items.length === 0) return null;

    const receipt = {
      id: `TXN-${Date.now().toString().slice(-6)}`,
      items: [...items],
      customer,
      orderType,
      paymentMethod,
      refillQty,
      refillUnitPrice,
      subtotal: totals.subtotal,
      discountType,
      discountValue,
      discountAmount: totals.discountAmount,
      total: totals.total,
      itemCount: totals.itemCount,
      time: new Date().toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })
    };

    setLastCheckout(receipt);
    clearOrder();
    return receipt;
  }, [items, customer, orderType, paymentMethod, refillQty, refillUnitPrice, discountType, discountValue, totals, clearOrder]);

  const value = {
    items,
    customer,
    setCustomer,
    loadCustomerForOrder,
    resetToWalkIn,
    refillQty,
    setRefillQty,
    setRefillAll,
    refillUnitPrice,
    setRefillUnitPrice,
    orderType,
    setOrderType,
    paymentMethod,
    setPaymentMethod,
    discountType,
    discountValue,
    setDiscountType,
    setDiscountValue,
    clearDiscount,
    serviceInput,
    setServiceInput,
    serviceQty,
    setServiceQty,
    totals,
    lastCheckout,
    addService,
    applyServiceInput,
    updateItemQty,
    removeItem,
    clearOrder,
    checkout
  };

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

function nextCustomerGallonCount(customer) {
  return customer?.gallonCount ?? 1;
}

export function useOrder() {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error('useOrder must be used within OrderProvider');
  return ctx;
}
