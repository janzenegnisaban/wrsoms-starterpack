import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  MOCK_SERVICES,
  DEFAULT_REFILL_PRICE,
  filterServicesByCategory,
  findServiceByQuery,
  findServiceByShortcut,
  mergeCatalogServices,
  normalizeServicePrice
} from '../data/mockServices';

const ServicesContext = createContext(null);
const STORAGE_KEY = 'wrsoms_services';

function loadServices() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return mergeCatalogServices(raw ? JSON.parse(raw) : MOCK_SERVICES);
  } catch {
    return MOCK_SERVICES.map((service) => ({ ...service }));
  }
}

export function ServicesProvider({ children }) {
  const [services, setServices] = useState(loadServices);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(services));
  }, [services]);

  const defaultRefillService = useMemo(
    () => services.find((service) => service.id === 'SVC-001') ?? services.find((service) => service.category === 'refill') ?? null,
    [services]
  );

  const defaultRefillPrice = defaultRefillService?.price ?? DEFAULT_REFILL_PRICE;

  const deliveryFeeService = useMemo(
    () => services.find((service) => service.id === 'SVC-005') ?? null,
    [services]
  );

  const searchServices = useCallback(
    (query) => findServiceByQuery(query, services),
    [services]
  );

  const findByShortcut = useCallback(
    (shortcut) => findServiceByShortcut(shortcut, services),
    [services]
  );

  const filterByCategory = useCallback(
    (categoryId) => filterServicesByCategory(categoryId, services),
    [services]
  );

  const updateServicePrice = useCallback((id, price) => {
    const current = services.find((service) => service.id === id);
    if (!current) {
      return { ok: false, error: 'Item not found.' };
    }

    const nextPrice = normalizeServicePrice(price, Number.NaN);
    if (!Number.isFinite(nextPrice)) {
      return { ok: false, error: 'Enter a valid price of 0 or more.' };
    }

    setServices((prev) =>
      prev.map((service) => (service.id === id ? { ...service, price: nextPrice } : service))
    );

    return { ok: true, previousPrice: current.price, price: nextPrice, service: { ...current, price: nextPrice } };
  }, [services]);

  const resetServicePrices = useCallback(() => {
    setServices(MOCK_SERVICES.map((service) => ({ ...service })));
  }, []);

  const value = {
    services,
    defaultRefillService,
    defaultRefillPrice,
    deliveryFeeService,
    searchServices,
    findByShortcut,
    filterByCategory,
    updateServicePrice,
    resetServicePrices
  };

  return <ServicesContext.Provider value={value}>{children}</ServicesContext.Provider>;
}

export function useServices() {
  const ctx = useContext(ServicesContext);
  if (!ctx) throw new Error('useServices must be used within ServicesProvider');
  return ctx;
}
