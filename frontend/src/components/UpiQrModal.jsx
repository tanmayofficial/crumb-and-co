import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  QrCode,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api.js';
import { formatInr } from '../lib/format.js';

const DEMO_UPI_ID = 'crumbandco@upi';

// Deterministic 21x21 QR-style matrix (Version 1 layout with 3 finder patterns)
// Pure inline SVG so it renders crisply at any DPI with zero external network dependencies.
const STATIC_QR_MATRIX = [
  '111111101011001111111',
  '100000100100101000001',
  '101110101101001011101',
  '101110100011101011101',
  '101110101010001011101',
  '100000100101101000001',
  '111111101010101111111',
  '000000001100100000000',
  '101101110110010110101',
  '010010011001101001010',
  '110110101110110110110',
  '001001010011001001001',
  '101110111000101110101',
  '000000001011010010010',
  '111111100100101011011',
  '100000101101010100100',
  '101110100011101110111',
  '101110101010010001001',
  '101110100101101101101',
  '100000101100010010010',
  '111111101011101101101',
];

function StaticUpiQrSvg({ orderCode }) {
  return (
    <svg
      viewBox="0 0 25 25"
      className="w-44 h-44 sm:w-52 sm:h-52 [@media(max-height:560px)]:w-36 [@media(max-height:560px)]:h-36 mx-auto"
      role="img"
      aria-label={`Static UPI payment QR code for order ${orderCode}`}
      shapeRendering="crispEdges"
    >
      <rect width="25" height="25" fill="#FFFFFF" rx="1.5" />
      {STATIC_QR_MATRIX.map((row, y) =>
        row.split('').map((cell, x) =>
          cell === '1' ? (
            <rect
              key={`${x}-${y}`}
              x={x + 2}
              y={y + 2}
              width="1"
              height="1"
              fill="#341F16"
            />
          ) : null
        )
      )}
    </svg>
  );
}

export function UpiQrModal({ order, onClose, onPaymentConfirmed, onPayLater, onNotify }) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [error, setError] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    if (!order) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isConfirming) {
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
  }, [order, isConfirming, onClose]);

  useEffect(() => {
    setError('');
    setCopiedUpi(false);
    setCopiedCode(false);
  }, [order?.orderCode]);

  if (!order) {
    return null;
  }

  const copyText = async (text) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fall through to legacy textarea copy
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  };

  const handleCopyUpi = async () => {
    const copied = await copyText(DEMO_UPI_ID);
    if (copied) {
      setCopiedUpi(true);
      onNotify?.(`Copied UPI ID ${DEMO_UPI_ID}`);
      window.setTimeout(() => setCopiedUpi(false), 2000);
    } else {
      onNotify?.(`UPI ID: ${DEMO_UPI_ID}`);
    }
  };

  const handleCopyCode = async () => {
    const copied = await copyText(order.orderCode);
    if (copied) {
      setCopiedCode(true);
      onNotify?.(`Copied order code ${order.orderCode}`);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } else {
      onNotify?.(`Order code: ${order.orderCode}`);
    }
  };

  const handleConfirmPayment = async () => {
    setError('');
    setIsConfirming(true);
    try {
      const data = await apiRequest(
        `/api/orders/${encodeURIComponent(order.orderCode)}/confirm-payment`,
        {
          method: 'POST',
          body: JSON.stringify({ customerPhone: order.customerPhone }),
        }
      );
      onPaymentConfirmed(data.order);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not confirm payment right now. Please try again.'
      );
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upi-qr-modal-title"
    >
      <button
        type="button"
        aria-label="Close payment modal"
        onClick={() => !isConfirming && onClose()}
        className="fixed inset-0 bg-[#341F16]/55 backdrop-blur-[2px] cursor-pointer"
      />

      <div className="relative z-10 w-full max-w-md [@media(max-height:560px)_and_(min-width:540px)]:max-w-2xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] overflow-y-auto overflow-x-hidden overscroll-contain bg-canvas border border-hairline rounded-3xl shadow-2xl my-auto">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 sm:py-5 [@media(max-height:560px)]:py-2.5 bg-surface border-b border-hairline flex items-start justify-between gap-3 sticky top-0 z-10">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wider text-rose mb-0.5 sm:mb-1">
              Step 2 of 2 · UPI QR Payment
            </p>
            <h2
              id="upi-qr-modal-title"
              className="font-display text-lg sm:text-2xl [@media(max-height:560px)]:text-lg font-semibold text-ink leading-tight"
            >
              Scan &amp; Pay to Start Baking
            </h2>
          </div>
          <button
            type="button"
            disabled={isConfirming}
            onClick={onClose}
            aria-label="Close payment modal"
            className="w-9 h-9 [@media(max-height:560px)]:w-8 [@media(max-height:560px)]:h-8 rounded-full hover:bg-surface-warm flex items-center justify-center text-ink-muted hover:text-ink transition-colors cursor-pointer shrink-0 disabled:opacity-50"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-4 sm:p-6 [@media(max-height:560px)]:p-4 grid grid-cols-1 [@media(max-height:560px)_and_(min-width:540px)]:grid-cols-12 gap-4 sm:gap-5 items-start">
          {/* 1. Order Code & Total Strip (Top in portrait, top-right in rotated landscape) */}
          <div className="[@media(max-height:560px)_and_(min-width:540px)]:col-start-6 [@media(max-height:560px)_and_(min-width:540px)]:col-span-7 [@media(max-height:560px)_and_(min-width:540px)]:row-start-1 bg-surface border border-hairline rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-ink-muted mb-0.5">Order Code</p>
              <div className="flex items-center gap-2">
                <p className="font-mono tabular-nums text-base sm:text-lg font-semibold text-ink">
                  {order.orderCode}
                </p>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  aria-label={`Copy order code ${order.orderCode}`}
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-ink-muted hover:text-ink bg-surface-warm/70 hover:bg-blush/60 border border-hairline rounded-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copiedCode ? (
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
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs text-ink-muted mb-0.5">Amount to Pay</p>
              <p className="font-mono tabular-nums text-xl sm:text-2xl font-semibold text-rose">
                {formatInr(order.totalAmount)}
              </p>
            </div>
          </div>

          {/* 2. Static UPI QR Frame + Copy UPI ID (Middle in portrait, full left pane in rotated landscape) */}
          <div className="[@media(max-height:560px)_and_(min-width:540px)]:col-start-1 [@media(max-height:560px)_and_(min-width:540px)]:col-span-5 [@media(max-height:560px)_and_(min-width:540px)]:row-start-1 [@media(max-height:560px)_and_(min-width:540px)]:row-span-2 bg-surface border border-hairline rounded-2xl p-4 sm:p-5 [@media(max-height:560px)]:p-3.5 text-center space-y-3 sm:space-y-4">
            <div className="inline-block p-2.5 sm:p-3 bg-white rounded-2xl border border-hairline shadow-xs">
              <StaticUpiQrSvg orderCode={order.orderCode} />
            </div>

            <div className="flex items-center justify-between gap-2 px-3 py-2 bg-surface-warm/70 border border-hairline rounded-xl text-left">
              <div className="min-w-0">
                <p className="text-[11px] text-ink-muted">Crumb &amp; Co. Demo UPI ID</p>
                <p className="font-mono text-xs sm:text-sm font-medium text-ink truncate">
                  {DEMO_UPI_ID}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyUpi}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-ink bg-surface hover:bg-blush/60 border border-hairline rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedUpi ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    <span className="text-emerald-700">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-rose" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-[11px] sm:text-xs text-ink-muted">
              Works with GPay · PhonePe · Paytm · BHIM UPI
            </p>
          </div>

          {/* 3. Scan Instructions & Payment Actions (Bottom in portrait, bottom-right in rotated landscape) */}
          <div className="[@media(max-height:560px)_and_(min-width:540px)]:col-start-6 [@media(max-height:560px)_and_(min-width:540px)]:col-span-7 [@media(max-height:560px)_and_(min-width:540px)]:row-start-2 space-y-3.5 sm:space-y-4">
            <ol className="space-y-1.5 text-xs text-ink-muted pl-1">
              <li>
                <span className="font-mono font-semibold text-rose mr-2">01</span>
                Open any UPI app and scan the QR code or enter{' '}
                <span className="font-mono text-ink">{DEMO_UPI_ID}</span>.
              </li>
              <li>
                <span className="font-mono font-semibold text-rose mr-2">02</span>
                Pay <span className="font-mono font-semibold text-ink">{formatInr(order.totalAmount)}</span>{' '}
                and mention <span className="font-mono text-ink">{order.orderCode}</span> in remarks.
              </li>
              <li>
                <span className="font-mono font-semibold text-rose mr-2">03</span>
                Tap <span className="font-semibold text-ink">“I Have Paid”</span> below to move your
                cake straight into kitchen processing.
              </li>
            </ol>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-2 pt-1">
              <button
                type="button"
                disabled={isConfirming}
                onClick={handleConfirmPayment}
                className="w-full py-3 sm:py-3.5 px-5 text-sm font-semibold text-white bg-rose hover:bg-rose-hover disabled:opacity-60 rounded-full shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
              >
                {isConfirming ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Confirming Payment...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>I Have Paid · {formatInr(order.totalAmount)}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={isConfirming}
                onClick={() => onPayLater(order)}
                className="w-full py-2 px-4 text-xs font-semibold text-ink-muted hover:text-ink transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pay Later · View in My Orders</span>
              </button>
            </div>

            <p className="text-[11px] text-ink-muted text-center flex items-center justify-center gap-1.5 pt-2 border-t border-hairline/70">
              <ShieldCheck className="w-3.5 h-3.5 text-cocoa shrink-0" aria-hidden="true" />
              <span>Demo checkout · No live payment gateway is charged</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
