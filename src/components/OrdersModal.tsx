import {Headphones, PackageCheck} from 'lucide-react';
import type {Order, OrderStatus} from '../types/rotera';
import {formatDateId, formatRupiah} from '../utils/pricing';
import {ModalDialog} from './ModalDialog';

interface OrdersModalProps {
  open: boolean;
  orders: Order[];
  onClose: () => void;
  onResumePayment: (order: Order) => void;
  onCancelOrder: (orderId: string) => void;
  onOpenSupportForOrder: (orderId: string) => void;
}

const STATUS_LABEL: Record<OrderStatus, {label: string; cls: string}> = {
  awaiting_payment: {label: 'Menunggu Pembayaran VA', cls: 'bg-cream text-navy'},
  paid: {label: 'Pembayaran Selesai · Aktif', cls: 'bg-sage/35 text-navy'},
  return_requested: {label: 'Pengembalian Diproses', cls: 'bg-blue text-navy'},
  returned: {label: 'Sudah Dikembalikan', cls: 'bg-cream-soft text-ink-muted'},
  refund_requested: {label: 'Refund Diproses', cls: 'bg-pink/60 text-navy'},
  refunded: {label: 'Refund Selesai', cls: 'bg-cream-soft text-ink-muted'},
  cancelled: {label: 'Dibatalkan', cls: 'bg-red-50 text-red-700'},
};

export function OrdersModal({
  open,
  orders,
  onClose,
  onResumePayment,
  onCancelOrder,
  onOpenSupportForOrder,
}: OrdersModalProps) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Pesanan Sewa Saya"
      subtitle="Pantau status pembayaran VA, jadwal kembali, dan ajukan return/refund"
      maxWidthClass="max-w-3xl"
    >
      {orders.length === 0 ? (
        <div className="py-12 text-center space-y-2">
          <PackageCheck className="w-8 h-8 text-ink-muted mx-auto" />
          <p className="text-sm text-ink-muted">Belum ada riwayat pesanan.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const st = STATUS_LABEL[order.status];
            return (
              <article
                key={order.id}
                className="rounded-2xl border border-border-soft bg-cream-soft p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-ink-muted">Order #{order.id}</p>
                    <p className="text-xs text-ink-muted">
                      Durasi {order.duration} Hari · Batas kembali{' '}
                      <strong className="text-navy">{formatDateId(order.returnDueDate)}</strong>
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${st.cls}`}>
                    {st.label}
                  </span>
                </div>

                <div className="space-y-2">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-xl bg-surface p-2.5 border border-border-soft"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className={`w-12 h-14 rounded-lg shrink-0 ${
                          item.refId.startsWith('SG') ? 'object-contain p-1 bg-surface' : 'object-cover bg-cream-soft'
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-navy truncate">{item.name}</p>
                        <p className="text-xs text-ink-muted">
                          {item.kind === 'package'
                            ? `Paketan (${item.packageSelections?.length ?? 0} item)`
                            : `Size ${item.size}`}{' '}
                          × {item.quantity}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border-soft text-xs">
                  <div className="text-ink-muted">
                    {order.courier.name} · VA {order.bank} · Total{' '}
                    <strong className="text-navy text-sm">{formatRupiah(order.totalAmount)}</strong>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {order.status === 'awaiting_payment' && (
                      <>
                        <button
                          type="button"
                          onClick={() => onCancelOrder(order.id)}
                          className="px-3 py-1.5 rounded-full border border-border-soft text-ink-muted hover:text-red-700 hover:bg-red-50 font-semibold cursor-pointer"
                        >
                          Batalkan
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onResumePayment(order);
                          }}
                          className="px-4 py-1.5 rounded-full bg-navy text-cream font-semibold hover:bg-navy-dark cursor-pointer"
                        >
                          Bayar VA Sekarang
                        </button>
                      </>
                    )}

                    {order.status === 'paid' && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenSupportForOrder(order.id);
                        }}
                        className="px-4 py-1.5 rounded-full bg-blue text-navy font-semibold inline-flex items-center gap-1.5 hover:bg-blue/80 cursor-pointer"
                      >
                        <Headphones className="w-3.5 h-3.5" />
                        Return / Refund / CS
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </ModalDialog>
  );
}
