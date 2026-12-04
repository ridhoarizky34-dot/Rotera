import {describe, expect, it} from 'vitest';
import {PRODUCTS} from '../src/data/catalog';
import {PACKAGES} from '../src/data/packages';
import {COURIER_OPTIONS} from '../src/data/reference';
import {DEMO_ACCOUNT, SEED_ORDERS} from '../src/data/seedOrders';
import {
  applyConfirmPayment,
  applyPlaceOrder,
  applySubmitReturnRefund,
  createInitialState,
  loadPersistedState,
} from '../src/state/useRoteraStore';
import {buildCartItemKey, isPackageSelectionComplete, upsertCartItem} from '../src/utils/cart';
import {
  cancelUnpaidOrder,
  confirmOrderPayment,
  createOrder,
  generateVirtualAccountNumber,
  submitReturnOrRefund,
} from '../src/utils/checkout';
import {
  calculateLateFee,
  calculateRentalPrice,
  calculateReturnDueDate,
  formatRupiah,
} from '../src/utils/pricing';
import {generateDummyReply} from '../src/utils/supportBot';

describe('ROTERA pricing & date rules', () => {
  it('computes 3-day base and proportional 7-day (7/3) rental prices', () => {
    expect(calculateRentalPrice(30000, 3)).toBe(30000);
    expect(calculateRentalPrice(30000, 7)).toBe(70000);
    expect(calculateRentalPrice(45000, 7)).toBe(105000);
    expect(calculateRentalPrice(50000, 7)).toBe(117000);
    expect(() => calculateRentalPrice(45000, 5 as never)).toThrow();
  });

  it('computes exact return due date (+3 or +7 days) and formats Rupiah', () => {
    expect(calculateReturnDueDate('2026-12-04', 3)).toBe('2026-12-07');
    expect(calculateReturnDueDate('2026-12-04', 7)).toBe('2026-12-11');
    expect(formatRupiah(195000)).toBe('Rp195.000');
  });

  it('computes Rp10.000/day late fee and clamps negative days to 0', () => {
    expect(calculateLateFee(0)).toBe(0);
    expect(calculateLateFee(-4)).toBe(0);
    expect(calculateLateFee(3)).toBe(30000);
  });
});

describe('ROTERA cart & per-item package validation', () => {
  it('rejects incomplete per-item package selections and accepts complete ones', () => {
    const pkg = PACKAGES[0]; // PKG-01: B04, C04, S04, SG01, A01
    expect(
      isPackageSelectionComplete(pkg, PRODUCTS, {
        B04: {color: 'Lavender', size: 'M'},
        C04: {color: 'Olive', size: ''},
        S04: {color: 'White', size: '38'},
        SG01: {color: 'Black', size: 'All Size'},
        A01: {color: 'Cream', size: 'All Size'},
      }),
    ).toBe(false);

    expect(
      isPackageSelectionComplete(pkg, PRODUCTS, {
        B04: {color: 'Lavender', size: 'M'},
        C04: {color: 'Olive', size: 'M'},
        S04: {color: 'White', size: '38'},
        SG01: {color: 'Black', size: 'All Size'},
        A01: {color: 'Cream', size: 'All Size'},
      }),
    ).toBe(true);
  });

  it('groups identical SKU + color + size and keeps distinct sizes separate', () => {
    const base = {
      kind: 'product' as const,
      refId: 'B01',
      name: 'Ruffle Blouse',
      image: '/src/assets/images/products/B01_1.jpg',
      basePrice3Days: 45000,
      color: 'Cream',
      size: 'M',
    };
    const c1 = upsertCartItem([], base, 1);
    const c2 = upsertCartItem(c1, base, 2);
    expect(c2).toHaveLength(1);
    expect(c2[0].quantity).toBe(3);

    const c3 = upsertCartItem(c2, {...base, size: 'L'}, 1);
    expect(c3).toHaveLength(2);
    expect(buildCartItemKey(base)).not.toBe(buildCartItemKey({...base, size: 'L'}));
  });
});

describe('ROTERA checkout, VA payment, returns & support bot', () => {
  it('uses bank-specific prefixes for BRI, BNI, BCA, Mandiri VA numbers', () => {
    expect(generateVirtualAccountNumber('BRI', 'RTR-1234')).toMatch(/^88810/);
    expect(generateVirtualAccountNumber('BNI', 'RTR-1234')).toMatch(/^88080/);
    expect(generateVirtualAccountNumber('BCA', 'RTR-1234')).toMatch(/^39010/);
    expect(generateVirtualAccountNumber('Mandiri', 'RTR-1234')).toMatch(/^89008/);
  });

  it('creates awaiting_payment order, confirms VA payment, and enforces return/refund state rules', () => {
    const directItem = {
      id: 'B01__Cream__M',
      kind: 'product' as const,
      refId: 'B01',
      name: 'Ruffle Blouse',
      image: '/src/assets/images/products/B01_1.jpg',
      basePrice3Days: 45000,
      quantity: 1,
      color: 'Cream',
      size: 'M',
    };

    const order = createOrder({
      items: [directItem],
      duration: 7,
      customerName: DEMO_ACCOUNT.name,
      customerPhone: DEMO_ACCOUNT.phone,
      shippingAddress: DEMO_ACCOUNT.address,
      courier: COURIER_OPTIONS[0],
      bank: 'BCA',
      rentStartDate: '2026-12-04',
    });

    expect(order.status).toBe('awaiting_payment');
    expect(order.rentalSubtotal).toBe(105000);
    expect(order.shippingFee).toBe(25000);
    expect(order.depositFee).toBe(0);
    expect(order.totalAmount).toBe(130000);
    expect(order.returnDueDate).toBe('2026-12-11');

    // Cannot submit return/refund before payment
    expect(() =>
      submitReturnOrRefund([order], {
        orderId: order.id,
        type: 'return',
        reason: 'Selesai dipakai',
        method: 'Pick Up GoSend',
        daysLate: 0,
      }),
    ).toThrow();

    const {orders: afterPay, paidOrder} = confirmOrderPayment([order], order.id);
    expect(paidOrder?.status).toBe('paid');

    const {updatedOrder} = submitReturnOrRefund(afterPay, {
      orderId: order.id,
      type: 'refund',
      reason: 'Salah Size',
      method: 'Kurir Penjemputan ROTERA',
      daysLate: -2,
    });
    expect(updatedOrder?.status).toBe('refund_requested');
    expect(updatedOrder?.returnRequest?.lateFee).toBe(0);

    const unpaid = createOrder({
      items: [directItem],
      duration: 3,
      customerName: DEMO_ACCOUNT.name,
      customerPhone: DEMO_ACCOUNT.phone,
      shippingAddress: DEMO_ACCOUNT.address,
      courier: COURIER_OPTIONS[1],
      bank: 'BRI',
      rentStartDate: '2026-12-04',
    });
    const cancelledList = cancelUnpaidOrder([unpaid], unpaid.id);
    expect(cancelledList[0].status).toBe('cancelled');
  });

  it('generates contextual dummy replies and Priority CS ticket IDs', () => {
    const sellerReply = generateDummyReply('seller', 'Apakah stok Ruffle Blouse size M tersedia?');
    expect(sellerReply.reply.length).toBeGreaterThan(20);
    expect(sellerReply.ticketId).toBeUndefined();

    const priorityReply = generateDummyReply('priority', 'Barang yang datang kurang belt-nya', {
      orderId: 'RTR-2026-1041',
      issueType: 'Barang Rusak / Kurang',
    });
    expect(priorityReply.ticketId).toMatch(/^TKT-RTR-/);
    expect(priorityReply.reply).toContain('RTR-2026-1041');
  });

  it('recovers gracefully from corrupted localStorage JSON', () => {
    const fallback = loadPersistedState('{broken_json');
    expect(fallback.user).toBeNull();
    expect(fallback.orders).toHaveLength(SEED_ORDERS.length);
    expect(fallback.cart).toEqual([]);
  });

  it('preserves existing cart on direct checkout, clears cart on cart checkout, and confirms VA payment cleanly', () => {
    const existingCartItem = {
      id: 'C01__Cream__M',
      kind: 'product' as const,
      refId: 'C01',
      name: 'Wide Leg Pants',
      image: '/src/assets/images/products/C01_1.jpg',
      basePrice3Days: 55000,
      quantity: 1,
      color: 'Cream',
      size: 'M',
    };
    const directItem = {
      id: 'B01__Cream__M',
      kind: 'product' as const,
      refId: 'B01',
      name: 'Ruffle Blouse',
      image: '/src/assets/images/products/B01_1.jpg',
      basePrice3Days: 45000,
      quantity: 1,
      color: 'Cream',
      size: 'M',
    };

    const initial = {
      ...createInitialState(),
      user: DEMO_ACCOUNT,
      cart: [existingCartItem],
    };

    // Direct checkout must preserve existing cart items
    const directRes = applyPlaceOrder(initial, {
      source: 'direct',
      items: [directItem],
      duration: 7,
      customerName: DEMO_ACCOUNT.name,
      customerPhone: DEMO_ACCOUNT.phone,
      shippingAddress: DEMO_ACCOUNT.address,
      courier: COURIER_OPTIONS[0],
      bank: 'BCA',
    });
    expect(directRes.state.cart).toEqual([existingCartItem]);
    expect(directRes.order.status).toBe('awaiting_payment');
    expect(directRes.order.totalAmount).toBe(130000);

    // Confirm VA payment returns paidOrder and adds unread payment notification
    const payRes = applyConfirmPayment(directRes.state, directRes.order.id);
    expect(payRes.paidOrder?.status).toBe('paid');
    expect(payRes.state.notifications[0].title).toBe('Pembayaran Selesai');

    // Confirming again on already-paid order returns undefined
    const doublePayRes = applyConfirmPayment(payRes.state, directRes.order.id);
    expect(doublePayRes.paidOrder).toBeUndefined();

    // Return/refund transition via store helper
    const retRes = applySubmitReturnRefund(payRes.state, {
      orderId: directRes.order.id,
      type: 'return',
      reason: 'Selesai masa sewa',
      method: 'Pick Up GoSend',
      daysLate: 1,
    });
    expect(retRes.updatedOrder?.status).toBe('return_requested');
    expect(retRes.updatedOrder?.returnRequest?.lateFee).toBe(10000);

    // Cart checkout clears cart
    const cartRes = applyPlaceOrder(retRes.state, {
      source: 'cart',
      items: [existingCartItem],
      duration: 3,
      customerName: DEMO_ACCOUNT.name,
      customerPhone: DEMO_ACCOUNT.phone,
      shippingAddress: DEMO_ACCOUNT.address,
      courier: COURIER_OPTIONS[1],
      bank: 'Mandiri',
    });
    expect(cartRes.state.cart).toEqual([]);
  });
});
