import { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import {
  BARISTA_PRESETS,
  ICE_LEVELS,
  LARGE_SIZE_SURCHARGE,
  SUGAR_LEVELS,
  TOPPINGS_CATALOG,
} from '../data/menu';
import type {
  CartItem,
  DrinkSize,
  IceLevel,
  MenuItem,
  SugarLevel,
} from '../types/shop';
import {
  buildCartLineKey,
  calculateItemUnitPrice,
  formatVnd,
} from '../utils/shopLogic';
import { ResilientImage } from './ResilientImage';

interface DrinkCustomizerModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onAddToCart: (cartItem: CartItem) => void;
}

function TasteMeter({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs text-muted">{label}</span>
      <div className="flex items-center gap-1" aria-label={`${label}: ${value} trên 5`}>
        {[1, 2, 3, 4, 5].map((step) => (
          <span
            key={step}
            className={`h-1.5 w-4 rounded-xs transition-colors duration-200 ${
              step <= value ? 'bg-accent' : 'bg-subtle'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export function DrinkCustomizerModal({
  item,
  onClose,
  onAddToCart,
}: DrinkCustomizerModalProps) {
  const [renderedItem, setRenderedItem] = useState<MenuItem | null>(item);
  const [visible, setVisible] = useState(false);

  const [size, setSize] = useState<DrinkSize>('M');
  const [sugar, setSugar] = useState<SugarLevel>('70%');
  const [ice, setIce] = useState<IceLevel>('Đá thường');
  const [selectedToppings, setSelectedToppings] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (item) {
      setRenderedItem(item);
      setSize('M');
      setSugar('70%');
      setIce('Đá thường');
      setSelectedToppings([]);
      setNote('');
      setQuantity(1);
      const raf = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(raf);
    }

    setVisible(false);
    const timer = window.setTimeout(() => setRenderedItem(null), 200);
    return () => window.clearTimeout(timer);
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [item, onClose]);

  if (!renderedItem) return null;

  const activeItem = renderedItem;

  const availableIceLevels = activeItem.allowHot
    ? ICE_LEVELS
    : ICE_LEVELS.filter((level) => level !== 'Nóng');

  const unitPrice = calculateItemUnitPrice(
    activeItem,
    size,
    selectedToppings,
    TOPPINGS_CATALOG
  );
  const lineTotal = unitPrice * quantity;

  const toggleTopping = (id: string) => {
    setSelectedToppings((prev) =>
      prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id]
    );
  };

  const handleConfirmAdd = () => {
    const chosenToppings = activeItem.customizable
      ? TOPPINGS_CATALOG.filter((t) => selectedToppings.includes(t.id))
      : [];
    const effectiveSize: DrinkSize = activeItem.customizable ? size : 'M';
    const effectiveSugar: SugarLevel | null = activeItem.customizable ? sugar : null;
    const effectiveIce: IceLevel | null = activeItem.customizable ? ice : null;

    const lineKey = buildCartLineKey(
      activeItem.id,
      effectiveSize,
      effectiveSugar,
      effectiveIce,
      chosenToppings.map((t) => t.id),
      note
    );

    onAddToCart({
      lineKey,
      itemId: activeItem.id,
      name: activeItem.name,
      category: activeItem.category,
      image: activeItem.image,
      size: effectiveSize,
      sugar: effectiveSugar,
      ice: effectiveIce,
      toppings: chosenToppings,
      note: note.trim(),
      unitPrice,
      quantity,
    });
    onClose();
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center bg-scrim p-0 backdrop-blur-[3px] transition-opacity duration-200 sm:items-center sm:p-6 ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="customizer-title"
        onClick={(e) => e.stopPropagation()}
        className={`flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl border border-hairline bg-surface shadow-2xl transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] sm:rounded-2xl ${
          visible
            ? 'translate-y-0 scale-100 opacity-100'
            : 'translate-y-4 scale-[0.98] opacity-0'
        }`}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-hairline px-6 py-4">
          <p className="text-xs font-medium text-accent">{activeItem.categoryLabel}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ tuỳ chỉnh"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-subtle hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            {activeItem.image && (
              <div className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl border border-hairline bg-subtle sm:w-40">
                <ResilientImage
                  src={activeItem.image}
                  alt={activeItem.name}
                  fallbackTitle={activeItem.name}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <h2
                id="customizer-title"
                className="font-serif text-2xl font-semibold text-ink"
              >
                {activeItem.name}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                {activeItem.description}
              </p>
              <p className="mt-2 text-xs text-muted">{activeItem.tastingNotes}</p>
            </div>
          </div>

          {/* Tasting intensity profile */}
          {activeItem.tasteProfile && (
            <div
              data-testid="taste-profile"
              className="mt-5 grid grid-cols-1 gap-2.5 rounded-xl border border-hairline bg-canvas/70 px-4 py-3.5 sm:grid-cols-3 sm:gap-4"
            >
              <TasteMeter label="Độ đậm" value={activeItem.tasteProfile.intensity} />
              <TasteMeter label="Độ ngọt" value={activeItem.tasteProfile.sweetness} />
              <TasteMeter label="Độ béo" value={activeItem.tasteProfile.creaminess} />
            </div>
          )}

          {activeItem.customizable && (
            <div className="mt-6 space-y-6 border-t border-hairline pt-6">
              {/* Barista 1-tap presets */}
              <div>
                <p className="text-sm font-semibold text-ink">Gợi ý từ quầy pha chế</p>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {BARISTA_PRESETS.map((preset) => {
                    const isMatched = sugar === preset.sugar && ice === preset.ice;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        aria-pressed={isMatched}
                        onClick={() => {
                          setSugar(preset.sugar);
                          setIce(preset.ice);
                        }}
                        className={`rounded-xl border px-3 py-2.5 text-left transition-all duration-150 active:scale-[0.98] ${
                          isMatched
                            ? 'border-accent bg-accent-soft text-ink'
                            : 'border-hairline bg-canvas/60 text-muted hover:border-strong-border hover:text-ink'
                        }`}
                      >
                        <span className="block text-xs font-semibold text-ink">
                          {preset.label}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-muted">
                          {preset.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Size */}
              <fieldset>
                <legend className="text-sm font-semibold text-ink">
                  Kích cỡ ly
                </legend>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {(['M', 'L'] as DrinkSize[]).map((option) => {
                    const active = size === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSize(option)}
                        className={`flex h-12 items-center justify-between rounded-xl border px-4 text-sm font-medium transition-all duration-150 active:scale-[0.98] ${
                          active
                            ? 'border-accent bg-accent-soft text-ink'
                            : 'border-hairline bg-surface text-muted hover:border-strong-border'
                        }`}
                      >
                        <span>{option === 'M' ? 'Size M (380ml)' : 'Size L (500ml)'}</span>
                        <span className="text-xs tabular-nums">
                          {option === 'M' ? 'Tiêu chuẩn' : `+${formatVnd(LARGE_SIZE_SURCHARGE)}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Sugar level */}
              <fieldset>
                <legend className="text-sm font-semibold text-ink">Mức đường</legend>
                <div className="mt-3 grid grid-cols-5 gap-2">
                  {SUGAR_LEVELS.map((level) => {
                    const active = sugar === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSugar(level)}
                        className={`h-10 rounded-lg border text-xs font-medium tabular-nums transition-all duration-150 active:scale-[0.97] ${
                          active
                            ? 'border-accent bg-accent text-accent-ink'
                            : 'border-hairline bg-surface text-muted hover:border-strong-border hover:text-ink'
                        }`}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Ice level */}
              <fieldset>
                <legend className="text-sm font-semibold text-ink">
                  Mức đá / Nhiệt độ
                </legend>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {availableIceLevels.map((level) => {
                    const active = ice === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setIce(level)}
                        className={`h-10 rounded-lg border px-2 text-xs font-medium transition-all duration-150 active:scale-[0.97] whitespace-nowrap ${
                          active
                            ? 'border-accent bg-accent text-accent-ink'
                            : 'border-hairline bg-surface text-muted hover:border-strong-border hover:text-ink'
                        }`}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Toppings */}
              <fieldset>
                <legend className="text-sm font-semibold text-ink">
                  Thêm topping (tuỳ chọn)
                </legend>
                <div className="mt-3 divide-y divide-hairline rounded-xl border border-hairline">
                  {TOPPINGS_CATALOG.map((topping) => {
                    const checked = selectedToppings.includes(topping.id);
                    return (
                      <button
                        key={topping.id}
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => toggleTopping(topping.id)}
                        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm transition-colors hover:bg-canvas"
                      >
                        <span className="flex items-center gap-3">
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded border transition-colors ${
                              checked
                                ? 'border-accent bg-accent text-accent-ink'
                                : 'border-strong-border bg-surface'
                            }`}
                          >
                            {checked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                          </span>
                          <span className="font-medium text-ink">{topping.name}</span>
                        </span>
                        <span className="text-xs font-medium text-muted tabular-nums">
                          +{formatVnd(topping.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>
          )}

          {/* Special note */}
          <div className="mt-6 border-t border-hairline pt-5">
            <label
              htmlFor="barista-note"
              className="block text-sm font-semibold text-ink"
            >
              Ghi chú cho quầy pha chế
            </label>
            <input
              id="barista-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ví dụ: Tách đá riêng, ít ngọt hơn một chút..."
              maxLength={120}
              className="mt-2 h-11 w-full rounded-lg border border-hairline bg-canvas px-3.5 text-sm text-ink transition-colors placeholder:text-muted/75 focus:border-accent focus:bg-surface focus:outline-none"
            />
          </div>
        </div>

        {/* Contiguous sticky purchase footer */}
        <div className="flex items-center justify-between gap-4 border-t border-hairline bg-surface px-6 py-4">
          <div className="inline-flex items-center rounded-lg border border-hairline">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Giảm số lượng"
              className="inline-flex h-11 w-10 items-center justify-center text-ink transition-colors hover:bg-canvas"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span
              data-testid="customizer-quantity"
              className="w-8 text-center text-sm font-semibold tabular-nums text-ink"
            >
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              aria-label="Tăng số lượng"
              className="inline-flex h-11 w-10 items-center justify-center text-ink transition-colors hover:bg-canvas"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleConfirmAdd}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-medium text-accent-ink transition-all duration-150 hover:bg-accent-hover active:scale-[0.98] whitespace-nowrap"
          >
            <span>Thêm vào giỏ</span>
            <span aria-hidden="true">·</span>
            <span data-testid="customizer-total" className="tabular-nums font-semibold">
              {formatVnd(lineTotal)}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
