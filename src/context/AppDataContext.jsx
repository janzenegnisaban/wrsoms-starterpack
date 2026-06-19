import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { INITIAL_CUSTOMERS, createCustomerId } from '../data/mockCustomers';
import { createOrderId } from '../data/mockOrders';
import { createPaymentId } from '../data/mockPayments';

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
    const order = {
      id: createOrderId(),
      status: 'pending',
      createdAt: new Date().toISOString(),
      ...orderData
    };
    setOrders((prev) => [order, ...prev]);
    return order;
  }, []);

  const updateOrderStatus = useCallback((orderId, status) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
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

  const reportData = useMemo(() => {
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const weekAgo = new Date(now - 7 * 86400000).toISOString();
    const monthAgo = new Date(now - 30 * 86400000).toISOString();

    const delivered = orders.filter((o) => o.status === 'delivered' || o.status === 'processing');
    const sumOrders = (list) => list.reduce((s, o) => s + o.total, 0);

    const dailyOrders = delivered.filter((o) => o.createdAt.startsWith(today));
    const weeklyOrders = delivered.filter((o) => o.createdAt >= weekAgo);
    const monthlyOrders = delivered.filter((o) => o.createdAt >= monthAgo);

    return {
      daily: { count: dailyOrders.length, total: sumOrders(dailyOrders) },
      weekly: { count: weeklyOrders.length, total: sumOrders(weeklyOrders) },
      monthly: { count: monthlyOrders.length, total: sumOrders(monthlyOrders) },
      orderSummary: {
        pending: orders.filter((o) => o.status === 'pending').length,
        processing: orders.filter((o) => o.status === 'processing').length,
        delivered: orders.filter((o) => o.status === 'delivered').length,
        cancelled: orders.filter((o) => o.status === 'cancelled').length,
        walkIn: orders.filter((o) => o.type === 'walk_in').length,
        delivery: orders.filter((o) => o.type === 'delivery').length
      }
    };
  }, [orders]);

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
    recordPayment
  };

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
}
