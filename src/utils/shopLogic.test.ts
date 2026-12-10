import test from 'node:test';
import assert from 'node:assert/strict';
import { MENU_ITEMS, TOPPINGS_CATALOG } from '../data/menu';
import {
  buildCartLineKey,
  buildQuickAddCartItem,
  calculateCartTotals,
  calculateItemUnitPrice,
  countByCategory,
  evaluatePromoCode,
  filterAndSortMenu,
  formatVnd,
  getSuggestedPairings,
  validateCheckoutForm,
  validateReservationForm,
} from './shopLogic';
import type { CartItem } from '../types/shop';

test('formatVnd formats Vietnamese Dong with dot separators', () => {
  assert.equal(formatVnd(52000), '52.000₫');
  assert.equal(formatVnd(150000), '150.000₫');
  assert.equal(formatVnd(0), '0₫');
});

test('calculateItemUnitPrice adds size L surcharge and selected toppings', () => {
  const oolong = MENU_ITEMS.find((m) => m.id === 'tra-sua-o-long-tran-chau')!;
  const unitM = calculateItemUnitPrice(oolong, 'M', [], TOPPINGS_CATALOG);
  assert.equal(unitM, 58000);

  const unitLWithToppings = calculateItemUnitPrice(
    oolong,
    'L',
    ['salted-cream', 'oolong-jelly'],
    TOPPINGS_CATALOG
  );
  // 58000 + 10000 (L) + 12000 + 8000 = 88000
  assert.equal(unitLWithToppings, 88000);

  const pastry = MENU_ITEMS.find((m) => m.id === 'croissant-bo-phap')!;
  assert.equal(calculateItemUnitPrice(pastry, 'L', ['salted-cream'], TOPPINGS_CATALOG), 48000);
});

test('buildCartLineKey normalizes topping order and note whitespace', () => {
  const k1 = buildCartLineKey('a', 'L', '50%', 'Ít đá', ['b', 'a'], ' Ít kem ');
  const k2 = buildCartLineKey('a', 'L', '50%', 'Ít đá', ['a', 'b'], 'ít kem');
  assert.equal(k1, k2);
});

test('evaluatePromoCode validates LAHAT15, CHAOBAN threshold, and invalid codes', () => {
  const p15 = evaluatePromoCode(' lahat15 ', 100000);
  assert.equal(p15.valid, true);
  assert.equal(p15.discountAmount, 15000);

  const chaobanLow = evaluatePromoCode('CHAOBAN', 60000);
  assert.equal(chaobanLow.valid, false);
  assert.ok(chaobanLow.error);

  const chaobanOk = evaluatePromoCode('chaoban', 95000);
  assert.equal(chaobanOk.valid, true);
  assert.equal(chaobanOk.discountAmount, 20000);

  const invalid = evaluatePromoCode('NOPE99', 120000);
  assert.equal(invalid.valid, false);
  assert.ok(invalid.error);
});

test('calculateCartTotals computes delivery fee, free delivery threshold, and pickup', () => {
  const sampleItem: CartItem = {
    lineKey: 'k1',
    itemId: 'tra-sua-o-long-tran-chau',
    name: 'Trà Sữa Ô Long Trân Châu',
    category: 'milk-tea',
    size: 'M',
    sugar: '70%',
    ice: 'Đá thường',
    toppings: [],
    note: '',
    unitPrice: 58000,
    quantity: 2,
  };

  // Subtotal = 116.000 (< 150.000 threshold -> 20.000 shipping)
  const deliveryLow = calculateCartTotals([sampleItem], 'delivery', '');
  assert.equal(deliveryLow.subtotal, 116000);
  assert.equal(deliveryLow.shippingFee, 20000);
  assert.equal(deliveryLow.freeShippingRemaining, 34000);
  assert.equal(deliveryLow.total, 136000);

  // Pickup is always 0 shipping
  const pickup = calculateCartTotals([sampleItem], 'pickup', 'LAHAT15');
  assert.equal(pickup.shippingFee, 0);
  assert.equal(pickup.discount, 17400);
  assert.equal(pickup.total, 98600);

  // Subtotal >= 150.000 -> free delivery
  const deliveryFree = calculateCartTotals(
    [{ ...sampleItem, quantity: 3 }],
    'delivery',
    ''
  );
  assert.equal(deliveryFree.subtotal, 174000);
  assert.equal(deliveryFree.shippingFee, 0);
  assert.equal(deliveryFree.freeShippingRemaining, 0);
});

test('filterAndSortMenu supports diacritic-insensitive Vietnamese search and price sorting', () => {
  const milkTeas = filterAndSortMenu(MENU_ITEMS, 'milk-tea', '', 'popular');
  assert.ok(milkTeas.length >= 3);
  assert.ok(milkTeas.every((i) => i.category === 'milk-tea'));

  const searchWithoutAccents = filterAndSortMenu(MENU_ITEMS, 'all', 'o long', 'popular');
  assert.ok(searchWithoutAccents.some((i) => i.id === 'tra-sua-o-long-tran-chau'));

  const sortedAsc = filterAndSortMenu(MENU_ITEMS, 'all', '', 'price-asc');
  assert.ok(sortedAsc[0].basePrice <= sortedAsc[sortedAsc.length - 1].basePrice);

  const sortedDesc = filterAndSortMenu(MENU_ITEMS, 'all', '', 'price-desc');
  assert.ok(sortedDesc[0].basePrice >= sortedDesc[sortedDesc.length - 1].basePrice);
});

test('validateCheckoutForm catches missing fields and validates Vietnamese phone', () => {
  const bad = validateCheckoutForm({
    customerName: '',
    phone: '12345',
    fulfillment: 'delivery',
    address: 'Q1',
    branchId: 'quan-1',
    pickupTime: 'Ngay bây giờ',
    paymentMethod: 'cod',
    orderNote: '',
  });
  assert.ok(bad.customerName);
  assert.ok(bad.phone);
  assert.ok(bad.address);

  const good = validateCheckoutForm({
    customerName: 'Nguyễn Minh Anh',
    phone: '0901234567',
    fulfillment: 'delivery',
    address: '28 Đồng Khởi, Phường Bến Nghé, Quận 1',
    branchId: 'quan-1',
    pickupTime: 'Ngay bây giờ',
    paymentMethod: 'cod',
    orderNote: '',
  });
  assert.deepEqual(good, {});
});

test('validateReservationForm requires guest name, valid phone, date, slot, and valid party size', () => {
  const bad = validateReservationForm({
    guestName: 'A',
    phone: '0123',
    branchId: 'quan-1',
    date: '',
    timeSlot: '',
    guests: 0,
    note: '',
  });
  assert.ok(bad.guestName);
  assert.ok(bad.phone);
  assert.ok(bad.date);
  assert.ok(bad.timeSlot);
  assert.ok(bad.guests);

  const good = validateReservationForm({
    guestName: 'Trần Gia Huy',
    phone: '0987654321',
    branchId: 'thao-dien',
    date: '2026-12-12',
    timeSlot: '14:00',
    guests: 4,
    note: 'Ngồi gần cửa sổ',
  });
  assert.deepEqual(good, {});
});

test('buildQuickAddCartItem creates default house recipe for drinks and plain item for pastry', () => {
  const coffee = MENU_ITEMS.find((m) => m.id === 'ca-phe-kem-muoi')!;
  const quickCoffee = buildQuickAddCartItem(coffee);
  assert.equal(quickCoffee.size, 'M');
  assert.equal(quickCoffee.sugar, '70%');
  assert.equal(quickCoffee.ice, 'Đá thường');
  assert.equal(quickCoffee.unitPrice, coffee.basePrice);
  assert.equal(quickCoffee.quantity, 1);

  const croissant = MENU_ITEMS.find((m) => m.id === 'croissant-bo-phap')!;
  const quickPastry = buildQuickAddCartItem(croissant);
  assert.equal(quickPastry.sugar, null);
  assert.equal(quickPastry.ice, null);
  assert.equal(quickPastry.unitPrice, croissant.basePrice);
});

test('countByCategory tallies all menu categories accurately', () => {
  const counts = countByCategory(MENU_ITEMS);
  assert.equal(counts.all, MENU_ITEMS.length);
  assert.equal(
    counts.coffee + counts['milk-tea'] + counts['fruit-tea'] + counts.pastry,
    MENU_ITEMS.length
  );
});

test('getSuggestedPairings recommends pastries when cart has drinks and excludes existing pastries', () => {
  const coffee = MENU_ITEMS.find((m) => m.id === 'ca-phe-kem-muoi')!;
  const croissant = MENU_ITEMS.find((m) => m.id === 'croissant-bo-phap')!;

  assert.deepEqual(getSuggestedPairings([], MENU_ITEMS), []);

  const drinkOnlyCart = [buildQuickAddCartItem(coffee)];
  const pairings = getSuggestedPairings(drinkOnlyCart, MENU_ITEMS);
  assert.equal(pairings.length, 2);
  assert.ok(pairings.every((p) => p.category === 'pastry'));

  const drinkAndCroissant = [
    buildQuickAddCartItem(coffee),
    buildQuickAddCartItem(croissant),
  ];
  const remainingPairings = getSuggestedPairings(drinkAndCroissant, MENU_ITEMS);
  assert.equal(remainingPairings.length, 1);
  assert.equal(remainingPairings[0].id, 'tiramisu-espresso');
});
