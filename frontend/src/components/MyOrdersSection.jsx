import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  Copy,
  Loader2,
  QrCode,
  RefreshCw,
  Search,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../lib/api.js';
import {
  formatIndianPhoneDisplay,
  formatInr,
  isValidIndianPhone,
  normalizeIndianPhoneInput,
} from '../lib/format.js';

function formatOrderTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function getStatusMeta(status, fulfillmentType) {
  if (status === 'READY') {
    return {
      label: fulfillmentType === 'DELIVERY' ? 'Ready for Delivery' : 'Ready for Pickup',
      shortLabel: 'Ready',
      icon: CheckCircle2,
      textClass: 'text-emerald-800',
      iconClass: 'text-emerald-600',
      surfaceClass: 'bg-emerald-50/70 border-emerald-200/80',
    };
  }
  if (status === 'PROCESSING') {
    return {
      label: 'Order Processing',
      shortLabel: 'Order Processing',
      icon: ChefHat,
      textClass: 'text-rose',
      iconClass: 'text-rose',
      surfaceClass: 'bg-blush/60 border-rose/20',
    };
  }
  return {
    label: 'Pending Payment',
    shortLabel: 'Pending Payment',
    icon: Clock,
    textClass: 'text-amber-800',
    iconClass: 'text-amber-600',
    surfaceClass: 'bg-amber-50/80 border-amber-200/80',
  };
}

function formatCheckedTime(date) {
  if (!date) return '';
  return new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function OrderProgressSteps({ status, fulfillmentType }) {
  const currentStep = status === 'READY' ? 2 : status === 'PROCESSING' ? 1 : 0;
  const steps = [
    'Pending Payment',
    'Order Processing',
    fulfillmentType === 'DELIVERY' ? 'Ready for Delivery' : 'Ready for Pickup',
  ];

  return (
    <div aria-label="Order progress" className="pt-1">
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
        {steps.map((label, idx) => {
          const isReached = idx <= currentStep;
          const isActive = idx === currentStep;
          return (
            <div key={label} className="space-y-1.5 min-w-0">
              <div
                className={`h-1.5 rounded-full transition-colors ${
                  isReached
                    ? status === 'READY'
                      ? 'bg-emerald-600'
                      : 'bg-rose'
                    : 'bg-surface-warm'
                }`}
              />
              <p
                className={`text-[10px] sm:text-[11px] leading-tight break-words ${
                  isActive
                    ? 'font-semibold text-ink'
                    : isReached
                      ? 'font-medium text-ink-muted'
                      : 'text-ink-muted/65'
                }`}
              >
                {label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MyOrdersSection({
  autoSearchPhone,
  autoSearchNonce,
  highlightedOrderCode,
  lastOrderedPhone,
  onOpenQrForOrder,
  onNavigate,
  onNotify,
}) {
  const [phoneInput, setPhoneInput] = useState('');
  const [searchedPhone, setSearchedPhone] = useState('');
  const [orders, setOrders] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastCheckedAt, setLastCheckedAt] = useState(null);
  const [copiedCode, setCopiedCode] = useState('');
  const [error, setError] = useState('');

  const fetchOrdersForPhone = useCallback(async (rawPhone, options = {}) => {
    const { isRefresh = false } = options;
    const normalized = normalizeIndianPhoneInput(rawPhone);
    if (!isValidIndianPhone(normalized)) {
      setError('Enter a valid 10-digit Indian mobile number (starting with 6–9).');
      return;
    }

    setError('');
    if (isRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setPhoneInput(normalized);

    try {
      const data = await apiRequest(
        `/api/orders?phone=${encodeURIComponent(normalized)}`
      );
      setOrders(Array.isArray(data?.orders) ? data.orders : []);
      setSearchedPhone(normalized);
      setHasSearched(true);
      setLastCheckedAt(new Date());
      if (isRefresh) {
        onNotify?.('Order status refreshed');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not look up orders right now. Please try again.'
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [onNotify]);

  // Automatically load orders whenever triggered by payment confirmation or pay-later handoff
  useEffect(() => {
    if (autoSearchPhone && autoSearchNonce > 0) {
      fetchOrdersForPhone(autoSearchPhone);
    }
  }, [autoSearchPhone, autoSearchNonce, fetchOrdersForPhone]);

  const handleFormSubmit = (event) => {
    event.preventDefault();
    fetchOrdersForPhone(phoneInput);
  };

  const handleCopyOrderCode = async (orderCode) => {
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(orderCode);
        copied = true;
      }
    } catch {
      // Fall through to legacy textarea copy
    }
    if (!copied) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = orderCode;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }
    if (copied) {
      setCopiedCode(orderCode);
      onNotify?.(`Copied order code ${orderCode}`);
      window.setTimeout(() => {
        setCopiedCode((current) => (current === orderCode ? '' : current));
      }, 2000);
    } else {
      onNotify?.(`Order code: ${orderCode}`);
    }
  };

  return (
    <section
      id="my-orders"
      aria-labelledby="my-orders-heading"
      className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20"
    >
      <div className="bg-surface border border-hairline rounded-3xl p-4 sm:p-8 lg:p-10 shadow-xs">
        {/* Header + Mobile Number Search Form */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 sm:pb-8 border-b border-hairline">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-wider text-rose mb-2">
              Live Order Tracker · No Login Needed
            </p>
            <h2
              id="my-orders-heading"
              className="text-3xl sm:text-4xl font-semibold text-ink mb-2"
            >
              My Orders
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              Enter your 10-digit mobile number to view past and active cakes, confirm pending UPI
              payments, or check when your box is ready.
            </p>
          </div>

          <form
            onSubmit={handleFormSubmit}
            noValidate
            className="w-full lg:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <div className="flex items-center bg-canvas border border-hairline rounded-full overflow-hidden focus-within:ring-2 focus-within:ring-rose/30 focus-within:border-rose w-full sm:w-64 min-w-0">
              <span className="pl-4 pr-2.5 py-3 text-sm font-mono font-medium text-ink-muted shrink-0">
                +91
              </span>
              <input
                type="tel"
                inputMode="numeric"
                aria-label="10-digit Indian mobile number"
                value={formatIndianPhoneDisplay(phoneInput)}
                onChange={(e) => {
                  setPhoneInput(normalizeIndianPhoneInput(e.target.value));
                  if (error) setError('');
                }}
                placeholder="98765 43210"
                className="w-full min-w-0 pr-2 py-3 text-sm font-mono tabular-nums bg-transparent text-ink placeholder:text-ink-muted/60 focus:outline-none"
              />
              {phoneInput && (
                <button
                  type="button"
                  onClick={() => {
                    setPhoneInput('');
                    setError('');
                  }}
                  aria-label="Clear mobile number"
                  className="pr-3 pl-1 py-2 text-ink-muted hover:text-ink cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-cocoa hover:bg-cocoa-deep disabled:opacity-60 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cocoa"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" aria-hidden="true" />
                  <span>Find Orders</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Convenience shortcut for the number used earlier in this session */}
        {lastOrderedPhone && searchedPhone !== lastOrderedPhone && (
          <div className="pt-4 flex flex-wrap items-center gap-3 text-xs text-ink-muted">
            <span>Recent order on this device:</span>
            <button
              type="button"
              onClick={() => fetchOrdersForPhone(lastOrderedPhone)}
              className="font-mono font-semibold text-rose hover:text-rose-hover underline underline-offset-4 cursor-pointer"
            >
              Look up +91 {formatIndianPhoneDisplay(lastOrderedPhone)}
            </button>
          </div>
        )}

        {/* Validation / API Error Banner */}
        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {/* Results Body */}
        <div className="pt-8">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6" aria-busy="true">
              {[0, 1].map((idx) => (
                <div
                  key={idx}
                  className="bg-canvas border border-hairline rounded-2xl p-6 space-y-4 animate-pulse"
                >
                  <div className="flex justify-between">
                    <div className="h-5 w-28 bg-surface-warm rounded" />
                    <div className="h-5 w-32 bg-surface-warm rounded" />
                  </div>
                  <div className="h-4 w-3/4 bg-surface-warm rounded" />
                  <div className="h-4 w-1/2 bg-surface-warm rounded" />
                </div>
              ))}
            </div>
          ) : !hasSearched ? (
            <div className="bg-canvas border border-hairline rounded-2xl p-6 sm:p-10 text-center">
              <Search className="w-7 h-7 text-rose/70 mx-auto mb-3" aria-hidden="true" />
              <p className="font-display text-lg font-semibold text-ink mb-1">
                Look up your cake status anytime
              </p>
              <p className="text-sm text-ink-muted max-w-md mx-auto">
                Place a guest order from the menu or enter a 10-digit mobile number above to view
                your order code, items, and live kitchen progress.
              </p>
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-canvas border border-hairline rounded-2xl p-6 sm:p-10 text-center">
              <p className="font-display text-lg font-semibold text-ink mb-1">
                No orders found for +91 {formatIndianPhoneDisplay(searchedPhone)}
              </p>
              <p className="text-sm text-ink-muted max-w-md mx-auto">
                Double-check the mobile number used during checkout, or add a cake from the menu to
                place your first order.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                <span>
                  Showing <span className="font-mono font-semibold text-ink">{orders.length}</span>{' '}
                  order{orders.length === 1 ? '' : 's'} for{' '}
                  <span className="font-mono font-semibold text-ink">
                    +91 {formatIndianPhoneDisplay(searchedPhone)}
                  </span>
                </span>
                <div className="flex items-center gap-3">
                  {lastCheckedAt && (
                    <span className="text-[11px] text-ink-muted">
                      Checked {formatCheckedTime(lastCheckedAt)}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => fetchOrdersForPhone(searchedPhone, { isRefresh: true })}
                    disabled={isLoading || isRefreshing}
                    className="inline-flex items-center gap-1.5 font-semibold text-rose hover:text-rose-hover disabled:opacity-60 cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{isRefreshing ? 'Refreshing...' : 'Refresh status'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {orders.map((order) => {
                  const statusMeta = getStatusMeta(order.status, order.fulfillmentType);
                  const StatusIcon = statusMeta.icon;
                  const isHighlighted = highlightedOrderCode === order.orderCode;
                  const isCopied = copiedCode === order.orderCode;

                  return (
                    <article
                      key={order.orderCode}
                      className={`bg-canvas border rounded-2xl p-4 sm:p-6 min-w-0 flex flex-col justify-between gap-5 transition-colors ${
                        isHighlighted ? 'border-rose shadow-sm' : 'border-hairline'
                      }`}
                    >
                      <div className="space-y-4">
                        {/* Order Header Row */}
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-mono tabular-nums text-base sm:text-lg font-semibold text-ink">
                                {order.orderCode}
                              </h3>
                              <button
                                type="button"
                                onClick={() => handleCopyOrderCode(order.orderCode)}
                                aria-label={`Copy order code ${order.orderCode}`}
                                className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-ink-muted hover:text-ink bg-surface border border-hairline rounded-md transition-colors cursor-pointer"
                              >
                                {isCopied ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-700" aria-hidden="true" />
                                    <span className="text-emerald-700">Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3 text-rose" aria-hidden="true" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                              {isHighlighted && (
                                <span className="text-xs font-semibold text-rose">· Latest</span>
                              )}
                            </div>
                            <p className="text-xs text-ink-muted mt-0.5">
                              {order.customerName} · {formatOrderTime(order.createdAt)}
                            </p>
                          </div>

                          {/* Accessible Semantic Status Indicator (Icon + Explicit Label) */}
                          <div
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap ${statusMeta.surfaceClass} ${statusMeta.textClass}`}
                          >
                            <StatusIcon className={`w-3.5 h-3.5 shrink-0 ${statusMeta.iconClass}`} aria-hidden="true" />
                            <span>{statusMeta.label}</span>
                          </div>
                        </div>

                        {/* 3-Stage Visual Progress Track */}
                        <OrderProgressSteps
                          status={order.status}
                          fulfillmentType={order.fulfillmentType}
                        />

                        {/* Fulfillment + Full Unwrapped Note / Delivery Address */}
                        <div className="space-y-1.5 text-xs text-ink-muted">
                          <span className="inline-flex items-center gap-1.5 text-ink font-medium">
                            {order.fulfillmentType === 'DELIVERY' ? (
                              <>
                                <Truck className="w-3.5 h-3.5 text-rose shrink-0" aria-hidden="true" />
                                <span>Local Delivery · Free</span>
                              </>
                            ) : (
                              <>
                                <Store className="w-3.5 h-3.5 text-rose shrink-0" aria-hidden="true" />
                                <span>Bakery Pickup · Free</span>
                              </>
                            )}
                          </span>
                          {order.note && (
                            <p className="text-xs text-ink-muted leading-relaxed break-words">
                              <span className="font-medium text-ink">
                                {order.fulfillmentType === 'DELIVERY' ? 'Address & Note: ' : 'Note: '}
                              </span>
                              {order.note}
                            </p>
                          )}
                        </div>

                        {/* Item Breakdown */}
                        <div className="bg-surface border border-hairline rounded-xl p-3 sm:p-4 divide-y divide-hairline/70">
                          {order.items.map((item) => (
                            <div
                              key={item.id}
                              className="py-2 first:pt-0 last:pb-0 flex items-start justify-between gap-3 text-sm"
                            >
                              <div className="min-w-0">
                                <p className="font-medium text-ink leading-snug break-words">
                                  <span className="font-mono tabular-nums">{item.quantity}×</span>{' '}
                                  {item.cakeName}
                                </p>
                                <p className="text-xs text-ink-muted">
                                  {item.weightLabel} · {item.styleLabel}
                                </p>
                              </div>
                              <span className="font-mono tabular-nums text-sm font-semibold text-ink shrink-0">
                                {formatInr(item.lineTotal)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Card Footer: Total + Contextual Action */}
                      <div className="pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-[11px] text-ink-muted">Order Total</p>
                          <p className="font-mono tabular-nums text-lg font-semibold text-ink">
                            {formatInr(order.totalAmount)}
                          </p>
                        </div>

                        {order.status === 'PENDING_PAYMENT' && (
                          <button
                            type="button"
                            onClick={() => onOpenQrForOrder(order)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-rose hover:bg-rose-hover rounded-full transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Pay via UPI QR</span>
                          </button>
                        )}

                        {order.status === 'PROCESSING' && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose">
                            <ChefHat className="w-4 h-4" aria-hidden="true" />
                            <span>Preparing in our kitchen</span>
                          </span>
                        )}

                        {order.status === 'READY' && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            <span>
                              {order.fulfillmentType === 'DELIVERY'
                                ? 'Out for local drop'
                                : 'Ready at counter'}
                            </span>
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              {onNavigate && (
                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted border-t border-hairline/70">
                  <span>Need to edit a fresh order within 30 minutes or ask about delivery?</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('/contact')}
                    className="font-semibold text-rose hover:text-rose-hover underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    Contact Kitchen Desk
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
