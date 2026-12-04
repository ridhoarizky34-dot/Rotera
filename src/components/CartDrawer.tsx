import {ArrowRight, Minus, Plus, ShoppingBag, Trash2} from 'lucide-react';
import type {CartItem} from '../types/rotera';
import {formatRupiah} from '../utils/pricing';
import {ModalDialog} from './ModalDialog';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  const subtotal3Days = items.reduce((sum, item) => sum + item.basePrice3Days * item.quantity, 0);

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Keranjang Sewa ROTERA"
      subtitle={`${items.reduce((s, i) => s + i.quantity, 0)} item siap diproses ke pembayaran`}
      maxWidthClass="max-w-xl"
    >
      {items.length === 0 ? (
        <div className="py-12 text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-full bg-cream flex items-center justify-center text-navy">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <p className="font-display text-2xl text-navy">Keranjang masih kosong</p>
          <p className="text-sm text-ink-muted">
            Pilih pakaian, aksesoris, atau paketan konser &amp; event dari katalog.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-navy text-cream px-5 py-2.5 text-sm font-semibold cursor-pointer"
          >
            Kembali ke Katalog
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-border-soft bg-cream-soft p-3.5 flex gap-3.5"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-24 rounded-xl object-cover bg-surface border border-border-soft shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                        {item.kind === 'package' ? 'Paketan' : 'Satuan'} · {item.refId}
                      </p>
                      <h3 className="font-display text-lg text-navy leading-tight">{item.name}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label={`Hapus ${item.name}`}
                      className="p-1.5 rounded-full text-ink-muted hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {item.kind === 'product' ? (
                    <p className="text-xs text-ink-muted">
                      Warna: <strong className="text-navy">{item.color}</strong> · Size:{' '}
                      <strong className="text-navy">{item.size}</strong>
                    </p>
                  ) : (
                    <ul className="text-[11px] text-ink-muted space-y-0.5 bg-surface/80 rounded-xl p-2 border border-border-soft">
                      {item.packageSelections?.map((sel) => (
                        <li key={sel.productId} className="flex justify-between gap-2">
                          <span className="truncate">{sel.productName}</span>
                          <span className="font-semibold text-navy shrink-0">
                            {sel.color} · {sel.size}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <div className="inline-flex items-center rounded-full border border-border-soft bg-surface">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, -1)}
                        aria-label="Kurangi jumlah"
                        className="p-1.5 text-navy hover:bg-cream rounded-l-full cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-semibold text-navy">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, 1)}
                        aria-label="Tambah jumlah"
                        className="p-1.5 text-navy hover:bg-cream rounded-r-full cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-navy">
                      {formatRupiah(item.basePrice3Days * item.quantity)}
                      <span className="text-[11px] font-normal text-ink-muted"> / 3 hari</span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-cream p-4 border border-border-soft space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-muted">Estimasi Sewa (3 Hari)</span>
              <span className="font-semibold text-navy">{formatRupiah(subtotal3Days)}</span>
            </div>
            <p className="text-xs text-ink-muted">
              Durasi pinjaman (3 atau 7 hari), pilihan kurir, dan bank Virtual Account dipilih pada langkah pembayaran.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onCheckout();
            }}
            className="w-full rounded-xl bg-navy text-cream py-3 px-4 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-navy-dark transition-colors cursor-pointer"
          >
            Lanjut ke Pembayaran
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </ModalDialog>
  );
}
