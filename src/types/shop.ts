export type MenuCategory = 'coffee' | 'milk-tea' | 'fruit-tea' | 'pastry';

export type MenuFilterCategory = 'all' | MenuCategory;

export type MenuSort = 'popular' | 'price-asc' | 'price-desc';

export type DrinkSize = 'M' | 'L';

export type SugarLevel = '100%' | '70%' | '50%' | '30%' | '0%';

export type IceLevel = 'Đá thường' | 'Ít đá' | 'Không đá' | 'Nóng';

export type FulfillmentMethod = 'delivery' | 'pickup';

export type PaymentMethod = 'cod' | 'vietqr';

export interface ToppingOption {
  id: string;
  name: string;
  price: number;
}

export interface TasteProfile {
  /** 1-5 scale for coffee/tea depth */
  intensity: number;
  /** 1-5 scale for natural/default sweetness */
  sweetness: number;
  /** 1-5 scale for milk/cream richness */
  creaminess: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  categoryLabel: string;
  basePrice: number;
  description: string;
  tastingNotes: string;
  originNote?: string;
  image?: string;
  featured: boolean;
  customizable: boolean;
  allowHot?: boolean;
  popularityRank: number;
  tasteProfile?: TasteProfile;
}

export interface CartItem {
  lineKey: string;
  itemId: string;
  name: string;
  category: MenuCategory;
  image?: string;
  size: DrinkSize;
  sugar: SugarLevel | null;
  ice: IceLevel | null;
  toppings: ToppingOption[];
  note: string;
  unitPrice: number;
  quantity: number;
}

export interface PromoResult {
  code: string;
  valid: boolean;
  discountAmount: number;
  label: string;
  error?: string;
}

export interface CheckoutFormInput {
  customerName: string;
  phone: string;
  fulfillment: FulfillmentMethod;
  address: string;
  branchId: string;
  pickupTime: string;
  paymentMethod: PaymentMethod;
  orderNote: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  status: 'Đang pha chế' | 'Sẵn sàng giao';
  items: CartItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  promoCode: string | null;
  customerName: string;
  phone: string;
  fulfillment: FulfillmentMethod;
  address?: string;
  branchName?: string;
  pickupTime?: string;
  paymentMethod: PaymentMethod;
  orderNote?: string;
}

export interface ReservationInput {
  guestName: string;
  phone: string;
  branchId: string;
  date: string;
  timeSlot: string;
  guests: number;
  note: string;
}

export interface ReservationRecord {
  id: string;
  createdAt: string;
  guestName: string;
  phone: string;
  branchId: string;
  branchName: string;
  date: string;
  timeSlot: string;
  guests: number;
  note: string;
}

export interface StoreBranch {
  id: string;
  name: string;
  address: string;
  district: string;
  hours: string;
  phone: string;
  seatingNote: string;
}
