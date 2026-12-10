import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { DrinkCustomizerModal } from './components/DrinkCustomizerModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HistoryModal } from './components/HistoryModal';
import { MenuSection } from './components/MenuSection';
import { StoryAndSpaceSection } from './components/StoryAndSpaceSection';
import { ToastNotice, type ToastMessage } from './components/ToastNotice';
import { MENU_ITEMS, STORE_BRANCHES } from './data/menu';
import type {
  CartItem,
  CheckoutFormInput,
  MenuFilterCategory,
  MenuItem,
  MenuSort,
  OrderRecord,
  ReservationInput,
  ReservationRecord,
} from './types/shop';
import {
  buildQuickAddCartItem,
  calculateCartTotals,
  countByCategory,
  filterAndSortMenu,
  formatVnd,
  generateReferenceCode,
} from './utils/shopLogic';
import {
  loadCart,
  loadOrders,
  loadReservations,
  saveCart,
  saveOrders,
  saveReservations,
} from './utils/storage';

export default function App() {
  const [activeCategory, setActiveCategory] = useState<MenuFilterCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<MenuSort>('popular');

  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [orders, setOrders] = useState<OrderRecord[]>(() => loadOrders());
  const [reservations, setReservations] = useState<ReservationRecord[]>(() =>
    loadReservations()
  );

  const [cartPulseKey, setCartPulseKey] = useState(0);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  useEffect(() => {
    saveReservations(reservations);
  }, [reservations]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((next: Omit<ToastMessage, 'id'>) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ ...next, id: Date.now() });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3600);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const categoryCounts = useMemo(() => countByCategory(MENU_ITEMS), []);

  const filteredMenu = useMemo(
    () => filterAndSortMenu(MENU_ITEMS, activeCategory, searchQuery, sortBy),
    [activeCategory, searchQuery, sortBy]
  );

  const totalCartItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const mergeCartItems = useCallback((incomingList: CartItem[]) => {
    setCart((prev) => {
      const next = [...prev];
      for (const incoming of incomingList) {
        const existingIndex = next.findIndex((item) => item.lineKey === incoming.lineKey);
        if (existingIndex === -1) {
          next.push(incoming);
        } else {
          next[existingIndex] = {
            ...next[existingIndex],
            quantity: next[existingIndex].quantity + incoming.quantity,
          };
        }
      }
      return next;
    });
    setCartPulseKey((k) => k + 1);
  }, []);

  const handleAddToCart = (incoming: CartItem) => {
    mergeCartItems([incoming]);
    showToast({
      title: `Đã thêm ${incoming.quantity} × ${incoming.name}`,
      detail:
        incoming.sugar && incoming.ice
          ? `Size ${incoming.size} · ${incoming.sugar} đường · ${incoming.ice}`
          : `${formatVnd(incoming.unitPrice * incoming.quantity)}`,
      showCartAction: true,
    });
  };

  const handleQuickAddItem = (item: MenuItem) => {
    const quickItem = buildQuickAddCartItem(item);
    mergeCartItems([quickItem]);
    showToast({
      title: `Đã thêm ${item.name}`,
      detail: item.customizable
        ? `Chuẩn quán: Size M · 70% đường · Đá thường`
        : `${formatVnd(item.basePrice)} · Đã thêm vào giỏ`,
      showCartAction: true,
    });
  };

  const handleQuickAddPairing = (item: MenuItem) => {
    const quickItem = buildQuickAddCartItem(item);
    mergeCartItems([quickItem]);
  };

  const handleReorder = (order: OrderRecord) => {
    mergeCartItems(order.items);
    setHistoryOpen(false);
    setCartOpen(true);
    showToast({
      title: `Đã thêm lại món từ đơn #${order.id}`,
      detail: 'Bạn có thể điều chỉnh số lượng trước khi xác nhận đặt hàng.',
    });
  };

  const handleUpdateQuantity = (lineKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.lineKey === lineKey
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (lineKey: string) => {
    setCart((prev) => prev.filter((item) => item.lineKey !== lineKey));
  };

  const handlePlaceOrder = (
    form: CheckoutFormInput,
    promoCode: string
  ): OrderRecord => {
    const totals = calculateCartTotals(cart, form.fulfillment, promoCode);
    const branch = STORE_BRANCHES.find((b) => b.id === form.branchId);
    const order: OrderRecord = {
      id: generateReferenceCode('LH', orders.length),
      createdAt: new Date().toISOString(),
      status: 'Đang pha chế',
      items: cart,
      subtotal: totals.subtotal,
      discount: totals.discount,
      shippingFee: totals.shippingFee,
      total: totals.total,
      promoCode: totals.promoResult.valid ? totals.promoResult.code : null,
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      fulfillment: form.fulfillment,
      address: form.fulfillment === 'delivery' ? form.address.trim() : undefined,
      branchName: form.fulfillment === 'pickup' ? branch?.name : undefined,
      pickupTime: form.fulfillment === 'pickup' ? form.pickupTime : undefined,
      paymentMethod: form.paymentMethod,
      orderNote: form.orderNote.trim() || undefined,
    };

    setOrders((prev) => [order, ...prev]);
    setCart([]);
    return order;
  };

  const handleCreateReservation = (input: ReservationInput): ReservationRecord => {
    const branch =
      STORE_BRANCHES.find((b) => b.id === input.branchId) ?? STORE_BRANCHES[0];
    const record: ReservationRecord = {
      id: generateReferenceCode('DB', reservations.length),
      createdAt: new Date().toISOString(),
      guestName: input.guestName.trim(),
      phone: input.phone.trim(),
      branchId: branch.id,
      branchName: branch.name,
      date: input.date,
      timeSlot: input.timeSlot,
      guests: input.guests,
      note: input.note.trim(),
    };
    setReservations((prev) => [record, ...prev]);
    showToast({
      title: `Đã giữ bàn #${record.id}`,
      detail: `${record.guests} khách · ${record.timeSlot} tại ${branch.district}`,
    });
    return record;
  };

  const showMobileCartBar =
    totalCartItems > 0 && !cartOpen && !selectedItem && !historyOpen;

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Header
        cartCount={totalCartItems}
        cartPulseKey={cartPulseKey}
        historyCount={orders.length + reservations.length}
        onOpenCart={() => setCartOpen(true)}
        onOpenHistory={() => setHistoryOpen(true)}
      />

      <main className={showMobileCartBar ? 'pb-20 md:pb-0' : ''}>
        <HeroSection />
        <MenuSection
          items={filteredMenu}
          categoryCounts={categoryCounts}
          activeCategory={activeCategory}
          searchQuery={searchQuery}
          sortBy={sortBy}
          onCategoryChange={setActiveCategory}
          onSearchChange={setSearchQuery}
          onSortChange={setSortBy}
          onResetFilters={() => {
            setActiveCategory('all');
            setSearchQuery('');
            setSortBy('popular');
          }}
          onSelectItem={setSelectedItem}
          onQuickAddItem={handleQuickAddItem}
        />
        <StoryAndSpaceSection onCreateReservation={handleCreateReservation} />
      </main>

      <Footer />

      {/* Mobile floating quick-checkout bar */}
      {showMobileCartBar && (
        <div className="fixed right-4 bottom-4 left-4 z-30 md:hidden">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            data-testid="mobile-cart-bar"
            className="animate-toast-in flex h-12 w-full items-center justify-between rounded-xl bg-accent px-4 text-sm font-semibold text-accent-ink shadow-2xl transition-transform active:scale-[0.98]"
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>Xem giỏ hàng ({totalCartItems} món)</span>
            </span>
            <span className="tabular-nums">{formatVnd(cartSubtotal)}</span>
          </button>
        </div>
      )}

      <ToastNotice
        toast={toast}
        onDismiss={dismissToast}
        onOpenCart={() => setCartOpen(true)}
      />

      <DrinkCustomizerModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onQuickAddPairing={handleQuickAddPairing}
        onPlaceOrder={handlePlaceOrder}
        onOpenHistory={() => setHistoryOpen(true)}
      />

      <HistoryModal
        open={historyOpen}
        orders={orders}
        reservations={reservations}
        onClose={() => setHistoryOpen(false)}
        onReorder={handleReorder}
      />
    </div>
  );
}
