import { CheckCircle2, ShoppingBag, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  title: string;
  detail: string;
  showCartAction?: boolean;
}

interface ToastNoticeProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
  onOpenCart: () => void;
}

export function ToastNotice({ toast, onDismiss, onOpenCart }: ToastNoticeProps) {
  if (!toast) return null;

  return (
    <div
      key={toast.id}
      role="status"
      aria-live="polite"
      data-testid="shop-toast"
      className="animate-toast-in fixed right-4 bottom-20 z-40 w-[calc(100vw-2rem)] max-w-sm rounded-xl border border-hairline bg-elevated/95 p-3.5 shadow-2xl backdrop-blur-md md:right-6 md:bottom-6"
    >
      <div className="flex items-start gap-3">
        <CheckCircle2
          className="mt-0.5 h-4 w-4 shrink-0 text-accent"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink">{toast.title}</p>
          <p className="mt-0.5 text-xs text-muted">{toast.detail}</p>
          {toast.showCartAction && (
            <button
              type="button"
              onClick={() => {
                onDismiss();
                onOpenCart();
              }}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-accent transition-colors hover:text-accent-hover"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mở giỏ hàng</span>
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Đóng thông báo"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-subtle hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
