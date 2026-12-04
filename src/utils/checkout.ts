import {VA_BANKS} from '../data/reference';
import type {BankCode, CartItem, CourierOption, Order, RentalDuration} from '../types/rotera';
import {calculateLateFee, calculateRentalPrice, calculateReturnDueDate} from './pricing';

export function generateVirtualAccountNumber(bank: BankCode, orderId: string): string {
  const bankDef = VA_BANKS.find((b) => b.code === bank);
  const prefix = bankDef?.prefix ?? '88810';
  const digits = orderId.replace(/\D/g, '').padEnd(11, '4').slice(0, 11);
  return `${prefix}${digits}`;
}

export interface CreateOrderInput {
  items: CartItem[];
  duration: RentalDuration;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  courier: CourierOption;
  bank: BankCode;
  rentStartDate?: string;
}

export function createOrder(input: CreateOrderInput): Order {
  if (input.items.length === 0) {
    throw new Error('Keranjang atau item pesanan tidak boleh kosong.');
  }
  if (!input.customerName.trim() || !input.customerPhone.trim() || !input.shippingAddress.trim()) {
    throw new Error('Identitas dan alamat penyewa wajib diisi lengkap.');
  }

  const now = new Date();
  const rentStartDate = input.rentStartDate ?? now.toISOString().slice(0, 10);
  const returnDueDate = calculateReturnDueDate(rentStartDate, input.duration);
  const randCode = Math.floor(1000 + Math.random() * 9000);
  const id = `RTR-2026-${randCode}`;
  const vaNumber = generateVirtualAccountNumber(input.bank, `${randCode}${Date.now().toString().slice(-6)}`);

  const rentalSubtotal = input.items.reduce(
    (sum, item) => sum + calculateRentalPrice(item.basePrice3Days, input.duration) * item.quantity,
    0,
  );
  const shippingFee = input.courier.fee;
  const depositFee = 0;

  return {
    id,
    createdAt: now.toISOString(),
    rentStartDate,
    returnDueDate,
    duration: input.duration,
    items: input.items,
    customerName: input.customerName.trim(),
    customerPhone: input.customerPhone.trim(),
    shippingAddress: input.shippingAddress.trim(),
    courier: input.courier,
    bank: input.bank,
    vaNumber,
    rentalSubtotal,
    shippingFee,
    depositFee,
    totalAmount: rentalSubtotal + shippingFee + depositFee,
    status: 'awaiting_payment',
  };
}

export function confirmOrderPayment(
  orders: Order[],
  orderId: string,
  paidAtIso = new Date().toISOString(),
): {orders: Order[]; paidOrder?: Order} {
  let paidOrder: Order | undefined;
  const updated = orders.map((order) => {
    if (order.id !== orderId || order.status !== 'awaiting_payment') {
      return order;
    }
    paidOrder = {...order, status: 'paid', paidAt: paidAtIso};
    return paidOrder;
  });
  return {orders: updated, paidOrder};
}

export function cancelUnpaidOrder(orders: Order[], orderId: string): Order[] {
  return orders.map((order) =>
    order.id === orderId && order.status === 'awaiting_payment'
      ? {...order, status: 'cancelled'}
      : order,
  );
}

export interface SubmitReturnRefundInput {
  orderId: string;
  type: 'return' | 'refund';
  reason: string;
  method: string;
  daysLate?: number;
  submittedAtIso?: string;
}

export function submitReturnOrRefund(
  orders: Order[],
  input: SubmitReturnRefundInput,
): {orders: Order[]; updatedOrder?: Order} {
  const target = orders.find((o) => o.id === input.orderId);
  if (!target) {
    throw new Error('Pesanan tidak ditemukan.');
  }
  if (target.status !== 'paid') {
    throw new Error('Pengembalian atau refund hanya dapat diajukan untuk pesanan yang sudah dibayar.');
  }
  const daysLate = Math.max(0, Math.floor(input.daysLate ?? 0));
  const lateFee = input.type === 'return' ? calculateLateFee(daysLate) : 0;
  const nextStatus = input.type === 'return' ? 'return_requested' : 'refund_requested';

  let updatedOrder: Order | undefined;
  const updated = orders.map((order) => {
    if (order.id !== input.orderId) return order;
    updatedOrder = {
      ...order,
      status: nextStatus,
      returnRequest: {
        type: input.type,
        reason: input.reason.trim() || 'Pengembalian sesuai jadwal',
        method: input.method,
        daysLate,
        lateFee,
        submittedAt: input.submittedAtIso ?? new Date().toISOString(),
      },
    };
    return updatedOrder;
  });

  return {orders: updated, updatedOrder};
}
