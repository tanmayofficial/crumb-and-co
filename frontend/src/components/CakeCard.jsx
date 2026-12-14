import { Minus, Plus, Star } from 'lucide-react';
import { useState } from 'react';
import { CakeImage } from './CakeImage.jsx';

export function buildVariantKey(cakeId, weightLabel, styleLabel) {
  return `${cakeId}::${weightLabel}::${styleLabel}`;
}

export function CakeCard({ cake, cart, totalBagCount = 0, formatInr, onUpdateCart }) {
  const [weightIdx, setWeightIdx] = useState(0);
  const [styleIdx, setStyleIdx] = useState(0);

  const selectedWeight = cake.weights[weightIdx] ?? cake.weights[0];
  const selectedStyle = cake.styles[styleIdx] ?? cake.styles[0];
  const unitPriceInr = selectedWeight.priceInr + selectedStyle.priceDeltaInr;

  const variantKey = buildVariantKey(cake.id, selectedWeight.label, selectedStyle.label);
  const activeQty = cart[variantKey]?.quantity ?? 0;

  // Count any other variations of this same cake already in the bag
  const otherVariationsQty = Object.entries(cart).reduce((sum, [key, entry]) => {
    if (entry.cakeId === cake.id && key !== variantKey) {
      return sum + entry.quantity;
    }
    return sum;
  }, 0);

  return (
    <article className="group bg-surface border border-hairline rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] bg-surface-warm overflow-hidden">
        <CakeImage
          src={cake.imageUrl}
          alt={cake.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col min-w-0">
        {/* Clean Unboxed Metadata */}
        <div className="flex items-center justify-between gap-2 text-xs text-ink-muted mb-1.5">
          <span className="truncate">
            100% Eggless · {selectedWeight.serves}
          </span>
          <span className="inline-flex items-center gap-1 shrink-0 font-mono tabular-nums text-ink">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-current" aria-hidden="true" />
            {cake.rating}
          </span>
        </div>

        <h3 className="text-lg font-semibold text-ink leading-snug mb-1">
          {cake.name}
        </h3>

        <p className="text-xs text-rose font-medium mb-2">
          {cake.flavor}
          {cake.featuredNote ? ` · ${cake.featuredNote}` : ''}
        </p>

        <p className="text-sm text-ink-muted leading-relaxed mb-4 flex-1">
          {cake.description}
        </p>

        {/* Interactive Weight / Size Variations */}
        <div className="space-y-3 mb-4 pt-3 border-t border-hairline/70">
          <div>
            <p className="text-[11px] font-semibold text-ink-muted mb-1.5">Select Weight</p>
            <div className="flex flex-wrap gap-1.5">
              {cake.weights.map((weight, idx) => {
                const isSelected = idx === weightIdx;
                return (
                  <button
                    key={weight.label}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setWeightIdx(idx)}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'bg-cocoa text-white border-cocoa'
                        : 'bg-canvas text-ink border-hairline hover:border-cocoa/40'
                    }`}
                  >
                    {weight.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Style / Dietary Variations */}
          <div>
            <p className="text-[11px] font-semibold text-ink-muted mb-1.5">Variation</p>
            <div className="flex flex-wrap gap-1.5">
              {cake.styles.map((style, idx) => {
                const isSelected = idx === styleIdx;
                return (
                  <button
                    key={style.label}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setStyleIdx(idx)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'bg-blush text-rose border-rose/40'
                        : 'bg-surface text-ink-muted border-hairline hover:text-ink hover:border-cocoa/30'
                    }`}
                  >
                    {style.label}
                    {style.priceDeltaInr > 0 ? ` (+₹${style.priceDeltaInr})` : ''}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Price & Variation-Aware Cart Control */}
        <div className="pt-3.5 border-t border-hairline flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="font-mono tabular-nums text-lg font-semibold text-ink block leading-none">
              {formatInr(unitPriceInr)}
            </span>
            {otherVariationsQty > 0 && (
              <span className="text-[11px] text-ink-muted mt-1 block truncate">
                +{otherVariationsQty} other option{otherVariationsQty > 1 ? 's' : ''} in bag
              </span>
            )}
          </div>

          {activeQty === 0 ? (
            <button
              type="button"
              onClick={() => onUpdateCart(cake, selectedWeight, selectedStyle, 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-rose hover:bg-rose-hover rounded-full transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add to Bag</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 bg-blush/80 rounded-full p-1">
              <button
                type="button"
                onClick={() => onUpdateCart(cake, selectedWeight, selectedStyle, -1)}
                aria-label={`Remove one ${cake.name} (${selectedWeight.label}, ${selectedStyle.label})`}
                className="w-7 h-7 rounded-full bg-surface text-ink hover:text-rose flex items-center justify-center transition-colors cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <span className="font-mono tabular-nums text-xs font-semibold text-ink min-w-[1.5rem] text-center">
                {activeQty}
              </span>
              <button
                type="button"
                disabled={activeQty >= 20 || totalBagCount >= 25}
                onClick={() => onUpdateCart(cake, selectedWeight, selectedStyle, 1)}
                aria-label={`Add one more ${cake.name} (${selectedWeight.label}, ${selectedStyle.label})`}
                className="w-7 h-7 rounded-full bg-rose text-white hover:bg-rose-hover disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
