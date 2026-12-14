import { CheckCircle2, X } from 'lucide-react';

export function Toast({ message, onDismiss }) {
  if (!message) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 left-4 sm:left-auto z-40 flex justify-center sm:justify-end pointer-events-none"
    >
      <div className="pointer-events-auto inline-flex items-center gap-2.5 max-w-full sm:max-w-md px-4 py-2.5 bg-cocoa-deep text-[#FCF8F4] text-xs font-medium rounded-full shadow-lg border border-white/10">
        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
        <span className="truncate">{message}</span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="ml-1 p-0.5 text-[#D8C5B8] hover:text-white transition-colors cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
