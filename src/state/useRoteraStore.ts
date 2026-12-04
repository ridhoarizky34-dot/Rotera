import {useCallback, useEffect, useRef, useState} from 'react';
import {DEMO_ACCOUNT, SEED_ORDERS} from '../data/seedOrders';
import type {
  BankCode,
  CartItem,
  CourierOption,
  NotificationItem,
  Order,
  RentalDuration,
  RoteraPersistedState,
  SupportMessage,
  UserProfile,
} from '../types/rotera';
import {upsertCartItem} from '../utils/cart';
import {
  cancelUnpaidOrder,
  confirmOrderPayment,
  createOrder,
  submitReturnOrRefund,
} from '../utils/checkout';
import {formatRupiah} from '../utils/pricing';
import {generateDummyReply} from '../utils/supportBot';

export const STORAGE_KEY = 'rotera_app_state_v1';

export function createInitialState(): RoteraPersistedState {
  return {
    user: null,
    registeredUsers: [DEMO_ACCOUNT],
    cart: [],
    wishlist: ['D01', 'B01'],
    orders: SEED_ORDERS,
    notifications: [
      {
        id: 'notif-seed-1',
        title: 'Pesanan Aktif Siap Dipakai',
        message: 'Pesanan #RTR-2026-1041 (Lavender Midi Dress & Mini Shoulder Bag) aktif hingga 5 Des 2026.',
        createdAt: '2026-12-02T10:06:00.000Z',
        read: false,
        type: 'payment',
        orderId: 'RTR-2026-1041',
      },
    ],
    supportChats: {
      seller: [
        {
          id: 'msg-seller-welcome',
          channel: 'seller',
          sender: 'agent',
          text: 'Halo! Selamat datang di layanan Contact Seller ROTERA. Tanyakan ketersediaan warna, detail ukuran, atau saran padu padan untuk acaramu.',
          createdAt: '2026-12-04T09:00:00.000Z',
        },
      ],
      priority: [
        {
          id: 'msg-priority-welcome',
          channel: 'priority',
          sender: 'agent',
          text: 'Anda terhubung dengan Priority Customer Service ROTERA. Sampaikan kendala pesanan, salah ukuran, atau barang bermasalah—kami terbitkan tiket prioritas secara instan.',
          createdAt: '2026-12-04T09:00:00.000Z',
        },
      ],
    },
  };
}

export function loadPersistedState(rawJson: string | null): RoteraPersistedState {
  const fallback = createInitialState();
  if (!rawJson) return fallback;
  try {
    const parsed = JSON.parse(rawJson) as Partial<RoteraPersistedState>;
    if (!parsed || typeof parsed !== 'object') return fallback;
    return {
      user: parsed.user ?? null,
      registeredUsers: Array.isArray(parsed.registeredUsers) && parsed.registeredUsers.length > 0
        ? parsed.registeredUsers
        : fallback.registeredUsers,
      cart: Array.isArray(parsed.cart) ? parsed.cart : fallback.cart,
      wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : fallback.wishlist,
      orders: Array.isArray(parsed.orders) ? parsed.orders : fallback.orders,
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : fallback.notifications,
      supportChats: {
        seller: Array.isArray(parsed.supportChats?.seller)
          ? parsed.supportChats.seller
          : fallback.supportChats.seller,
        priority: Array.isArray(parsed.supportChats?.priority)
          ? parsed.supportChats.priority
          : fallback.supportChats.priority,
      },
    };
  } catch {
    return fallback;
  }
}

export interface PlaceOrderParams {
  source: 'cart' | 'direct';
  items: CartItem[];
  duration: RentalDuration;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  courier: CourierOption;
  bank: BankCode;
}

export function applyPlaceOrder(
  prev: RoteraPersistedState,
  params: PlaceOrderParams,
): {state: RoteraPersistedState; order: Order} {
  const created = createOrder({
    items: params.items,
    duration: params.duration,
    customerName: params.customerName,
    customerPhone: params.customerPhone,
    shippingAddress: params.shippingAddress,
    courier: params.courier,
    bank: params.bank,
  });

  return {
    order: created,
    state: {
      ...prev,
      cart: params.source === 'cart' ? [] : prev.cart,
      orders: [created, ...prev.orders],
      user: prev.user
        ? {
            ...prev.user,
            name: created.customerName,
            phone: created.customerPhone,
            address: created.shippingAddress,
          }
        : prev.user,
    },
  };
}

export function applyConfirmPayment(
  prev: RoteraPersistedState,
  orderId: string,
): {state: RoteraPersistedState; paidOrder?: Order} {
  const {orders, paidOrder} = confirmOrderPayment(prev.orders, orderId);
  if (!paidOrder) return {state: prev};

  const notif: NotificationItem = {
    id: `notif-pay-${Date.now()}`,
    title: 'Pembayaran Selesai',
    message: `Pembayaran Virtual Account ${paidOrder.bank} untuk pesanan #${paidOrder.id} sebesar ${formatRupiah(paidOrder.totalAmount)} telah selesai. Barang segera diproses via ${paidOrder.courier.name}.`,
    createdAt: new Date().toISOString(),
    read: false,
    type: 'payment',
    orderId: paidOrder.id,
  };
  return {
    paidOrder,
    state: {
      ...prev,
      orders,
      notifications: [notif, ...prev.notifications],
    },
  };
}

export function applySubmitReturnRefund(
  prev: RoteraPersistedState,
  input: {orderId: string; type: 'return' | 'refund'; reason: string; method: string; daysLate: number},
): {state: RoteraPersistedState; updatedOrder?: Order} {
  const {orders, updatedOrder} = submitReturnOrRefund(prev.orders, input);
  if (!updatedOrder) return {state: prev};
  const notif: NotificationItem = {
    id: `notif-ret-${Date.now()}`,
    title: input.type === 'return' ? 'Pengembalian Dijadwalkan' : 'Pengajuan Refund Diterima',
    message:
      input.type === 'return'
        ? `Pengembalian pesanan #${updatedOrder.id} (${input.method}) telah tercatat.${updatedOrder.returnRequest?.lateFee ? ` Estimasi denda keterlambatan: ${formatRupiah(updatedOrder.returnRequest.lateFee)}.` : ''}`
        : `Pengajuan refund untuk pesanan #${updatedOrder.id} sedang diproses oleh tim ROTERA.`,
    createdAt: new Date().toISOString(),
    read: false,
    type: 'return',
    orderId: updatedOrder.id,
  };
  return {
    updatedOrder,
    state: {
      ...prev,
      orders,
      notifications: [notif, ...prev.notifications],
    },
  };
}

export function useRoteraStore() {
  const [state, setState] = useState<RoteraPersistedState>(() => {
    if (typeof window === 'undefined') return createInitialState();
    try {
      return loadPersistedState(window.localStorage.getItem(STORAGE_KEY));
    } catch {
      return createInitialState();
    }
  });
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browser modes
    }
  }, [state]);

  const loginWithEmail = useCallback((email: string, password: string): {ok: boolean; error?: string} => {
    const cleanEmail = email.trim().toLowerCase();
    const matched = state.registeredUsers.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === password,
    );
    if (!matched) {
      return {ok: false, error: 'Email atau kata sandi belum cocok. Gunakan akun demo atau buat akun baru.'};
    }
    const {password: _pw, ...profile} = matched;
    setState((prev) => ({...prev, user: profile}));
    return {ok: true};
  }, [state.registeredUsers]);

  const registerAccount = useCallback(
    (payload: {name: string; email: string; phone: string; address: string; password: string}): {ok: boolean; error?: string} => {
      const cleanEmail = payload.email.trim().toLowerCase();
      if (state.registeredUsers.some((u) => u.email.toLowerCase() === cleanEmail)) {
        return {ok: false, error: 'Email ini sudah terdaftar di ROTERA. Silakan langsung masuk.'};
      }
      const newUser = {
        id: `usr-${Date.now()}`,
        name: payload.name.trim(),
        email: cleanEmail,
        phone: payload.phone.trim(),
        address: payload.address.trim() || 'Jakarta Selatan, Indonesia',
        provider: 'rotera' as const,
        password: payload.password,
      };
      const {password: _pw, ...profile} = newUser;
      setState((prev) => ({
        ...prev,
        registeredUsers: [...prev.registeredUsers, newUser],
        user: profile,
      }));
      return {ok: true};
    },
    [state.registeredUsers],
  );

  const loginWithGoogle = useCallback((googleUser: {name: string; email: string}) => {
    const profile: UserProfile = {
      id: `usr-google-${Date.now()}`,
      name: googleUser.name.trim(),
      email: googleUser.email.trim().toLowerCase(),
      phone: '081299887766',
      address: 'Jl. Senopati No. 45, Jakarta Selatan',
      provider: 'google',
    };
    setState((prev) => ({...prev, user: profile}));
  }, []);

  const logout = useCallback(() => {
    setState((prev) => ({...prev, user: null}));
  }, []);

  const addToCart = useCallback((item: Omit<CartItem, 'id' | 'quantity'>, qty = 1) => {
    setState((prev) => ({
      ...prev,
      cart: upsertCartItem(prev.cart, item, qty),
    }));
  }, []);

  const updateCartQuantity = useCallback((itemId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart
        .map((item) => (item.id === itemId ? {...item, quantity: item.quantity + delta} : item))
        .filter((item) => item.quantity > 0),
    }));
  }, []);

  const removeFromCart = useCallback((itemId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((item) => item.id !== itemId),
    }));
  }, []);

  const toggleWishlist = useCallback((refId: string) => {
    setState((prev) => {
      const exists = prev.wishlist.includes(refId);
      return {
        ...prev,
        wishlist: exists ? prev.wishlist.filter((id) => id !== refId) : [...prev.wishlist, refId],
      };
    });
  }, []);

  const placeOrder = useCallback((params: PlaceOrderParams): Order => {
    const res = applyPlaceOrder(stateRef.current, params);
    stateRef.current = res.state;
    setState(res.state);
    return res.order;
  }, []);

  const confirmPayment = useCallback((orderId: string): Order | undefined => {
    const res = applyConfirmPayment(stateRef.current, orderId);
    if (!res.paidOrder) return undefined;
    stateRef.current = res.state;
    setState(res.state);
    return res.paidOrder;
  }, []);

  const cancelOrder = useCallback((orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: cancelUnpaidOrder(prev.orders, orderId),
    }));
  }, []);

  const submitReturnRefundRequest = useCallback(
    (input: {orderId: string; type: 'return' | 'refund'; reason: string; method: string; daysLate: number}) => {
      const res = applySubmitReturnRefund(stateRef.current, input);
      if (!res.updatedOrder) return;
      stateRef.current = res.state;
      setState(res.state);
    },
    [],
  );

  const sendSupportMessage = useCallback(
    (
      channel: 'seller' | 'priority',
      text: string,
      context?: {orderId?: string; issueType?: string},
    ): {ticketId?: string} => {
      const clean = text.trim();
      if (!clean) return {};
      const now = new Date().toISOString();
      const userMsg: SupportMessage = {
        id: `msg-u-${Date.now()}`,
        channel,
        sender: 'user',
        text: clean,
        createdAt: now,
        orderId: context?.orderId,
        issueType: context?.issueType,
      };
      const {reply, ticketId} = generateDummyReply(channel, clean, context);
      const agentMsg: SupportMessage = {
        id: `msg-a-${Date.now() + 1}`,
        channel,
        sender: 'agent',
        text: reply,
        createdAt: new Date(Date.now() + 300).toISOString(),
        ticketId,
        orderId: context?.orderId,
      };

      setState((prev) => {
        const nextNotifs = ticketId
          ? [
              {
                id: `notif-sup-${Date.now()}`,
                title: `Tiket Priority CS ${ticketId}`,
                message: `Keluhan Anda${context?.orderId ? ` untuk #${context.orderId}` : ''} sedang ditangani Priority Customer Service.`,
                createdAt: now,
                read: false,
                type: 'support' as const,
                orderId: context?.orderId,
              },
              ...prev.notifications,
            ]
          : prev.notifications;

        return {
          ...prev,
          notifications: nextNotifs,
          supportChats: {
            ...prev.supportChats,
            [channel]: [...prev.supportChats[channel], userMsg, agentMsg],
          },
        };
      });

      return {ticketId};
    },
    [],
  );

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({...n, read: true})),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    setState((prev) => ({...fresh, user: prev.user}));
  }, []);

  return {
    state,
    loginWithEmail,
    registerAccount,
    loginWithGoogle,
    logout,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    toggleWishlist,
    placeOrder,
    confirmPayment,
    cancelOrder,
    submitReturnRefundRequest,
    sendSupportMessage,
    markAllNotificationsRead,
    resetDemoData,
  };
}
