import { useState, useMemo } from 'react';
import { useOrder } from '../context/OrderContext';
import { useServices } from '../context/ServicesContext';
import { SERVICE_CATEGORIES } from '../data/mockServices';
import { formatCurrencyDecimal } from '../utils/format';

const CATEGORY_ICONS = {
  refill: '💧',
  jug: '🫙',
  bottle: '🥤',
  addon: '➕'
};

export default function ServiceCatalog() {
  const { addService, customer } = useOrder();
  const { filterByCategory, searchServices } = useServices();
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');

  const services = useMemo(() => {
    const filtered = filterByCategory(category);
    if (!query.trim()) return filtered;
    const q = query.toLowerCase();
    return filtered.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.shortcut.toLowerCase().includes(q)
    );
  }, [category, query, filterByCategory]);

  const quickSearch = useMemo(() => searchServices(query), [query, searchServices]);

  return (
    <main className="main aura-page">
      <header className="aura-page-head">
        <div>
          <h1 className="aura-page-title">Water Services</h1>
          <p className="aura-page-desc">Add bottles, jugs, or fees — registered refills are handled in Current Order</p>
        </div>
        <input
          type="search"
          className="aura-input aura-catalog-search"
          placeholder="Quick find (R5, refill, jug...)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </header>

      {customer.id === 'walk-in' && (
        <div className="aura-catalog-hint">
          Search a customer in Current Order to start a gallon refill
        </div>
      )}

      <div className="aura-category-tabs">
        {SERVICE_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`aura-cat-tab${category === cat.id ? ' active' : ''}`}
            onClick={() => setCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {query && quickSearch.length > 0 && (
        <div className="aura-quick-results">
          {quickSearch.slice(0, 4).map((s) => (
            <button
              key={s.id}
              type="button"
              className="aura-quick-chip"
              onClick={() => {
                addService(s, 1);
                setQuery('');
              }}
            >
              {s.shortcut}: {s.name} — {formatCurrencyDecimal(s.price)}
            </button>
          ))}
        </div>
      )}

      <div className="aura-service-grid">
        {services.map((service) => (
          <button
            key={service.id}
            type="button"
            className="aura-service-tile"
            onClick={() => addService(service, 1)}
            style={{ '--tile-accent': service.color }}
          >
            <span className="aura-tile-icon">{CATEGORY_ICONS[service.category] || '💧'}</span>
            <span className="aura-tile-name">{service.name}</span>
            <span className="aura-tile-shortcut">{service.shortcut}</span>
            <span className="aura-tile-price">{formatCurrencyDecimal(service.price)}</span>
            <span className="aura-tile-unit">per {service.unit}</span>
          </button>
        ))}
      </div>

      {services.length === 0 && (
        <p className="aura-catalog-empty">No services match your search.</p>
      )}
    </main>
  );
}
