import { useMemo, useState } from 'react';
import ModuleHeader from '../components/ModuleHeader';
import { SERVICE_CATEGORIES } from '../data/mockServices';
import { useAuth } from '../context/AuthContext';
import { useServices } from '../context/ServicesContext';
import { formatCurrencyDecimal } from '../utils/format';

const CATEGORY_LABELS = Object.fromEntries(
  SERVICE_CATEGORIES.filter((category) => category.id !== 'all').map((category) => [category.id, category.label])
);

export default function PricingPage() {
  const { logActivity } = useAuth();
  const { services, updateServicePrice, resetServicePrices } = useServices();
  const [category, setCategory] = useState('all');
  const [draftPrices, setDraftPrices] = useState({});
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const visibleServices = useMemo(
    () => (category === 'all' ? services : services.filter((service) => service.category === category)),
    [category, services]
  );

  function draftValue(service) {
    return draftPrices[service.id] ?? String(service.price);
  }

  function isDirty(service) {
    const draft = Number(draftValue(service));
    return Number.isFinite(draft) && draft !== service.price;
  }

  function handlePriceChange(serviceId, value) {
    setDraftPrices((prev) => ({ ...prev, [serviceId]: value }));
    setMessage(null);
    setError(null);
  }

  function handleSave(service) {
    const result = updateServicePrice(service.id, draftValue(service));
    if (!result.ok) {
      setError(result.error);
      setMessage(null);
      return;
    }

    setDraftPrices((prev) => {
      const next = { ...prev };
      delete next[service.id];
      return next;
    });
    setError(null);
    setMessage(`Updated ${service.name} to ${formatCurrencyDecimal(result.price)}.`);
    logActivity(
      `Updated price for ${service.name} (${service.shortcut}): ${formatCurrencyDecimal(result.previousPrice)} → ${formatCurrencyDecimal(result.price)}`
    );
  }

  function handleResetAll() {
    resetServicePrices();
    setDraftPrices({});
    setError(null);
    setMessage('Restored default catalog prices.');
    logActivity('Reset item prices to catalog defaults');
  }

  return (
    <main className="main aura-page mod-page">
      <ModuleHeader
        badge="Catalog"
        title="Item Pricing"
        description="Set the selling price for each water service. New sales use these prices; existing orders keep the amount charged at checkout."
        action={
          <button type="button" className="mod-btn" onClick={handleResetAll}>
            Restore defaults
          </button>
        }
      />

      <div className="mod-filters">
        <div className="mod-chips">
          {SERVICE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`mod-chip${category === cat.id ? ' active' : ''}`}
              onClick={() => setCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="mod-form-error mod-pricing-status">{error}</p>}
      {message && <p className="mod-form-success mod-pricing-status">{message}</p>}

      <div className="mod-table-wrap">
        <table className="mod-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Category</th>
              <th>Current price</th>
              <th>New price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visibleServices.map((service) => (
              <tr key={service.id}>
                <td>
                  {service.name}
                  <span className="mod-table-sub">{service.shortcut} · per {service.unit}</span>
                </td>
                <td>
                  <span className="mod-tag">{CATEGORY_LABELS[service.category] ?? service.category}</span>
                </td>
                <td>{formatCurrencyDecimal(service.price)}</td>
                <td>
                  <label className="mod-price-field">
                    <span>₱</span>
                    <input
                      type="number"
                      className="aura-input aura-input-sm"
                      min="0"
                      step="0.01"
                      value={draftValue(service)}
                      onChange={(e) => handlePriceChange(service.id, e.target.value)}
                      aria-label={`New price for ${service.name}`}
                    />
                  </label>
                </td>
                <td>
                  <button
                    type="button"
                    className="mod-btn mod-btn-sm mod-btn-primary"
                    onClick={() => handleSave(service)}
                    disabled={!isDirty(service)}
                  >
                    Save price
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {visibleServices.length === 0 && (
          <p className="mod-empty">No items in this category.</p>
        )}
      </div>
    </main>
  );
}
