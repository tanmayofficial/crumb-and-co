import {
  AlertCircle,
  Loader2,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api.js';
import {
  formatIndianPhoneDisplay,
  formatInr,
  isValidIndianPhone,
  normalizeIndianPhoneInput,
} from '../lib/format.js';
import { CakeImage } from './CakeImage.jsx';

export function OrderDrawer({
  isOpen,
  onClose,
  bagItems,
  subtotalInr,
  defaultPhone = '',
  onQuantityDelta,
  onClearBag,
  onBrowseMenu,
  onOrderPlaced,
  onNavigate,
}) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState('PICKUP');
  const [note, setNote] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalBagQuantity = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  // Prefill returning customer's phone when opening the drawer if empty
  useEffect(() => {
    if (isOpen && !customerPhone && defaultPhone && isValidIndianPhone(defaultPhone)) {
      setCustomerPhone(defaultPhone);
    }
  }, [isOpen, defaultPhone, customerPhone]);

  // Close drawer on Escape key and prevent background scroll while open
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };

    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.overflow = previousBodyOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) {
    return null;
  }

  const validateForm = () => {
    const errors = {};
    const trimmedName = customerName.trim();

    if (trimmedName.length < 2) {
      errors.customerName = 'Please enter your full name (at least 2 characters).';
    } else if (trimmedName.length > 80) {
      errors.customerName = 'Name must be 80 characters or fewer.';
    }

    if (!isValidIndianPhone(customerPhone)) {
      errors.customerPhone = 'Enter a valid 10-digit Indian mobile number (starting with 6–9).';
    }

    if (fulfillmentType === 'DELIVERY' && note.trim().length < 10) {
      errors.note = 'Please enter your full delivery address (at least 10 characters).';
    }

    if (bagItems.length === 0) {
      errors.items = 'Add at least one cake to place an order.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        customerName: customerName.trim(),
        customerPhone: normalizeIndianPhoneInput(customerPhone),
        fulfillmentType,
        note: note.trim(),
        items: bagItems.map((item) => ({
          cakeId: item.cakeId,
          weightLabel: item.weightLabel,
          styleLabel: item.styleLabel,
          quantity: item.quantity,
        })),
      };

      const data = await apiRequest('/api/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      onClearBag();
      setNote('');
      setFieldErrors({});
      onOrderPlaced(data.order);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Could not place your order right now. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Order bag and guest checkout"
    >
      <button
        type="button"
        aria-label="Close order drawer"
        onClick={() => !isSubmitting && onClose()}
        className="fixed inset-0 bg-[#341F16]/45 backdrop-blur-[2px] cursor-pointer"
      />

      <aside className="relative z-10 w-full max-w-full sm:max-w-md bg-canvas h-dvh shadow-2xl sm:border-l border-hairline flex flex-col overflow-hidden">
        {/* Drawer Header */}
        <div className="px-4 sm:px-6 py-4 sm:py-5 [@media(max-height:600px)]:py-2.5 border-b border-hairline flex items-center justify-between gap-3 bg-surface shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl [@media(max-height:600px)]:text-base font-semibold text-ink truncate">
              Your Order Bag
            </h2>
            <p className="text-xs text-ink-muted truncate [@media(max-height:460px)]:hidden">
              Quick guest checkout · Pay via UPI QR next
            </p>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close drawer"
            className="w-10 h-10 [@media(max-height:600px)]:w-8 [@media(max-height:600px)]:h-8 rounded-full hover:bg-surface-warm flex items-center justify-center text-ink-muted hover:text-ink transition-colors cursor-pointer shrink-0 disabled:opacity-50"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {bagItems.length === 0 ? (
          /* Empty Bag State */
          <div className="flex-1 overflow-y-auto overscroll-contain flex flex-col items-center justify-center p-6 sm:p-8 [@media(max-height:500px)]:py-5 text-center">
            <div className="w-14 h-14 [@media(max-height:500px)]:w-11 [@media(max-height:500px)]:h-11 rounded-full bg-blush/80 text-rose flex items-center justify-center mb-3 sm:mb-4 shrink-0">
              <ShoppingBag className="w-6 h-6" aria-hidden="true" />
            </div>
            <p className="font-display text-xl [@media(max-height:500px)]:text-lg font-semibold text-ink mb-2">
              Your cake box is empty
            </p>
            <p className="text-sm text-ink-muted max-w-xs mb-5 sm:mb-6 leading-relaxed">
              Choose a weight and variation from our freshly baked 100% eggless cakes to start your
              guest order.
            </p>
            <button
              type="button"
              onClick={onBrowseMenu}
              className="px-6 py-3 text-sm font-semibold text-white bg-rose hover:bg-rose-hover rounded-full transition-colors cursor-pointer shrink-0"
            >
              Browse Cakes
            </button>
          </div>
        ) : (
          /* Active Cart + Guest Checkout Form (scrolls as one clean pane on short/rotated viewports) */
          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex-1 flex flex-col min-h-0 overflow-hidden [@media(max-height:600px)]:overflow-y-auto [@media(max-height:600px)]:overscroll-contain"
          >
            <div className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain [@media(max-height:600px)]:flex-none [@media(max-height:600px)]:overflow-visible p-4 sm:p-6 [@media(max-height:600px)]:py-4 space-y-5 sm:space-y-6 [@media(max-height:600px)]:space-y-4">
              {/* Itemized Cake Summary */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-ink-muted">
                    Selected Cakes ({totalBagQuantity})
                  </p>
                  <button
                    type="button"
                    onClick={onClearBag}
                    className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-rose transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Clear bag</span>
                  </button>
                </div>

                {bagItems.map((item) => (
                  <div
                    key={item.key}
                    className="bg-surface border border-hairline rounded-2xl p-3 sm:p-3.5 flex items-start gap-3"
                  >
                    <CakeImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-ink leading-snug break-words">
                        {item.name}
                      </p>
                      <p className="text-xs text-ink-muted truncate mt-0.5">
                        {item.weightLabel} · {item.styleLabel}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <p className="font-mono tabular-nums text-sm font-semibold text-rose">
                          {formatInr(item.unitPriceInr * item.quantity)}
                        </p>
                        <div className="inline-flex items-center gap-1.5 bg-surface-warm rounded-full p-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onQuantityDelta(item.key, -1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="w-7 h-7 rounded-full bg-surface text-ink hover:text-rose flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="font-mono tabular-nums text-xs font-semibold w-5 text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={item.quantity >= 20 || totalBagQuantity >= 25}
                            onClick={() => onQuantityDelta(item.key, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="w-7 h-7 rounded-full bg-rose text-white hover:bg-rose-hover disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Fulfillment Mode Toggle (Free Pickup vs. Free Local Delivery) */}
              <div className="pt-4 border-t border-hairline space-y-2.5">
                <p className="text-xs font-semibold text-ink">Pickup or Delivery</p>
                <div className="grid grid-cols-2 gap-1.5 sm:gap-2 p-1 bg-surface-warm rounded-xl">
                  <button
                    type="button"
                    aria-pressed={fulfillmentType === 'PICKUP'}
                    onClick={() => {
                      setFulfillmentType('PICKUP');
                      if (fieldErrors.note) {
                        setFieldErrors((prev) => ({ ...prev, note: undefined }));
                      }
                    }}
                    className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-2 sm:px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap min-w-0 cursor-pointer ${
                      fulfillmentType === 'PICKUP'
                        ? 'bg-surface text-ink shadow-xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    <Store className="w-4 h-4 text-rose shrink-0" aria-hidden="true" />
                    <span className="truncate">Pickup · Free</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={fulfillmentType === 'DELIVERY'}
                    onClick={() => setFulfillmentType('DELIVERY')}
                    className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-2 sm:px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap min-w-0 cursor-pointer ${
                      fulfillmentType === 'DELIVERY'
                        ? 'bg-surface text-ink shadow-xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    <Truck className="w-4 h-4 text-rose shrink-0" aria-hidden="true" />
                    <span className="truncate">Delivery · Free</span>
                  </button>
                </div>
              </div>

              {/* Guest Details Form */}
              <div className="space-y-4">
                <div>
                  <label htmlFor="guest-name" className="block text-xs font-semibold text-ink mb-1.5">
                    Your Name
                  </label>
                  <input
                    id="guest-name"
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={80}
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (fieldErrors.customerName) {
                        setFieldErrors((prev) => ({ ...prev, customerName: undefined }));
                      }
                    }}
                    placeholder="e.g. Ananya Sharma"
                    className={`w-full px-3.5 py-2.5 text-sm bg-surface border rounded-xl text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-2 focus:ring-rose/30 focus:border-rose ${
                      fieldErrors.customerName ? 'border-red-500' : 'border-hairline'
                    }`}
                  />
                  {fieldErrors.customerName && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.customerName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="guest-phone" className="block text-xs font-semibold text-ink mb-1.5">
                    Mobile Number (for My Orders lookup)
                  </label>
                  <div
                    className={`flex items-center bg-surface border rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-rose/30 focus-within:border-rose ${
                      fieldErrors.customerPhone ? 'border-red-500' : 'border-hairline'
                    }`}
                  >
                    <span className="px-3 py-2.5 text-sm font-mono font-medium text-ink-muted bg-surface-warm/70 border-r border-hairline shrink-0">
                      +91
                    </span>
                    <input
                      id="guest-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      required
                      value={formatIndianPhoneDisplay(customerPhone)}
                      onChange={(e) => {
                        setCustomerPhone(normalizeIndianPhoneInput(e.target.value));
                        if (fieldErrors.customerPhone) {
                          setFieldErrors((prev) => ({ ...prev, customerPhone: undefined }));
                        }
                      }}
                      placeholder="98765 43210"
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-transparent text-ink placeholder:text-ink-muted/60 focus:outline-none"
                    />
                  </div>
                  {fieldErrors.customerPhone && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.customerPhone}</p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="guest-note" className="text-xs font-semibold text-ink flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-rose" aria-hidden="true" />
                      <span>
                        {fulfillmentType === 'DELIVERY'
                          ? 'Delivery Address & Cake Message'
                          : 'Pickup Time & Cake Message'}
                      </span>
                      {fulfillmentType === 'DELIVERY' ? (
                        <span className="text-rose font-medium">(Required)</span>
                      ) : (
                        <span className="font-normal text-ink-muted">(Optional)</span>
                      )}
                    </label>
                    <span className="font-mono tabular-nums text-[11px] text-ink-muted">
                      {note.length}/300
                    </span>
                  </div>
                  <textarea
                    id="guest-note"
                    rows={3}
                    maxLength={300}
                    required={fulfillmentType === 'DELIVERY'}
                    value={note}
                    onChange={(e) => {
                      setNote(e.target.value);
                      if (fieldErrors.note) {
                        setFieldErrors((prev) => ({ ...prev, note: undefined }));
                      }
                    }}
                    placeholder={
                      fulfillmentType === 'DELIVERY'
                        ? 'Flat/house no., street, landmark, preferred slot, and optional cake inscription (e.g. Happy Birthday Aarav)...'
                        : 'Preferred pickup time (e.g. 6:30 PM today) and optional message to pipe on the cake...'
                    }
                    className={`w-full px-3.5 py-2.5 text-sm bg-surface border rounded-xl text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-2 focus:ring-rose/30 focus:border-rose resize-none ${
                      fieldErrors.note ? 'border-red-500' : 'border-hairline'
                    }`}
                  />
                  {fieldErrors.note && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.note}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Pinned Checkout Footer (scrolls seamlessly below form on short/rotated viewports) */}
            <div className="px-4 py-4 sm:px-6 sm:py-5 [@media(max-height:600px)]:py-3.5 border-t border-hairline bg-surface space-y-2.5 sm:space-y-3 shrink-0">
              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="space-y-1 text-xs">
                <div className="flex items-center justify-between gap-2 text-ink-muted">
                  <span>Cake Subtotal</span>
                  <span className="font-mono tabular-nums text-ink shrink-0">{formatInr(subtotalInr)}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-ink-muted">
                  <span>{fulfillmentType === 'DELIVERY' ? 'Local Delivery' : 'Bakery Pickup'}</span>
                  <span className="font-medium text-emerald-700 shrink-0">Free</span>
                </div>
                <div className="pt-1.5 border-t border-hairline flex items-center justify-between gap-2 text-sm">
                  <span className="font-semibold text-ink">Total Payable</span>
                  <span className="font-mono tabular-nums text-base sm:text-lg font-semibold text-ink shrink-0">
                    {formatInr(subtotalInr)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 sm:py-3.5 px-5 text-sm font-semibold text-white bg-rose hover:bg-rose-hover disabled:opacity-60 rounded-full shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Placing Order...</span>
                  </>
                ) : (
                  <span>Place Order · {formatInr(subtotalInr)}</span>
                )}
              </button>

              {onNavigate && (
                <p className="text-[11px] text-ink-muted text-center leading-relaxed">
                  By placing an order, you agree to our{' '}
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate('/terms');
                    }}
                    className="text-ink underline underline-offset-2 hover:text-rose cursor-pointer"
                  >
                    Terms
                  </button>{' '}
                  &amp;{' '}
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate('/privacy');
                    }}
                    className="text-ink underline underline-offset-2 hover:text-rose cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                  .
                </p>
              )}
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}
