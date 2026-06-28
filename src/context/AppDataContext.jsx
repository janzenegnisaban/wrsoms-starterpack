import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { INITIAL_CUSTOMERS, createCustomerId } from '../data/mockCustomers';
import { createOrderId } from '../data/mockOrders';
import { createPaymentId } from '../data/mockPayments';
import { normalizeGcashReference } from '../utils/gcashReference';
import { buildBusinessReportMetrics } from '../utils/businessReports';

const AppDataContext = createContext(null);

const STORAGE_KEYS = {
  orders: 'wrsoms_orders',
  payments: 'wrsoms_payments',
  customers: 'wrsoms_customers'
};

function loadStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function normalizeGallonCount(value) {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n >= 1 ? n : 1;
}

export function AppDataProvider({ children }) {
  const [customers, setCustomers] = useState(() =>
    loadStored(STORAGE_KEYS.customers, structuredClone(INITIAL_CUSTOMERS))
  );
  const [orders, setOrders] = useState(() => loadStored(STORAGE_KEYS.orders, []));
  const [payments, setPayments] = useState(() => loadStored(STORAGE_KEYS.payments, []));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.customers, JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.payments, JSON.stringify(payments));
  }, [payments]);

  const addCustomer = useCallback((data) => {
    const customer = {
      id: createCustomerId(),
      ...data,
      nickname: data.nickname?.trim() ?? '',
      gallonCount: normalizeGallonCount(data.gallonCount),
      createdAt: new Date().toISOString().slice(0, 10)
    };
    setCustomers((prev) => [customer, ...prev]);
    return customer;
  }, []);

  const updateCustomer = useCallback((id, data) => {
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              ...data,
              nickname: data.nickname?.trim() ?? c.nickname ?? '',
              gallonCount: data.gallonCount != null ? normalizeGallonCount(data.gallonCount) : c.gallonCount ?? 1
            }
          : c
      )
    );
  }, []);

  const searchCustomers = useCallback(
    (query) => {
      const q = query.trim().toLowerCase();
      if (!q) return customers;
      return customers.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          (c.nickname ?? '').toLowerCase().includes(q) ||
          c.phone.includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.address.toLowerCase().includes(q)
      );
    },
    [customers]
  );

  const createOrder = useCallback((orderData) => {
    const createdAt = new Date().toISOString();
    const { recordedBy, ...data } = orderData;
    const by = recordedBy ?? 'System';
    const order = {
      id: createOrderId(),
      status: 'pending',
      createdAt,
      statusUpdatedAt: createdAt,
      statusHistory: [{ status: 'pending', at: createdAt, by }],
      ...data
    };
    setOrders((prev) => [order, ...prev]);
    return order;
  }, []);

  const updateOrderStatus = useCallback((orderId, status, options = {}) => {
    const at = new Date().toISOString();
    const by = options.updatedBy ?? 'Staff';
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const priorHistory = o.statusHistory ?? [
          { status: o.status, at: o.createdAt, by: 'System' }
        ];
        return {
          ...o,
          status,
          statusUpdatedAt: at,
          statusHistory: [...priorHistory, { status, at, by }]
        };
      })
    );
  }, []);

  const recordPayment = useCallback((paymentData) => {
    const payment = {
      id: createPaymentId(),
      createdAt: new Date().toISOString(),
      ...paymentData
    };
    setPayments((prev) => [payment, ...prev]);
    return payment;
  }, []);

  const completeSalePayment = useCallback((paymentData) => {
    const orderId = paymentData.orderId || 'MANUAL';
    const gcashReference = paymentData.gcashReference
      ? normalizeGcashReference(paymentData.gcashReference)
      : undefined;
    const payment = {
      id: createPaymentId(),
      createdAt: new Date().toISOString(),
      orderId,
      customerName: paymentData.customerName,
      amount: paymentData.amount,
      method: paymentData.method,
      recordedBy: paymentData.recordedBy,
      shiftId: paymentData.shiftId ?? null,
      ...(gcashReference ? { gcashReference } : {})
    };
    setPayments((prev) => [payment, ...prev]);

    if (orderId !== 'MANUAL') {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                paymentMethod: paymentData.method,
                ...(gcashReference ? { gcashReference } : {})
              }
            : o
        )
      );
    }

    return payment;
  }, []);

  const reportData = useMemo(
    () => buildBusinessReportMetrics(orders, payments),
    [orders, payments]
  );

  const value = {
    customers,
    orders,
    payments,
    reportData,
    addCustomer,
    updateCustomer,
    searchCustomers,
    createOrder,
    updateOrderStatus,
    recordPayment,
    completeSalePayment
  };

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
}
