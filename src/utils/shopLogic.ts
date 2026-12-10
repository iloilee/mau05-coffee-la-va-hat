import {
  FREE_DELIVERY_THRESHOLD,
  LARGE_SIZE_SURCHARGE,
  STANDARD_SHIPPING_FEE,
} from '../data/menu';
import type {
  CartItem,
  CheckoutFormInput,
  DrinkSize,
  FulfillmentMethod,
  IceLevel,
  MenuFilterCategory,
  MenuItem,
  MenuSort,
  PromoResult,
  ReservationInput,
  SugarLevel,
  ToppingOption,
} from '../types/shop';

export function formatVnd(amount: number): string {
  const safeAmount = Math.max(0, Math.round(amount));
  return `${safeAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}₫`;
}

export function normalizeVietnamese(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

export function calculateItemUnitPrice(
  item: Pick<MenuItem, 'basePrice' | 'customizable'>,
  size: DrinkSize,
  selectedToppingIds: string[],
  toppingsCatalog: ToppingOption[]
): number {
  if (!item.customizable) {
    return item.basePrice;
  }
  const sizeExtra = size === 'L' ? LARGE_SIZE_SURCHARGE : 0;
  const toppingPrice = selectedToppingIds.reduce((sum, id) => {
    const match = toppingsCatalog.find((t) => t.id === id);
    return sum + (match ? match.price : 0);
  }, 0);
  return item.basePrice + sizeExtra + toppingPrice;
}

export function buildCartLineKey(
  itemId: string,
  size: DrinkSize,
  sugar: SugarLevel | null,
  ice: IceLevel | null,
  toppingIds: string[],
  note: string
): string {
  const sortedToppings = [...toppingIds].sort().join(',');
  const cleanNote = note.trim().toLowerCase();
  return [itemId, size, sugar ?? 'none', ice ?? 'none', sortedToppings, cleanNote].join('|');
}

export function evaluatePromoCode(rawCode: string, subtotal: number): PromoResult {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { code: '', valid: false, discountAmount: 0, label: '' };
  }

  if (code === 'LAHAT15') {
    const discountAmount = Math.round(subtotal * 0.15);
    return {
      code,
      valid: true,
      discountAmount,
      label: 'Giảm 15% tổng món',
    };
  }

  if (code === 'CHAOBAN') {
    if (subtotal < 80000) {
      return {
        code,
        valid: false,
        discountAmount: 0,
        label: '',
        error: 'Mã CHAOBAN áp dụng cho đơn món từ 80.000₫.',
      };
    }
    return {
      code,
      valid: true,
      discountAmount: Math.min(20000, subtotal),
      label: 'Giảm 20.000₫ cho khách mới',
    };
  }

  return {
    code,
    valid: false,
    discountAmount: 0,
    label: '',
    error: 'Mã ưu đãi không hợp lệ. Thử LAHAT15 hoặc CHAOBAN.',
  };
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  discount: number;
  shippingFee: number;
  freeShippingRemaining: number;
  total: number;
  promoResult: PromoResult;
}

export function calculateCartTotals(
  items: CartItem[],
  fulfillment: FulfillmentMethod,
  promoCode: string
): CartTotals {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const promoResult = evaluatePromoCode(promoCode, subtotal);
  const discount = promoResult.valid ? promoResult.discountAmount : 0;
  const afterDiscount = Math.max(0, subtotal - discount);

  const shippingFee =
    itemCount === 0 || fulfillment === 'pickup' || subtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;

  const freeShippingRemaining =
    fulfillment === 'pickup' ? 0 : Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  return {
    itemCount,
    subtotal,
    discount,
    shippingFee,
    freeShippingRemaining,
    total: afterDiscount + shippingFee,
    promoResult,
  };
}

export function filterAndSortMenu(
  items: MenuItem[],
  category: MenuFilterCategory,
  query: string,
  sortBy: MenuSort
): MenuItem[] {
  const normalizedQuery = normalizeVietnamese(query);

  const filtered = items.filter((item) => {
    if (category !== 'all' && item.category !== category) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const searchable = normalizeVietnamese(
      `${item.name} ${item.categoryLabel} ${item.description} ${item.tastingNotes}`
    );
    return searchable.includes(normalizedQuery);
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'price-asc') {
      return a.basePrice - b.basePrice || a.popularityRank - b.popularityRank;
    }
    if (sortBy === 'price-desc') {
      return b.basePrice - a.basePrice || a.popularityRank - b.popularityRank;
    }
    return a.popularityRank - b.popularityRank;
  });
}

const VN_PHONE_REGEX = /^(0|\+84)[35789]\d{8}$/;

export function isValidVietnamesePhone(phone: string): boolean {
  const digits = phone.replace(/[\s.-]/g, '');
  return VN_PHONE_REGEX.test(digits);
}

export function validateCheckoutForm(input: CheckoutFormInput): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!input.customerName.trim() || input.customerName.trim().length < 2) {
    errors.customerName = 'Vui lòng nhập họ và tên người nhận.';
  }

  if (!isValidVietnamesePhone(input.phone)) {
    errors.phone = 'Số điện thoại không hợp lệ (gồm 10 số, bắt đầu bằng 0).';
  }

  if (input.fulfillment === 'delivery' && input.address.trim().length < 6) {
    errors.address = 'Vui lòng nhập địa chỉ giao hàng chi tiết.';
  }

  if (input.fulfillment === 'pickup' && !input.branchId) {
    errors.branchId = 'Vui lòng chọn chi nhánh đến lấy.';
  }

  return errors;
}

export function validateReservationForm(input: ReservationInput): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!input.guestName.trim() || input.guestName.trim().length < 2) {
    errors.guestName = 'Vui lòng nhập tên khách đặt bàn.';
  }

  if (!isValidVietnamesePhone(input.phone)) {
    errors.phone = 'Vui lòng nhập số điện thoại Việt Nam hợp lệ (10 chữ số).';
  }

  if (!input.date) {
    errors.date = 'Vui lòng chọn ngày đến quán.';
  }

  if (!input.timeSlot) {
    errors.timeSlot = 'Vui lòng chọn khung giờ.';
  }

  if (!Number.isFinite(input.guests) || input.guests < 1 || input.guests > 12) {
    errors.guests = 'Số lượng khách từ 1 đến 12 người.';
  }

  return errors;
}

export function generateReferenceCode(prefix: 'LH' | 'DB', existingCount: number): string {
  const seq = 1041 + existingCount;
  return `${prefix}-${seq}`;
}

export function buildQuickAddCartItem(item: MenuItem): CartItem {
  const size: DrinkSize = 'M';
  const sugar: SugarLevel | null = item.customizable ? '70%' : null;
  const ice: IceLevel | null = item.customizable ? 'Đá thường' : null;
  const lineKey = buildCartLineKey(item.id, size, sugar, ice, [], '');

  return {
    lineKey,
    itemId: item.id,
    name: item.name,
    category: item.category,
    image: item.image,
    size,
    sugar,
    ice,
    toppings: [],
    note: '',
    unitPrice: item.basePrice,
    quantity: 1,
  };
}

export function countByCategory(items: MenuItem[]): Record<MenuFilterCategory, number> {
  const counts: Record<MenuFilterCategory, number> = {
    all: items.length,
    coffee: 0,
    'milk-tea': 0,
    'fruit-tea': 0,
    pastry: 0,
  };

  for (const item of items) {
    counts[item.category] += 1;
  }

  return counts;
}

export function getSuggestedPairings(cart: CartItem[], menu: MenuItem[]): MenuItem[] {
  if (cart.length === 0) return [];
  const hasDrink = cart.some((item) => item.category !== 'pastry');
  if (!hasDrink) return [];

  const cartItemIds = new Set(cart.map((item) => item.itemId));
  return menu
    .filter((item) => item.category === 'pastry' && !cartItemIds.has(item.id))
    .slice(0, 2);
}

