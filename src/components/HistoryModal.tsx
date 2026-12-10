import { useEffect, useState } from 'react';
import { Calendar, Receipt, RotateCcw, X } from 'lucide-react';
import type { OrderRecord, ReservationRecord } from '../types/shop';
import { formatVnd } from '../utils/shopLogic';

interface HistoryModalProps {
  open: boolean;
  orders: OrderRecord[];
  reservations: ReservationRecord[];
  onClose: () => void;
  onReorder: (order: OrderRecord) => void;
}

export function HistoryModal({
  open,
  orders,
  reservations,
  onClose,
  onReorder,
}: HistoryModalProps) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const [tab, setTab] = useState<'orders' | 'reservations'>('orders');

  useEffect(() => {
    if (open) {
      setMounted(true);
      const raf = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(raf);
    }

    setVisible(false);
    const timer = window.setTimeout(() => setMounted(false), 200);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-scrim p-4 backdrop-blur-[3px] transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-modal-title"
        onClick={(e) => e.stopPropagation()}
        className={`flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-hairline bg-surface shadow-2xl transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          visible
            ? 'translate-y-0 scale-100 opacity-100'
            : 'translate-y-4 scale-[0.98] opacity-0'
        }`}
      >
        <div className="flex items-center justify-between border-b border-hairline px-6 py-4">
          <h2
            id="history-modal-title"
            className="font-serif text-xl font-semibold text-ink"
          >
            Lịch sử đặt món &amp; giữ bàn
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng lịch sử đơn hàng"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-subtle hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-hairline px-6 py-3">
          <div className="inline-flex gap-1 rounded-xl border border-hairline bg-subtle p-1">
            <button
              type="button"
              aria-pressed={tab === 'orders'}
              onClick={() => setTab('orders')}
              className={`h-9 rounded-lg px-4 text-xs font-medium transition-colors whitespace-nowrap ${
                tab === 'orders'
                  ? 'bg-surface text-ink ring-1 ring-hairline'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Đơn đặt món ({orders.length})
            </button>
            <button
              type="button"
              aria-pressed={tab === 'reservations'}
              onClick={() => setTab('reservations')}
              className={`h-9 rounded-lg px-4 text-xs font-medium transition-colors whitespace-nowrap ${
                tab === 'reservations'
                  ? 'bg-surface text-ink ring-1 ring-hairline'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Lịch đặt bàn ({reservations.length})
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {tab === 'orders' ? (
            orders.length === 0 ? (
              <div className="py-12 text-center">
                <Receipt
                  className="mx-auto h-8 w-8 stroke-[1.5] text-muted"
                  aria-hidden="true"
                />
                <p className="mt-3 font-serif text-lg text-ink">Chưa có đơn hàng nào</p>
                <p className="mt-1 text-sm text-muted">
                  Các đơn cà phê &amp; trà sữa bạn đặt sẽ được lưu lại tại đây.
                </p>
              </div>
            ) : (
              <div data-testid="orders-history-list" className="divide-y divide-hairline">
                {orders.map((order) => (
                  <article key={order.id} className="py-4 first:pt-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold text-ink">
                        Đơn #{order.id}
                        <span className="ml-2 font-normal text-accent">
                          · {order.status}
                        </span>
                      </p>
                      <span className="text-sm font-semibold tabular-nums text-ink">
                        {formatVnd(order.total)}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-muted">
                      {order.customerName} · {order.phone} ·{' '}
                      {order.fulfillment === 'delivery'
                        ? `Giao tới ${order.address}`
                        : `Lấy tại ${order.branchName}`}
                    </p>

                    <ul className="mt-2.5 space-y-1 text-xs text-ink">
                      {order.items.map((line) => {
                        const opts = [
                          line.sugar || line.ice ? `Size ${line.size}` : null,
                          line.sugar ? `${line.sugar} đường` : null,
                          line.ice ?? null,
                          line.toppings.length > 0
                            ? `+ ${line.toppings.map((t) => t.name).join(', ')}`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(' · ');
                        return (
                          <li key={line.lineKey} className="flex justify-between gap-2">
                            <span>
                              {line.quantity} × {line.name}
                              {opts ? ` (${opts})` : ''}
                            </span>
                            <span className="shrink-0 tabular-nums text-muted">
                              {formatVnd(line.unitPrice * line.quantity)}
                            </span>
                          </li>
                        );
                      })}
                    </ul>

                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        onClick={() => onReorder(order)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-strong-border bg-canvas px-3 text-xs font-medium text-ink transition-all hover:border-accent hover:bg-accent hover:text-accent-ink active:scale-[0.98]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Đặt lại đơn này</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )
          ) : reservations.length === 0 ? (
            <div className="py-12 text-center">
              <Calendar
                className="mx-auto h-8 w-8 stroke-[1.5] text-muted"
                aria-hidden="true"
              />
              <p className="mt-3 font-serif text-lg text-ink">Chưa có lịch đặt bàn</p>
              <p className="mt-1 text-sm text-muted">
                Bạn có thể đặt trước chỗ ngồi tại mục Không gian ở cuối trang.
              </p>
            </div>
          ) : (
            <div data-testid="reservations-history-list" className="divide-y divide-hairline">
              {reservations.map((res) => (
                <article key={res.id} className="py-4 first:pt-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-ink">
                      Mã đặt bàn #{res.id}
                    </p>
                    <span className="text-xs font-medium tabular-nums text-accent">
                      {res.timeSlot} · {res.date}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-ink">{res.branchName}</p>
                  <p className="mt-1 text-xs text-muted">
                    {res.guestName} · {res.phone} · {res.guests} khách
                    {res.note ? ` · ${res.note}` : ''}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
