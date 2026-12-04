import {
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Headphones,
  PackageCheck,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {COURIER_OPTIONS, TERMS_AND_CONDITIONS, VA_BANKS} from '../data/reference';
import type {
  BankCode,
  CartItem,
  CourierId,
  Order,
  RentalDuration,
  UserProfile,
} from '../types/rotera';
import {
  calculateRentalPrice,
  calculateReturnDueDate,
  formatDateId,
  formatRupiah,
} from '../utils/pricing';
import {ModalDialog} from './ModalDialog';

export interface CheckoutSession {
  source: 'cart' | 'direct';
  items: CartItem[];
  resumeOrder?: Order;
}

interface CheckoutModalProps {
  session: CheckoutSession | null;
  user: UserProfile;
  onClose: () => void;
  onCreateOrder: (params: {
    source: 'cart' | 'direct';
    items: CartItem[];
    duration: RentalDuration;
    customerName: string;
    customerPhone: string;
    shippingAddress: string;
    courier: (typeof COURIER_OPTIONS)[number];
    bank: BankCode;
  }) => Order;
  onConfirmPayment: (orderId: string) => Order | undefined;
  onOpenOrders: () => void;
  onOpenSupport: () => void;
  onNotifyToast: (message: string) => void;
}

export function CheckoutModal({
  session,
  user,
  onClose,
  onCreateOrder,
  onConfirmPayment,
  onOpenOrders,
  onOpenSupport,
  onNotifyToast,
}: CheckoutModalProps) {
  const [duration, setDuration] = useState<RentalDuration>(3);
  const [customerName, setCustomerName] = useState(user.name);
  const [customerPhone, setCustomerPhone] = useState(user.phone);
  const [shippingAddress, setShippingAddress] = useState(user.address);
  const [courierId, setCourierId] = useState<CourierId>('gosend');
  const [bank, setBank] = useState<BankCode>('BCA');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showFullTerms, setShowFullTerms] = useState(false);
  const [formError, setFormError] = useState('');

  const [step, setStep] = useState<'form' | 'va_waiting' | 'paid_done'>('form');
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [copiedVa, setCopiedVa] = useState(false);

  useEffect(() => {
    if (!session) return;
    setFormError('');
    setCopiedVa(false);
    if (session.resumeOrder) {
      setActiveOrder(session.resumeOrder);
      setStep(session.resumeOrder.status === 'paid' ? 'paid_done' : 'va_waiting');
    } else {
      setActiveOrder(null);
      setStep('form');
      setDuration(3);
      setCustomerName(user.name);
      setCustomerPhone(user.phone);
      setShippingAddress(user.address);
      setCourierId('gosend');
      setBank('BCA');
      setTermsAccepted(false);
      setShowFullTerms(false);
    }
    // Intentionally reset checkout form/step only when a new checkout session opens,
    // not when placeOrder updates user contact metadata mid-session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  if (!session) return null;

  const selectedCourier = COURIER_OPTIONS.find((c) => c.id === courierId) ?? COURIER_OPTIONS[0];
  const todayIso = new Date().toISOString().slice(0, 10);
  const previewDueDate = calculateReturnDueDate(todayIso, duration);
  const rentalSubtotal = session.items.reduce(
    (sum, item) => sum + calculateRentalPrice(item.basePrice3Days, duration) * item.quantity,
    0,
  );
  const grandTotal = rentalSubtotal + selectedCourier.fee;

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !shippingAddress.trim()) {
      setFormError('Nama, nomor WhatsApp, dan alamat pengiriman wajib diisi.');
      return;
    }
    if (!termsAccepted) {
      setFormError('Centang kotak persetujuan Syarat & Ketentuan ROTERA terlebih dahulu.');
      return;
    }
    const created = onCreateOrder({
      source: session.source,
      items: session.items,
      duration,
      customerName,
      customerPhone,
      shippingAddress,
      courier: selectedCourier,
      bank,
    });
    setActiveOrder(created);
    setStep('va_waiting');
    setFormError('');
  };

  const handleCopyVa = async () => {
    if (!activeOrder) return;
    try {
      await navigator.clipboard.writeText(activeOrder.vaNumber);
      setCopiedVa(true);
      setTimeout(() => setCopiedVa(false), 2000);
    } catch {
      setCopiedVa(true);
    }
  };

  const handleSimulatePay = () => {
    if (!activeOrder) return;
    const confirmed = onConfirmPayment(activeOrder.id);
    if (!confirmed) {
      setFormError('Pembayaran tidak dapat dikonfirmasi untuk status pesanan saat ini.');
      return;
    }
    setActiveOrder(confirmed);
    setStep('paid_done');
    onNotifyToast(
      `Pembayaran Selesai! Pesanan #${confirmed.id} via Virtual Account ${confirmed.bank} telah dikonfirmasi.`,
    );
  };

  return (
    <ModalDialog
      open
      onClose={onClose}
      title={
        step === 'form'
          ? 'Pembayaran & Pengiriman Sewa'
          : step === 'va_waiting'
            ? 'Menunggu Pembayaran Virtual Account'
            : 'Pembayaran Selesai'
      }
      subtitle={
        step === 'form'
          ? 'Pilih durasi pinjaman (3 atau 7 hari), kurir, S&K, dan bank Virtual Account'
          : activeOrder
            ? `Pesanan #${activeOrder.id}`
            : undefined
      }
      maxWidthClass="max-w-4xl"
    >
      {step === 'form' && (
        <form onSubmit={handlePlaceOrder} className="space-y-6" noValidate>
          {/* 1. Opsi Pinjaman (Strictly 3 or 7 days) */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-navy flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              1. Opsi Durasi Pinjaman (Hanya 3 atau 7 Hari)
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {([3, 7] as const).map((d) => {
                const active = duration === d;
                const priceForDuration = session.items.reduce(
                  (sum, item) => sum + calculateRentalPrice(item.basePrice3Days, d) * item.quantity,
                  0,
                );
                return (
                  <label
                    key={d}
                    className={`rounded-2xl border p-4 cursor-pointer flex items-center justify-between gap-3 transition-colors ${
                      active
                        ? 'bg-navy text-cream border-navy shadow-xs'
                        : 'bg-cream-soft text-navy border-border-soft hover:bg-cream'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="rental-duration"
                        checked={active}
                        onChange={() => setDuration(d)}
                        className="accent-pink"
                      />
                      <div>
                        <p className="font-semibold text-sm">{d} Hari Peminjaman</p>
                        <p className={`text-xs ${active ? 'text-blue/90' : 'text-ink-muted'}`}>
                          {d === 3 ? 'Tarif dasar sewa (3 hari)' : 'Tarif proporsional 7 hari'} · Kembali{' '}
                          {formatDateId(calculateReturnDueDate(todayIso, d))}
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold text-sm shrink-0">
                      {formatRupiah(priceForDuration)}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* 2. Identitas & Alamat */}
          <div className="rounded-2xl border border-border-soft bg-cream-soft p-4 space-y-3">
            <p className="text-sm font-semibold text-navy">2. Identitas &amp; Alamat Penyewa</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="chk-name" className="block text-xs font-medium text-navy mb-1">
                  Nama Lengkap <span className="text-red-600">*</span>
                </label>
                <input
                  id="chk-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    setFormError('');
                  }}
                  autoComplete="name"
                  required
                  className="w-full rounded-xl border border-border-soft bg-surface px-3.5 py-2 text-sm text-navy focus:outline-2 focus:outline-navy"
                />
              </div>
              <div>
                <label htmlFor="chk-phone" className="block text-xs font-medium text-navy mb-1">
                  No. WhatsApp <span className="text-red-600">*</span>
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => {
                    setCustomerPhone(e.target.value);
                    setFormError('');
                  }}
                  autoComplete="tel"
                  required
                  className="w-full rounded-xl border border-border-soft bg-surface px-3.5 py-2 text-sm text-navy focus:outline-2 focus:outline-navy"
                />
              </div>
            </div>
            <div>
              <label htmlFor="chk-addr" className="block text-xs font-medium text-navy mb-1">
                Alamat Pengiriman Lengkap <span className="text-red-600">*</span>
              </label>
              <textarea
                id="chk-addr"
                rows={2}
                value={shippingAddress}
                onChange={(e) => {
                  setShippingAddress(e.target.value);
                  setFormError('');
                }}
                autoComplete="street-address"
                required
                className="w-full rounded-xl border border-border-soft bg-surface px-3.5 py-2 text-sm text-navy focus:outline-2 focus:outline-navy"
              />
            </div>
          </div>

          {/* 3. Pilihan Kurir */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-navy flex items-center gap-2">
              <Truck className="w-4 h-4" />
              3. Pilih Kurir Pengiriman (Instan atau Reguler)
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {COURIER_OPTIONS.map((c) => {
                const active = c.id === courierId;
                return (
                  <label
                    key={c.id}
                    className={`rounded-2xl border p-3.5 cursor-pointer flex items-center justify-between gap-3 transition-colors ${
                      active
                        ? 'bg-blue/50 border-navy text-navy'
                        : 'bg-surface border-border-soft text-navy hover:bg-cream-soft'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="courier-choice"
                        checked={active}
                        onChange={() => setCourierId(c.id)}
                        className="accent-navy"
                      />
                      <div>
                        <p className="text-xs font-semibold">
                          <span className="px-2 py-0.5 rounded-full bg-cream text-[10px] mr-1.5 border border-border-soft">
                            {c.type}
                          </span>
                          {c.name}
                        </p>
                        <p className="text-[11px] text-ink-muted mt-0.5">{c.eta}</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold shrink-0">{formatRupiah(c.fee)}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* 4. Metode Pembayaran Virtual Account (4 Banks only) */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-navy flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              4. Metode Pembayaran Virtual Account (BRI, BNI, BCA, Mandiri)
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {VA_BANKS.map((b) => {
                const active = b.code === bank;
                return (
                  <label
                    key={b.code}
                    className={`rounded-2xl border p-3.5 cursor-pointer flex flex-col gap-1.5 transition-colors ${
                      active
                        ? 'bg-navy text-cream border-navy shadow-xs'
                        : 'bg-surface border-border-soft text-navy hover:bg-cream-soft'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm">{b.code} VA</span>
                      <input
                        type="radio"
                        name="va-bank"
                        checked={active}
                        onChange={() => setBank(b.code)}
                        className="accent-pink"
                      />
                    </div>
                    <p className={`text-[11px] ${active ? 'text-blue/90' : 'text-ink-muted'}`}>
                      Virtual Account
                    </p>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* 5. Syarat & Ketentuan */}
          <div className="rounded-2xl border border-border-soft bg-cream-soft p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-navy flex items-center gap-2">
                <FileText className="w-4 h-4" />
                5. Syarat &amp; Ketentuan ROTERA
              </p>
              <button
                type="button"
                onClick={() => setShowFullTerms((v) => !v)}
                aria-expanded={showFullTerms}
                className="text-xs font-semibold text-navy underline underline-offset-2 cursor-pointer"
              >
                {showFullTerms ? 'Sembunyikan 10 Poin S&K' : 'Baca 10 Poin S&K Lengkap'}
              </button>
            </div>

            {showFullTerms && (
              <ol className="text-xs text-navy space-y-1.5 bg-surface rounded-xl p-3.5 border border-border-soft">
                {TERMS_AND_CONDITIONS.map((pt, i) => (
                  <li key={pt}>
                    <strong>{i + 1}.</strong> {pt}
                  </li>
                ))}
              </ol>
            )}

            <label className="flex items-start gap-2.5 text-xs text-navy cursor-pointer">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => {
                  setTermsAccepted(e.target.checked);
                  setFormError('');
                }}
                className="mt-0.5 accent-navy w-4 h-4"
              />
              <span>
                Saya telah membaca dan menyetujui{' '}
                <strong>Syarat &amp; Ketentuan ROTERA</strong> (termasuk batas pengembalian{' '}
                <strong>{formatDateId(previewDueDate)}</strong> dan denda keterlambatan Rp10.000/hari).
              </span>
            </label>
          </div>

          {/* Ringkasan Biaya */}
          <div className="rounded-2xl bg-cream p-4 border border-border-soft space-y-2 text-sm">
            <div className="flex justify-between text-ink-muted">
              <span>Subtotal Sewa ({session.items.reduce((s, i) => s + i.quantity, 0)} item × {duration} hari)</span>
              <span className="font-semibold text-navy">{formatRupiah(rentalSubtotal)}</span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>Ongkos Kirim ({selectedCourier.name})</span>
              <span className="font-semibold text-navy">{formatRupiah(selectedCourier.fee)}</span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>Deposit Keamanan (Khusus Demo Tugas)</span>
              <span className="font-semibold text-sage-dark">Rp0</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-border-soft text-base font-semibold text-navy">
              <span>Total Tagihan Virtual Account</span>
              <span>{formatRupiah(grandTotal)}</span>
            </div>
          </div>

          {formError && (
            <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
              {formError}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-navy text-cream py-3.5 px-4 text-sm font-semibold hover:bg-navy-dark transition-colors cursor-pointer"
          >
            Buat Pesanan &amp; Dapatkan Virtual Account {bank} ({formatRupiah(grandTotal)})
          </button>
        </form>
      )}

      {step === 'va_waiting' && activeOrder && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-blue/45 border border-navy/20 p-5 text-center space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface text-navy text-xs font-semibold">
              <Building2 className="w-3.5 h-3.5" />
              {activeOrder.bank} Virtual Account
            </span>
            <p className="text-xs text-ink-muted">Nomor Virtual Account Pembayaran</p>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <p className="font-mono text-2xl sm:text-3xl font-bold tracking-wider text-navy">
                {activeOrder.vaNumber}
              </p>
              <button
                type="button"
                onClick={handleCopyVa}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface border border-border-soft text-xs font-semibold text-navy hover:bg-cream cursor-pointer"
              >
                {copiedVa ? <Check className="w-3.5 h-3.5 text-sage-dark" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedVa ? 'Tersalin' : 'Salin VA'}
              </button>
            </div>
            <p className="text-lg font-semibold text-navy">
              Total Bayar: {formatRupiah(activeOrder.totalAmount)}
            </p>
          </div>

          <div className="rounded-2xl bg-cream-soft border border-border-soft p-4 space-y-2 text-xs text-navy">
            <p className="font-semibold text-sm">Cara Pembayaran Virtual Account {activeOrder.bank}:</p>
            <ol className="list-decimal list-inside space-y-1 text-ink-muted">
              <li>Buka aplikasi m-Banking atau ATM {activeOrder.bank}, pilih menu Transfer / Virtual Account.</li>
              <li>Masukkan nomor VA <strong className="text-navy">{activeOrder.vaNumber}</strong>.</li>
              <li>Pastikan nominal tagihan <strong className="text-navy">{formatRupiah(activeOrder.totalAmount)}</strong> sesuai, lalu selesaikan pembayaran.</li>
              <li>Klik tombol simulasi di bawah untuk memproses konfirmasi pembayaran secara langsung.</li>
            </ol>
          </div>

          <button
            type="button"
            onClick={handleSimulatePay}
            className="w-full rounded-xl bg-navy text-cream py-3.5 px-4 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-navy-dark transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            Simulasi Konfirmasi Pembayaran Selesai
          </button>
        </div>
      )}

      {step === 'paid_done' && activeOrder && (
        <div className="py-4 text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-full bg-sage/35 text-navy flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9 text-sage-dark" />
          </div>

          <div className="space-y-1.5">
            <span className="inline-block px-3 py-1 rounded-full bg-sage/35 text-navy text-xs font-semibold">
              Notifikasi Pembayaran Diterima
            </span>
            <h3 className="font-display text-3xl text-navy">Pembayaran Sudah Selesai!</h3>
            <p className="text-sm text-ink-muted max-w-md mx-auto">
              Terima kasih, {activeOrder.customerName}. Pembayaran Virtual Account{' '}
              <strong>{activeOrder.bank}</strong> sebesar{' '}
              <strong>{formatRupiah(activeOrder.totalAmount)}</strong> telah berhasil diproses.
            </p>
          </div>

          <div className="rounded-2xl bg-cream-soft border border-border-soft p-4 text-left text-xs space-y-2 max-w-lg mx-auto">
            <div className="flex justify-between">
              <span className="text-ink-muted">ID Pesanan</span>
              <span className="font-semibold text-navy">{activeOrder.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Durasi &amp; Batas Pengembalian</span>
              <span className="font-semibold text-navy">
                {activeOrder.duration} Hari (Kembali {formatDateId(activeOrder.returnDueDate)})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Kurir</span>
              <span className="font-semibold text-navy">{activeOrder.courier.name}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenOrders();
              }}
              className="rounded-full border border-navy text-navy px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-2 hover:bg-cream cursor-pointer"
            >
              <PackageCheck className="w-4 h-4" />
              Lihat Pesanan Saya
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSupport();
              }}
              className="rounded-full bg-navy text-cream px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-2 hover:bg-navy-dark cursor-pointer"
            >
              <Headphones className="w-4 h-4" />
              Buka Support Center
            </button>
          </div>
        </div>
      )}
    </ModalDialog>
  );
}
