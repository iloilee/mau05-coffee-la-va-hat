import type { CartItem, OrderRecord, ReservationRecord } from '../types/shop';

const CART_KEY = 'lahat_cart_v1';
const ORDERS_KEY = 'lahat_orders_v1';
const RESERVATIONS_KEY = 'lahat_reservations_v1';

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export function loadCart(): CartItem[] {
  return readJson<CartItem[]>(CART_KEY, []);
}

export function saveCart(items: CartItem[]): void {
  writeJson(CART_KEY, items);
}

export function loadOrders(): OrderRecord[] {
  return readJson<OrderRecord[]>(ORDERS_KEY, []);
}

export function saveOrders(orders: OrderRecord[]): void {
  writeJson(ORDERS_KEY, orders);
}

export function loadReservations(): ReservationRecord[] {
  return readJson<ReservationRecord[]>(RESERVATIONS_KEY, []);
}

export function saveReservations(reservations: ReservationRecord[]): void {
  writeJson(RESERVATIONS_KEY, reservations);
}
