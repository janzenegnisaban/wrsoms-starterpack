import { useState, useMemo } from 'react';
import { useOrder } from '../../context/OrderContext';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { REFILL_LINE_ID } from '../../data/mockServices';
import { useServices } from '../../context/ServicesContext';
import { formatCurrencyDecimal, getCustomerGallonLabel, getCustomerOrderLabel } from '../../utils/format';
import { useShift } from '../../context/ShiftContext';
import { WHITE_LABEL_CONFIG } from '../../config/whiteLabel';
import { buildReceiptHtml } from '../../utils/posHardware';
import ReceiptModal from '../ReceiptModal';
import {
  GCASH_RECEIPT_REF_HINT,
  GCASH_RECEIPT_REF_LABEL,
  GCASH_RECEIPT_REF_PLACEHOLDER,
  isValidGcashReference,
  normalizeGcashReference
} from '../../utils/gcashReference';
import { DISCOUNT_TYPES } from '../../utils/orderDiscount';

const ORDER_TYPE_LABELS = { walk_in: 'Walk-in', delivery: 'Delivery', pickup: 'Pickup' };

export default function AuraOrderPanel({ mobileOpen = false, onCloseMobile }) {
  const { deliveryFeeService, searchServices } = useServices();
  const { customers, createOrder, completeSalePayment, searchCustomers } = useAppData();
  const { user, logActivity } = useAuth();
  const { currentShift, isShiftOpen, recordShiftSale, kickDrawer, printReceipt } = useShift();
  const {
    items,
    customer,
    setCustomer,
    resetToWalkIn,
    refillQty,
    setRefillQty,
    setRefillAll,
    refillUnitPrice,
    setRefillUnitPrice,
    orderType,
    setOrderType,
    totals,
    updateItemQty,
    removeItem,
    clearOrder,
    checkout,
    addService,
    paymentMethod,
    setPaymentMethod,
    discountType,
    discountValue,
    setDiscountType,
    setDiscountValue
  } = useOrder();

  const [customerQuery, setCustomerQuery] = useState('');
  const [customerSearching, setCustomerSearching] = useState(false);
  const [showCustomers, setShowCustomers] = useState(false);
  const [showExtraItems, setShowExtraItems] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [checkoutMsg, setCheckoutMsg] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [amountTendered, setAmountTendered] = useState('');
  const [gcashReference, setGcashReference] = useState('');
  const [receipt, setReceipt] = useState(null);

  const isRegisteredCustomer = customer.id !== 'walk-in';
  const gallonCount = Math.max(1, customer.gallonCount ?? 1);
  const refillSubtotal = refillQty * refillUnitPrice;
  const extraItems = items.filter((item) => item.lineId !== REFILL_LINE_ID);
  const hasDeliveryFee = items.some((item) => item.serviceId === 'SVC-005');
  const customerRecord = customers.find((c) => c.id === customer.id) ?? customer;

  const searchResults = useMemo(() => searchServices(searchQuery), [searchQuery, searchServices]);
  const customerResults = useMemo(
    () => (customerQuery ? searchCustomers(customerQuery).slice(0, 6) : []),
    [customerQuery, searchCustomers]
  );

  const tenderedAmount = Number(amountTendered) || 0;
  const changeDue = tenderedAmount - totals.total;
  const hasTenderedInput = amountTendered.trim() !== '';
  const isCash = paymentMethod === 'cash';
  const isGcash = paymentMethod === 'gcash';
  const gcashRef = normalizeGcashReference(gcashReference);
  const hasValidGcashRef = isValidGcashReference(gcashReference);
  const hasDiscount = totals.discountAmount > 0;
  const isDiscountFixed = discountType === DISCOUNT_TYPES.FIXED;
  const isDiscountPercent = discountType === DISCOUNT_TYPES.PERCENT;
  const isDelivery = orderType === 'delivery';
  const hasDeliveryAddress = Boolean(customerRecord.address?.trim());
  const deliveryValid = !isDelivery || (isRegisteredCustomer && hasDeliveryAddress);
  const deliveryWarning = isDelivery && !deliveryValid
    ? !isRegisteredCustomer
      ? 'Select a registered customer with a delivery address'
      : 'Add a delivery address on the customer record first'
    : null;

  function handleSearchKey(e) {
    if (e.key === 'Enter' && searchResults.length > 0) {
      addService(searchResults[0], 1);
      setSearchQuery('');
    }
  }

  function handleCustomerKey(e) {
    if (e.key === 'Enter' && customerResults.length > 0) {
      selectCustomer(customerResults[0]);
    }
    if (e.key === 'Escape') {
      setShowCustomers(false);
      setCustomerQuery('');
    }
  }

  function selectCustomer(c) {
    setCustomer(c);
    setCustomerQuery('');
    setCustomerSearching(false);
    setShowCustomers(false);
    setShowConfirm(false);
  }

  function handleClear() {
    clearOrder();
    setSearchQuery('');
    setCustomerQuery('');
    setCustomerSearching(false);
    setShowExtraItems(false);
    setShowConfirm(false);
    setCheckoutMsg(null);
    setAmountTendered('');
    setGcashReference('');
  }

  function handleAddDeliveryFee() {
    if (deliveryFeeService && !hasDeliveryFee) {
      addService(deliveryFeeService, 1);
    }
  }

  function handleCompleteClick() {
    if (items.length === 0) return;
    if (isDelivery && !deliveryValid) {
      setCheckoutMsg(deliveryWarning);
      setTimeout(() => setCheckoutMsg(null), 4000);
      return;
    }
    if (isCash && hasTenderedInput && changeDue < 0) return;
    if (isGcash && !hasValidGcashRef) return;
    setShowConfirm(true);
  }

  function handleConfirmCheckout() {
    if (!isShiftOpen) {
      setCheckoutMsg('Open your shift first (starting cash at login).');
      setShowConfirm(false);
      return;
    }

    if (isDelivery && !deliveryValid) {
      setCheckoutMsg(deliveryWarning);
      setShowConfirm(false);
      return;
    }

    if (isGcash && !hasValidGcashRef) {
      setCheckoutMsg('Enter the reference number from the customer\'s GCash receipt.');
      setShowConfirm(false);
      return;
    }

    const order = createOrder({
      customerId: customer.id,
      customerName: customer.name,
      customerNickname: customer.nickname?.trim() ?? '',
      gallonCountRefilled: refillQty,
      refillUnitPrice,
      type: orderType,
      items: items.map((i) => ({ name: i.name, qty: i.qty, price: i.price })),
      subtotal: totals.subtotal,
      discountType,
      discountValue: discountType === DISCOUNT_TYPES.NONE ? 0 : discountValue,
      discountAmount: totals.discountAmount,
      total: totals.total,
      paymentMethod,
      gcashReference: isGcash ? gcashRef : undefined,
      address: customerRecord.address ?? '',
      shiftId: currentShift?.id ?? null,
      amountTendered: isCash ? tenderedAmount : undefined,
      changeDue: isCash ? Math.max(0, changeDue) : undefined,
      recordedBy: user?.name ?? 'Staff'
    });

    completeSalePayment({
      orderId: order.id,
      customerName: customer.name,
      amount: totals.total,
      method: paymentMethod,
      recordedBy: user?.name ?? 'Staff',
      shiftId: currentShift?.id ?? null,
      gcashReference: isGcash ? gcashRef : undefined
    });

    const typeLabel = ORDER_TYPE_LABELS[orderType] ?? orderType;
    const methodLabel = isGcash ? 'GCash' : 'cash';
    logActivity(`Completed order ${order.id} — ${formatCurrencyDecimal(totals.total)} (${methodLabel})`);
    recordShiftSale(totals.total, paymentMethod);
    if (isCash) {
      kickDrawer('sale');
    }

    setReceipt({
      orderId: order.id,
      customerLabel: getCustomerOrderLabel(customer),
      orderType: typeLabel,
      staffName: user?.name ?? 'Staff',
      brandName: WHITE_LABEL_CONFIG.brandName,
      stationName: WHITE_LABEL_CONFIG.stationName,
      timestamp: new Date().toLocaleString('en-PH'),
      items: order.items,
      subtotal: totals.subtotal,
      discountType,
      discountValue: discountType === DISCOUNT_TYPES.NONE ? 0 : discountValue,
      discountAmount: totals.discountAmount,
      total: totals.total,
      paymentMethod,
      gcashReference: isGcash ? gcashRef : undefined,
      amountTendered: isCash ? tenderedAmount : undefined,
      changeDue: isCash ? changeDue : undefined
    });

    checkout();
    setShowConfirm(false);
    setAmountTendered('');
    setGcashReference('');
    setCheckoutMsg(`${order.id} · ${typeLabel} · ${formatCurrencyDecimal(totals.total)}`);
    setTimeout(() => setCheckoutMsg(null), 4000);
  }

  return (
    <aside
      className={`aura-order${mobileOpen ? ' aura-order--mobile-open' : ''}`}
      aria-label="Current order"
    >
      <header className="aura-order-head">
        <div>
          <h2 className="aura-order-title">Current Order</h2>
          <p className="aura-order-meta">
            {totals.itemCount} items · {getCustomerOrderLabel(customer)}
          </p>
        </div>
        <div className="aura-order-head-actions">
          <button
            type="button"
            className="aura-order-mobile-close"
            onClick={onCloseMobile}
            aria-label="Close order panel"
          >
            ×
          </button>
          <button
            type="button"
            className="aura-order-clear"
            onClick={handleClear}
            disabled={items.length === 0 && customer.id === 'walk-in'}
          >
            Clear
          </button>
        </div>
      </header>

      <div className="aura-order-customer">
        <label className="aura-order-customer-label">Customer / Gallon</label>
        <input
          type="text"
          className="aura-input aura-input-sm"
          placeholder="Search gallon nickname, name, or phone..."
          value={
            customerSearching
              ? customerQuery
              : isRegisteredCustomer
                ? getCustomerGallonLabel(customer)
                : ''
          }
          onChange={(e) => {
            setCustomerQuery(e.target.value);
            setCustomerSearching(true);
            setShowCustomers(true);
          }}
          onFocus={() => {
            setCustomerSearching(true);
            setCustomerQuery('');
            setShowCustomers(true);
          }}
          onBlur={() => {
            window.setTimeout(() => {
              setCustomerSearching(false);
              setCustomerQuery('');
              setShowCustomers(false);
            }, 150);
          }}
          onKeyDown={handleCustomerKey}
        />
        {showCustomers && customerSearching && customerQuery && (
          <ul className="aura-dropdown">
            {customerResults.length === 0 ? (
              <li className="aura-dropdown-empty">No customer found for &ldquo;{customerQuery}&rdquo;</li>
            ) : (
              customerResults.map((c) => (
                <li key={c.id}>
                  <button type="button" className="aura-dropdown-btn" onClick={() => selectCustomer(c)}>
                    <span className="aura-customer-match">
                      <strong>{c.nickname || c.name}</strong>
                      {c.nickname && <span className="aura-customer-gallon-tag">Gallon</span>}
                    </span>
                    <span>
                      {c.name}
                      {c.gallonCount ? ` · ${c.gallonCount} gal` : ''}
                      {c.phone ? ` · ${c.phone}` : ''}
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>
        )}
        {isRegisteredCustomer && (
          <button type="button" className="aura-walkin-link" onClick={resetToWalkIn}>
            Switch to walk-in customer
          </button>
        )}
      </div>

      <div className="aura-order-cart">
        {isRegisteredCustomer && (
          <div className="aura-customer-summary">
            <div className="aura-customer-summary-top">
              <strong>{customer.nickname || customer.name}</strong>
              <span className="aura-customer-gallon-tag">{gallonCount} registered</span>
            </div>
            <p className="aura-customer-summary-name">{customer.name}</p>
            {customerRecord.phone && (
              <p className="aura-customer-summary-meta">{customerRecord.phone}</p>
            )}
            {customerRecord.address && (
              <p className="aura-customer-summary-address">{customerRecord.address}</p>
            )}
          </div>
        )}

        {isRegisteredCustomer ? (
          <div className="aura-gallon-panel">
            <div className="aura-gallon-panel-head">
              <span className="aura-gallon-panel-label">Registered gallons</span>
              <strong className="aura-gallon-panel-count">{gallonCount}</strong>
            </div>

            {refillQty === 0 ? (
              <p className="aura-gallon-prompt">Select how many gallons to refill</p>
            ) : null}

            <div className="aura-gallon-refill-row">
              <span className="aura-gallon-refill-label">Refill quantity</span>
              <div className="aura-gallon-refill-actions">
                <button type="button" className="aura-refill-all-btn" onClick={setRefillAll}>
                  Refill all
                </button>
                <div className="aura-qty">
                  <button
                    type="button"
                    onClick={() => setRefillQty(refillQty - 1)}
                    disabled={refillQty <= 0}
                  >
                    −
                  </button>
                  <span>{refillQty}</span>
                  <button
                    type="button"
                    onClick={() => setRefillQty(refillQty + 1)}
                    disabled={refillQty >= gallonCount}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="aura-gallon-refill-row">
              <label className="aura-gallon-refill-label" htmlFor="refill-unit-price">
                Price per gallon
              </label>
              <div className="aura-gallon-price-input">
                <span>₱</span>
                <input
                  id="refill-unit-price"
                  type="number"
                  className="aura-input aura-input-sm"
                  min="0"
                  step="1"
                  value={refillUnitPrice}
                  onChange={(e) => setRefillUnitPrice(e.target.value)}
                />
              </div>
            </div>

            <div className="aura-gallon-subtotal">
              <span>Refill subtotal</span>
              <strong>{formatCurrencyDecimal(refillSubtotal)}</strong>
            </div>
          </div>
        ) : (
          <p className="aura-order-empty">Search a customer to start a gallon refill</p>
        )}

        <div className="aura-order-types">
          {[
            { id: 'walk_in', label: 'Walk-in' },
            { id: 'delivery', label: 'Delivery' },
            { id: 'pickup', label: 'Pickup' }
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              className={`aura-order-type${orderType === t.id ? ' active' : ''}`}
              onClick={() => setOrderType(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {orderType === 'delivery' && isRegisteredCustomer && customerRecord.address && (
          <div className="aura-delivery-helper">
            <p className="aura-delivery-address">
              <span className="aura-delivery-label">Deliver to</span>
              {customerRecord.address}
            </p>
            {!hasDeliveryFee && deliveryFeeService && (
              <button type="button" className="aura-delivery-fee-btn" onClick={handleAddDeliveryFee}>
                + Add delivery fee ({formatCurrencyDecimal(deliveryFeeService.price)})
              </button>
            )}
            {hasDeliveryFee && (
              <span className="aura-delivery-fee-added">Delivery fee added</span>
            )}
          </div>
        )}

        {deliveryWarning && (
          <p className="aura-delivery-warning" role="alert">{deliveryWarning}</p>
        )}

        {isRegisteredCustomer && (
          <div className="aura-extra-items">
            <button
              type="button"
              className="aura-extra-items-toggle"
              onClick={() => setShowExtraItems((open) => !open)}
              aria-expanded={showExtraItems}
            >
              {showExtraItems ? 'Hide other items' : 'Add other items'}
            </button>

            {showExtraItems && (
              <div className="aura-order-search aura-order-search--inline">
                <input
                  type="text"
                  className="aura-input"
                  placeholder="Search items by name or shortcut..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearchKey}
                />
                {searchQuery && searchResults.length > 0 && (
                  <ul className="aura-dropdown">
                    {searchResults.map((s) => (
                      <li key={s.id}>
                        <button
                          type="button"
                          className="aura-dropdown-btn"
                          onClick={() => {
                            addService(s, 1);
                            setSearchQuery('');
                          }}
                        >
                          <span>{s.name}</span>
                          <span>{s.shortcut} · {formatCurrencyDecimal(s.price)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}

        {!isRegisteredCustomer && (
          <div className="aura-order-search aura-order-search--inline">
            <input
              type="text"
              className="aura-input"
              placeholder="Search items by name or shortcut..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKey}
            />
            {searchQuery && searchResults.length > 0 && (
              <ul className="aura-dropdown">
                {searchResults.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      className="aura-dropdown-btn"
                      onClick={() => {
                        addService(s, 1);
                        setSearchQuery('');
                      }}
                    >
                      <span>{s.name}</span>
                      <span>{s.shortcut} · {formatCurrencyDecimal(s.price)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {extraItems.length > 0 && (
          <ul className="aura-cart-list aura-cart-list--compact">
            {extraItems.map((item) => (
              <li key={item.lineId} className="aura-cart-row">
                <div className="aura-cart-row-top">
                  <span className="aura-cart-name">{item.name}</span>
                  <button
                    type="button"
                    className="aura-cart-remove"
                    onClick={() => removeItem(item.lineId)}
                    aria-label={`Remove ${item.name}`}
                  >
                    ×
                  </button>
                </div>
                <div className="aura-cart-row-bottom">
                  <div className="aura-qty">
                    <button
                      type="button"
                      onClick={() => updateItemQty(item.lineId, item.qty - 1)}
                      disabled={item.qty <= 1}
                    >
                      −
                    </button>
                    <span>{item.qty}</span>
                    <button type="button" onClick={() => updateItemQty(item.lineId, item.qty + 1)}>
                      +
                    </button>
                  </div>
                  <span className="aura-cart-price">{formatCurrencyDecimal(item.qty * item.price)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {showConfirm && (
        <div className="aura-checkout-confirm">
          <h3 className="aura-checkout-confirm-title">Confirm order</h3>
          <ul className="aura-checkout-confirm-list">
            <li><span>Customer</span><strong>{getCustomerOrderLabel(customer)}</strong></li>
            {refillQty > 0 && (
              <li><span>Refills</span><strong>{refillQty} × {formatCurrencyDecimal(refillUnitPrice)}</strong></li>
            )}
            <li><span>Type</span><strong>{ORDER_TYPE_LABELS[orderType]}</strong></li>
            {isDelivery && hasDeliveryAddress && (
              <li><span>Deliver to</span><strong>{customerRecord.address}</strong></li>
            )}
            <li><span>Payment</span><strong>{isGcash ? 'GCash' : 'Cash'}</strong></li>
            {isCash && hasTenderedInput && (
              <>
                <li><span>Received</span><strong>{formatCurrencyDecimal(tenderedAmount)}</strong></li>
                <li><span>Change</span><strong>{formatCurrencyDecimal(Math.max(0, changeDue))}</strong></li>
              </>
            )}
            {isGcash && (
              <li><span>Receipt ref</span><strong>{gcashRef || '—'}</strong></li>
            )}
            {hasDiscount && (
              <>
                <li><span>Subtotal</span><strong>{formatCurrencyDecimal(totals.subtotal)}</strong></li>
                <li>
                  <span>Discount</span>
                  <strong>-{formatCurrencyDecimal(totals.discountAmount)}</strong>
                </li>
              </>
            )}
            <li className="aura-checkout-confirm-total">
              <span>Total</span><strong>{formatCurrencyDecimal(totals.total)}</strong>
            </li>
          </ul>
          <div className="aura-checkout-confirm-actions">
            <button type="button" className="aura-checkout-cancel" onClick={() => setShowConfirm(false)}>
              Back
            </button>
            <button type="button" className="aura-checkout-confirm-btn" onClick={handleConfirmCheckout}>
              Confirm &amp; save
            </button>
          </div>
        </div>
      )}

      {checkoutMsg && <div className="aura-checkout-toast">{checkoutMsg}</div>}

      <ReceiptModal
        receipt={receipt}
        onClose={() => setReceipt(null)}
        onPrint={() => printReceipt(buildReceiptHtml(receipt, WHITE_LABEL_CONFIG))}
        onOpenDrawer={receipt?.paymentMethod === 'cash' ? () => kickDrawer('receipt') : undefined}
      />

      <footer className={`aura-order-foot${items.length > 0 ? ' aura-order-foot--cash' : ''}`}>
        {items.length > 0 ? (
          <>
            <div className="aura-discount-row">
              <span className="aura-money-label">Discount</span>
              <div className="aura-pay-btns aura-pay-btns--foot">
                <button
                  type="button"
                  className={`aura-pay-btn aura-pay-btn--foot${discountType === DISCOUNT_TYPES.NONE ? ' active' : ''}`}
                  onClick={() => setDiscountType(DISCOUNT_TYPES.NONE)}
                >
                  None
                </button>
                <button
                  type="button"
                  className={`aura-pay-btn aura-pay-btn--foot${isDiscountFixed ? ' active' : ''}`}
                  onClick={() => setDiscountType(DISCOUNT_TYPES.FIXED)}
                >
                  ₱ Off
                </button>
                <button
                  type="button"
                  className={`aura-pay-btn aura-pay-btn--foot${isDiscountPercent ? ' active' : ''}`}
                  onClick={() => setDiscountType(DISCOUNT_TYPES.PERCENT)}
                >
                  % Off
                </button>
              </div>
              {(isDiscountFixed || isDiscountPercent) && (
                <div className="aura-discount-input-wrap">
                  <span>{isDiscountPercent ? '%' : '₱'}</span>
                  <input
                    type="number"
                    className="aura-money-input"
                    min="0"
                    max={isDiscountPercent ? 100 : undefined}
                    step={isDiscountPercent ? 1 : 1}
                    placeholder="0"
                    value={discountValue || ''}
                    onChange={(e) => setDiscountValue(e.target.value)}
                  />
                </div>
              )}
            </div>
            {(items.length > 0) && (
              <div className="aura-totals-breakdown">
                <div className="aura-totals-line">
                  <span>Subtotal</span>
                  <span>{formatCurrencyDecimal(totals.subtotal)}</span>
                </div>
                {hasDiscount && (
                  <div className="aura-totals-line aura-totals-line--discount">
                    <span>Discount</span>
                    <span>-{formatCurrencyDecimal(totals.discountAmount)}</span>
                  </div>
                )}
                <div className="aura-totals-line aura-totals-line--total">
                  <span>Total</span>
                  <strong>{formatCurrencyDecimal(totals.total)}</strong>
                </div>
              </div>
            )}
            <div className="aura-pay-method-row">
              <span className="aura-money-label">Payment</span>
              <div className="aura-pay-btns aura-pay-btns--foot">
                <button
                  type="button"
                  className={`aura-pay-btn aura-pay-btn--foot${isCash ? ' active' : ''}`}
                  onClick={() => setPaymentMethod('cash')}
                >
                  Cash
                </button>
                <button
                  type="button"
                  className={`aura-pay-btn aura-pay-btn--foot${isGcash ? ' active' : ''}`}
                  onClick={() => setPaymentMethod('gcash')}
                >
                  GCash
                </button>
              </div>
            </div>
            {isCash ? (
              <div className="aura-money-strip">
                <div className="aura-money-col">
                  <span className="aura-money-label">Total</span>
                  <strong className="aura-money-value aura-money-value--total">
                    {formatCurrencyDecimal(totals.total)}
                  </strong>
                </div>
                <div className="aura-money-col aura-money-col--input">
                  <span className="aura-money-label">Received</span>
                  <div className="aura-money-input-wrap">
                    <span>₱</span>
                    <input
                      id="amount-tendered"
                      type="number"
                      className="aura-money-input"
                      min="0"
                      step="1"
                      placeholder="0"
                      value={amountTendered}
                      onChange={(e) => setAmountTendered(e.target.value)}
                    />
                  </div>
                  <button
                    type="button"
                    className="aura-money-exact"
                    onClick={() => setAmountTendered(String(totals.total))}
                  >
                    Exact
                  </button>
                </div>
                <div className="aura-money-col">
                  <span className="aura-money-label">{hasTenderedInput && changeDue < 0 ? 'Short' : 'Change'}</span>
                  <strong
                    className={`aura-money-value${
                      !hasTenderedInput
                        ? ''
                        : changeDue >= 0
                          ? ' aura-money-value--change-ok'
                          : ' aura-money-value--change-short'
                    }`}
                  >
                    {hasTenderedInput ? formatCurrencyDecimal(Math.abs(changeDue)) : '—'}
                  </strong>
                </div>
              </div>
            ) : (
              <div className="aura-money-strip aura-money-strip--gcash">
                <div className="aura-money-col">
                  <span className="aura-money-label">Total</span>
                  <strong className="aura-money-value aura-money-value--total">
                    {formatCurrencyDecimal(totals.total)}
                  </strong>
                </div>
                <div className="aura-money-col aura-money-col--input aura-money-col--gcash-ref">
                  <span className="aura-money-label">{GCASH_RECEIPT_REF_LABEL} *</span>
                  <div className="aura-money-input-wrap">
                    <input
                      type="text"
                      className="aura-money-input"
                      placeholder={GCASH_RECEIPT_REF_PLACEHOLDER}
                      value={gcashReference}
                      onChange={(e) => setGcashReference(e.target.value)}
                      inputMode="text"
                      autoComplete="off"
                      aria-required="true"
                    />
                  </div>
                  <span className="aura-gcash-ref-hint">{GCASH_RECEIPT_REF_HINT}</span>
                </div>
              </div>
            )}
            <span className="aura-order-foot-items">{totals.itemCount} items</span>
          </>
        ) : (
          <>
            <div className="aura-order-foot-left">
              <span>{totals.itemCount} items</span>
            </div>
            <div className="aura-order-foot-right">
              <span className="aura-order-total-label">Total</span>
              <span className="aura-order-total">{formatCurrencyDecimal(totals.total)}</span>
            </div>
          </>
        )}
        <button
          type="button"
          className="aura-checkout-btn"
          onClick={handleCompleteClick}
          disabled={
            items.length === 0
            || showConfirm
            || (isDelivery && !deliveryValid)
            || (isCash && hasTenderedInput && changeDue < 0)
            || (isGcash && !hasValidGcashRef)
          }
        >
          Complete Order
        </button>
      </footer>
    </aside>
  );
}
