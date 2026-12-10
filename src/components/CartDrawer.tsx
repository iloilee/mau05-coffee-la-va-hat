import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  FREE_DELIVERY_THRESHOLD,
  MENU_ITEMS,
  PICKUP_TIME_SLOTS,
  STORE_BRANCHES,
} from '../data/menu';
import type {
  CartItem,
  CheckoutFormInput,
  FulfillmentMethod,
  MenuItem,
  OrderRecord,
  PaymentMethod,
} from '../types/shop';
import {
  calculateCartTotals,
  formatVnd,
  getSuggestedPairings,
  validateCheckoutForm,
} from '../utils/shopLogic';

type DrawerStep = 'cart' | 'checkout' | 'confirmed';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (lineKey: string, delta: number) => void;
  onRemoveItem: (lineKey: string) => void;
  onQuickAddPairing: (item: MenuItem) => void;
  onPlaceOrder: (
    form: CheckoutFormInput,
    promoCode: string
  ) => OrderRecord;
  onOpenHistory: () => void;
}

function summarizeCartItem(item: CartItem): string {
  const parts: string[] = [];
  if (item.sugar || item.ice) {
    parts.push(`Size ${item.size}`);
  }
  if (item.sugar) {
    parts.push(`${item.sugar} đường`);
  }
  if (item.ice) {
    parts.push(item.ice);
  }
  if (item.toppings.length > 0) {
    parts.push(`+ ${item.toppings.map((t) => t.name).join(', ')}`);
  }
  return parts.join(' · ');
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onQuickAddPairing,
  onPlaceOrder,
  onOpenHistory,
}: CartDrawerProps) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);

  const [step, setStep] = useState<DrawerStep>('cart');
  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>('delivery');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoFeedbackError, setPromoFeedbackError] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [branchId, setBranchId] = useState(STORE_BRANCHES[0].id);
  const [pickupTime, setPickupTime] = useState(PICKUP_TIME_SLOTS[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [orderNote, setOrderNote] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (open) {
      setMounted(true);
      const raf = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(raf);
    }

    setVisible(false);
    const timer = window.setTimeout(() => setMounted(false), 240);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  useEffect(() => {
    if (open && items.length === 0 && step === 'checkout') {
      setStep('cart');
    }
  }, [open, items.length, step]);

  if (!mounted) return null;

  const totals = calculateCartTotals(items, fulfillment, appliedPromo);
  const suggestedPairings = getSuggestedPairings(items, MENU_ITEMS);

  const handleApplyPromo = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) {
      setAppliedPromo('');
      setPromoFeedbackError('Vui lòng nhập mã ưu đãi.');
      return;
    }
    const testTotals = calculateCartTotals(items, fulfillment, cleaned);
    if (!testTotals.promoResult.valid) {
      setAppliedPromo('');
      setPromoFeedbackError(
        testTotals.promoResult.error ?? 'Mã ưu đãi chưa đủ điều kiện áp dụng.'
      );
      return;
    }
    setAppliedPromo(cleaned);
    setPromoFeedbackError(null);
  };

  const handleClearPromo = () => {
    setAppliedPromo('');
    setPromoInput('');
    setPromoFeedbackError(null);
  };

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    const payload: CheckoutFormInput = {
      customerName,
      phone,
      fulfillment,
      address,
      branchId,
      pickupTime,
      paymentMethod,
      orderNote,
    };
    const errors = validateCheckoutForm(payload);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});
    const created = onPlaceOrder(payload, totals.promoResult.valid ? appliedPromo : '');
    setConfirmedOrder(created);
    setAppliedPromo('');
    setPromoInput('');
    setPromoFeedbackError(null);
    setOrderNote('');
    setStep('confirmed');
  };

  const handleCloseAndReset = () => {
    if (step === 'confirmed') {
      setStep('cart');
      setConfirmedOrder(null);
    }
    onClose();
  };

  const progressPercent = Math.min(
    100,
    Math.round((totals.subtotal / FREE_DELIVERY_THRESHOLD) * 100)
  );

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-end bg-scrim backdrop-blur-[3px] transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      role="presentation"
      onClick={handleCloseAndReset}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        onClick={(e) => e.stopPropagation()}
        className={`flex h-full w-full max-w-md flex-col border-l border-hairline bg-surface shadow-2xl transition-transform duration-240 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          visible ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between border-b border-hairline px-6 py-4">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Quay lại giỏ hàng"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-subtle hover:text-ink"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <h2
              id="cart-drawer-title"
              className="font-serif text-xl font-semibold text-ink"
            >
              {step === 'cart' && `Giỏ hàng (${totals.itemCount})`}
              {step === 'checkout' && 'Thông tin nhận hàng'}
              {step === 'confirmed' && 'Xác nhận đơn hàng'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCloseAndReset}
            aria-label="Đóng giỏ hàng"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-subtle hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        {step === 'confirmed' && confirmedOrder ? (
          <div className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-6">
            <div className="space-y-6">
              <div className="rounded-xl border border-accent/30 bg-accent-soft p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      Đơn hàng #{confirmedOrder.id} đã xác nhận
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Trạng thái: {confirmedOrder.status} · Dự kiến 15 – 25 phút
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2 border-b border-hairline pb-5 text-sm">
                <p className="font-semibold text-ink">Chi tiết người nhận</p>
                <p className="text-muted">
                  {confirmedOrder.customerName} · {confirmedOrder.phone}
                </p>
                {confirmedOrder.fulfillment === 'delivery' ? (
                  <p className="text-muted">Giao tới: {confirmedOrder.address}</p>
                ) : (
                  <p className="text-muted">
                    Lấy tại: {confirmedOrder.branchName} ({confirmedOrder.pickupTime})
                  </p>
                )}
                <p className="text-muted">
                  Thanh toán:{' '}
                  {confirmedOrder.paymentMethod === 'cod'
                    ? 'Tiền mặt khi nhận hàng (COD)'
                    : 'Chuyển khoản VietQR'}
                </p>
              </div>

              <div>
                <p className="text-sm font-semibold text-ink">Món đã đặt</p>
                <ul className="mt-3 divide-y divide-hairline text-sm">
                  {confirmedOrder.items.map((item) => (
                    <li
                      key={item.lineKey}
                      className="flex items-start justify-between gap-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-ink">
                          {item.quantity} × {item.name}
                        </p>
                        {summarizeCartItem(item) && (
                          <p className="mt-0.5 text-xs text-muted">
                            {summarizeCartItem(item)}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 font-medium tabular-nums text-ink">
                        {formatVnd(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 space-y-1.5 border-t border-hairline pt-4 text-sm">
                  <div className="flex justify-between text-muted">
                    <span>Tạm tính</span>
                    <span className="tabular-nums">{formatVnd(confirmedOrder.subtotal)}</span>
                  </div>
                  {confirmedOrder.discount > 0 && (
                    <div className="flex justify-between text-accent">
                      <span>Ưu đãi ({confirmedOrder.promoCode})</span>
                      <span className="tabular-nums">-{formatVnd(confirmedOrder.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-muted">
                    <span>Phí giao hàng</span>
                    <span className="tabular-nums">
                      {confirmedOrder.shippingFee === 0
                        ? 'Miễn phí'
                        : formatVnd(confirmedOrder.shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 text-base font-semibold text-ink">
                    <span>Tổng thanh toán</span>
                    <span className="tabular-nums">{formatVnd(confirmedOrder.total)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 border-t border-hairline pt-4">
              <button
                type="button"
                onClick={() => {
                  handleCloseAndReset();
                  onOpenHistory();
                }}
                className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-accent-ink transition-all hover:bg-accent-hover active:scale-[0.98]"
              >
                Xem lịch sử đơn hàng
              </button>
              <button
                type="button"
                onClick={handleCloseAndReset}
                className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-hairline text-sm font-medium text-ink transition-colors hover:bg-canvas"
              >
                Tiếp tục khám phá thực đơn
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <ShoppingBag className="h-9 w-9 stroke-[1.5] text-muted" aria-hidden="true" />
            <p className="mt-4 font-serif text-xl font-medium text-ink">
              Giỏ hàng đang trống
            </p>
            <p className="mt-1.5 max-w-xs text-sm text-muted">
              Hãy chọn một ly cà phê rang mới hoặc trà sữa ô long ủ chậm từ thực đơn hôm nay.
            </p>
            <a
              href="#menu"
              onClick={handleCloseAndReset}
              className="mt-6 inline-flex h-11 items-center rounded-lg bg-accent px-5 text-sm font-medium text-accent-ink transition-all hover:bg-accent-hover active:scale-[0.98]"
            >
              Xem thực đơn
            </a>
          </div>
        ) : step === 'cart' ? (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {/* Fulfillment segmented toggle with sliding highlight */}
              <div
                role="group"
                aria-label="Hình thức nhận món"
                className="relative grid grid-cols-2 rounded-xl border border-hairline bg-subtle p-1"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg bg-surface ring-1 ring-hairline transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{
                    transform:
                      fulfillment === 'pickup' ? 'translateX(100%)' : 'translateX(0)',
                  }}
                />
                <button
                  type="button"
                  aria-pressed={fulfillment === 'delivery'}
                  onClick={() => setFulfillment('delivery')}
                  className={`relative z-10 h-9 rounded-lg text-xs font-medium transition-colors ${
                    fulfillment === 'delivery'
                      ? 'text-ink'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  Giao tận nơi
                </button>
                <button
                  type="button"
                  aria-pressed={fulfillment === 'pickup'}
                  onClick={() => setFulfillment('pickup')}
                  className={`relative z-10 h-9 rounded-lg text-xs font-medium transition-colors ${
                    fulfillment === 'pickup'
                      ? 'text-ink'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  Đến quán lấy (0₫)
                </button>
              </div>

              {/* Free delivery progress */}
              {fulfillment === 'delivery' && (
                <div className="mt-4 rounded-xl border border-hairline bg-canvas px-4 py-3">
                  <p className="text-xs font-medium text-ink">
                    {totals.freeShippingRemaining > 0 ? (
                      <>
                        Thêm{' '}
                        <span className="tabular-nums font-semibold text-accent">
                          {formatVnd(totals.freeShippingRemaining)}
                        </span>{' '}
                        để được miễn phí giao hàng
                      </>
                    ) : (
                      'Đơn hàng của bạn đã đủ điều kiện miễn phí giao hàng.'
                    )}
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-hairline">
                    <div
                      className="h-full origin-left bg-accent transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      style={{ transform: `scaleX(${progressPercent / 100})` }}
                    />
                  </div>
                </div>
              )}

              {/* Cart items list */}
              <ul
                data-testid="cart-items-list"
                className="mt-5 divide-y divide-hairline"
              >
                {items.map((item) => {
                  const summary = summarizeCartItem(item);
                  return (
                    <li key={item.lineKey} className="py-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-semibold text-ink">{item.name}</h3>
                          {summary && (
                            <p className="mt-1 text-xs leading-relaxed text-muted">
                              {summary}
                            </p>
                          )}
                          {item.note && (
                            <p className="mt-1 text-xs italic text-muted">
                              Ghi chú: {item.note}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.lineKey)}
                          aria-label={`Xoá ${item.name} khỏi giỏ hàng`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-subtle hover:text-ink"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-hairline">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.lineKey, -1)}
                            aria-label={`Giảm số lượng ${item.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center text-ink transition-colors hover:bg-canvas"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums text-ink">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.lineKey, 1)}
                            aria-label={`Tăng số lượng ${item.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center text-ink transition-colors hover:bg-canvas"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold tabular-nums text-ink">
                          {formatVnd(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Smart pastry pairing upsell */}
              {suggestedPairings.length > 0 && (
                <div
                  data-testid="cart-pairings"
                  className="mt-5 rounded-xl border border-hairline bg-canvas/80 p-4"
                >
                  <p className="text-xs font-semibold text-ink">
                    Dùng kèm chuẩn vị
                  </p>
                  <div className="mt-2.5 divide-y divide-hairline">
                    {suggestedPairings.map((pastry) => (
                      <div
                        key={pastry.id}
                        className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-ink">
                            {pastry.name}
                          </p>
                          <p className="mt-0.5 text-xs tabular-nums text-muted">
                            {formatVnd(pastry.basePrice)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onQuickAddPairing(pastry)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-strong-border bg-surface px-2.5 text-xs font-medium text-ink transition-all hover:border-accent hover:bg-accent hover:text-accent-ink active:scale-[0.97] whitespace-nowrap shrink-0"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                          <span>Thêm</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Promo code */}
              <form
                onSubmit={handleApplyPromo}
                className="mt-5 border-t border-hairline pt-5"
              >
                <label
                  htmlFor="promo-code-input"
                  className="block text-xs font-semibold text-ink"
                >
                  Mã ưu đãi (thử LAHAT15 hoặc CHAOBAN)
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="promo-code-input"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Nhập mã giảm giá"
                    className="h-10 flex-1 rounded-lg border border-hairline bg-canvas px-3 text-sm uppercase text-ink transition-colors placeholder:normal-case placeholder:text-muted/75 focus:border-accent focus:bg-surface focus:outline-none"
                  />
                  {appliedPromo ? (
                    <button
                      type="button"
                      onClick={handleClearPromo}
                      className="h-10 rounded-lg border border-hairline px-4 text-xs font-medium text-ink transition-colors hover:bg-canvas whitespace-nowrap shrink-0"
                    >
                      Gỡ mã
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="h-10 rounded-lg border border-strong-border px-4 text-xs font-medium text-ink transition-all hover:border-accent hover:bg-accent hover:text-accent-ink active:scale-[0.98] whitespace-nowrap shrink-0"
                    >
                      Áp dụng
                    </button>
                  )}
                </div>

                {promoFeedbackError && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-danger">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{promoFeedbackError}</span>
                  </p>
                )}

                {totals.promoResult.valid && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-accent">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      Đã áp dụng {totals.promoResult.code}: {totals.promoResult.label}
                    </span>
                  </p>
                )}
              </form>
            </div>

            {/* Footer totals & CTA */}
            <div className="border-t border-hairline bg-canvas px-6 py-5">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-muted">
                  <span>Tạm tính</span>
                  <span data-testid="cart-subtotal" className="tabular-nums">
                    {formatVnd(totals.subtotal)}
                  </span>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-accent">
                    <span>Ưu đãi ({totals.promoResult.code})</span>
                    <span data-testid="cart-discount" className="tabular-nums font-medium">
                      -{formatVnd(totals.discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-muted">
                  <span>Phí giao hàng</span>
                  <span className="tabular-nums">
                    {totals.shippingFee === 0 ? 'Miễn phí' : formatVnd(totals.shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-hairline pt-2.5 text-base font-semibold text-ink">
                  <span>Tổng cộng</span>
                  <span data-testid="cart-total" className="tabular-nums">
                    {formatVnd(totals.total)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-lg bg-accent px-5 text-sm font-medium text-accent-ink transition-all hover:bg-accent-hover active:scale-[0.98]"
              >
                Tiến hành đặt hàng
              </button>
            </div>
          </>
        ) : (
          /* Checkout form step */
          <form onSubmit={handleCheckoutSubmit} noValidate className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-semibold text-ink"
                >
                  Họ và tên người nhận
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nguyễn Minh Anh"
                  className="mt-1.5 h-11 w-full rounded-lg border border-hairline bg-canvas px-3.5 text-sm text-ink transition-colors placeholder:text-muted/75 focus:border-accent focus:bg-surface focus:outline-none"
                />
                {formErrors.customerName && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-danger">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{formErrors.customerName}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-xs font-semibold text-ink"
                >
                  Số điện thoại
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0901 234 567"
                  className="mt-1.5 h-11 w-full rounded-lg border border-hairline bg-canvas px-3.5 text-sm tabular-nums text-ink transition-colors placeholder:text-muted/75 focus:border-accent focus:bg-surface focus:outline-none"
                />
                {formErrors.phone && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-danger">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{formErrors.phone}</span>
                  </p>
                )}
              </div>

              {fulfillment === 'delivery' ? (
                <div>
                  <label
                    htmlFor="checkout-address"
                    className="block text-xs font-semibold text-ink"
                  >
                    Địa chỉ giao hàng tại TP.HCM
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Số nhà, tên đường, phường, quận"
                    className="mt-1.5 h-11 w-full rounded-lg border border-hairline bg-canvas px-3.5 text-sm text-ink transition-colors placeholder:text-muted/75 focus:border-accent focus:bg-surface focus:outline-none"
                  />
                  {formErrors.address && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-danger">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{formErrors.address}</span>
                    </p>
                  )}
                </div>
              ) : (
                <>
                  <div>
                    <label
                      htmlFor="checkout-branch"
                      className="block text-xs font-semibold text-ink"
                    >
                      Chọn chi nhánh đến lấy
                    </label>
                    <select
                      id="checkout-branch"
                      value={branchId}
                      onChange={(e) => setBranchId(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-hairline bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none"
                    >
                      {STORE_BRANCHES.map((branch) => (
                        <option key={branch.id} value={branch.id}>
                          {branch.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-pickup-time"
                      className="block text-xs font-semibold text-ink"
                    >
                      Thời gian dự kiến đến lấy
                    </label>
                    <select
                      id="checkout-pickup-time"
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-hairline bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none"
                    >
                      {PICKUP_TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <fieldset className="pt-1">
                <legend className="text-xs font-semibold text-ink">
                  Phương thức thanh toán
                </legend>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    aria-pressed={paymentMethod === 'cod'}
                    onClick={() => setPaymentMethod('cod')}
                    className={`h-11 rounded-lg border px-3 text-xs font-medium transition-all active:scale-[0.98] ${
                      paymentMethod === 'cod'
                        ? 'border-accent bg-accent-soft text-ink'
                        : 'border-hairline bg-surface text-muted'
                    }`}
                  >
                    Tiền mặt (COD)
                  </button>
                  <button
                    type="button"
                    aria-pressed={paymentMethod === 'vietqr'}
                    onClick={() => setPaymentMethod('vietqr')}
                    className={`h-11 rounded-lg border px-3 text-xs font-medium transition-all active:scale-[0.98] ${
                      paymentMethod === 'vietqr'
                        ? 'border-accent bg-accent-soft text-ink'
                        : 'border-hairline bg-surface text-muted'
                    }`}
                  >
                    Chuyển khoản VietQR
                  </button>
                </div>
              </fieldset>

              <div>
                <label
                  htmlFor="checkout-note"
                  className="block text-xs font-semibold text-ink"
                >
                  Ghi chú giao hàng (tuỳ chọn)
                </label>
                <input
                  id="checkout-note"
                  type="text"
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  placeholder="Gọi trước khi đến, để tại quầy lễ tân..."
                  className="mt-1.5 h-11 w-full rounded-lg border border-hairline bg-canvas px-3.5 text-sm text-ink transition-colors placeholder:text-muted/75 focus:border-accent focus:bg-surface focus:outline-none"
                />
              </div>
            </div>

            <div className="border-t border-hairline bg-canvas px-6 py-5">
              <div className="mb-3 flex items-baseline justify-between text-sm">
                <span className="text-muted">
                  Tổng thanh toán ({totals.itemCount} món)
                </span>
                <span className="text-base font-semibold tabular-nums text-ink">
                  {formatVnd(totals.total)}
                </span>
              </div>
              <button
                type="submit"
                className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-accent px-5 text-sm font-medium text-accent-ink transition-all hover:bg-accent-hover active:scale-[0.98]"
              >
                Xác nhận đặt hàng · {formatVnd(totals.total)}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
