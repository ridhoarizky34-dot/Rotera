import {
  AlertTriangle,
  CheckCircle2,
  MessageSquare,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import type {Order, SupportMessage} from '../types/rotera';
import {calculateLateFee, formatDateId, formatRupiah} from '../utils/pricing';
import {ModalDialog} from './ModalDialog';

export type SupportTab = 'return' | 'seller' | 'priority';

interface SupportCenterModalProps {
  open: boolean;
  initialTab?: SupportTab;
  initialOrderId?: string;
  orders: Order[];
  sellerMessages: SupportMessage[];
  priorityMessages: SupportMessage[];
  onClose: () => void;
  onSubmitReturnRefund: (input: {
    orderId: string;
    type: 'return' | 'refund';
    reason: string;
    method: string;
    daysLate: number;
  }) => void;
  onSendMessage: (
    channel: 'seller' | 'priority',
    text: string,
    context?: {orderId?: string; issueType?: string},
  ) => {ticketId?: string};
  onNotifyToast: (message: string) => void;
}

const SELLER_QUICK_PROMPTS = [
  'Apakah stok Ruffle Blouse size M ready?',
  'Panduan ukuran lingkar dada untuk dress bagaimana?',
  'Apakah paketan konser bisa pilih size per item?',
  'Jadwal kirim GoSend Instant sampai jam berapa?',
];

export function SupportCenterModal({
  open,
  initialTab = 'return',
  initialOrderId,
  orders,
  sellerMessages,
  priorityMessages,
  onClose,
  onSubmitReturnRefund,
  onSendMessage,
  onNotifyToast,
}: SupportCenterModalProps) {
  const [tab, setTab] = useState<SupportTab>(initialTab);

  // Return / Refund state
  const [selectedOrderId, setSelectedOrderId] = useState<string>(initialOrderId ?? orders[0]?.id ?? '');
  const [requestType, setRequestType] = useState<'return' | 'refund'>('return');
  const [reason, setReason] = useState('Selesai masa sewa — siap dikembalikan');
  const [returnMethod, setReturnMethod] = useState('Pick Up GoSend');
  const [daysLate, setDaysLate] = useState(0);

  // Chat states
  const [sellerDraft, setSellerDraft] = useState('');
  const [priorityDraft, setPriorityDraft] = useState('');
  const [priorityOrderId, setPriorityOrderId] = useState<string>(orders[0]?.id ?? '');
  const [priorityIssue, setPriorityIssue] = useState('Barang Rusak / Kurang');

  useEffect(() => {
    if (!open) return;
    setTab(initialTab);
    const targetId = initialOrderId ?? orders.find((o) => o.status === 'paid')?.id ?? orders[0]?.id ?? '';
    setSelectedOrderId(targetId);
    setPriorityOrderId(targetId);
    // Intentionally initialize tab/order only when opening Support Center or changing explicit target props.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialTab, initialOrderId]);

  const activeOrder = orders.find((o) => o.id === selectedOrderId) ?? orders[0];
  const simulatedLateFee = requestType === 'return' ? calculateLateFee(daysLate) : 0;

  const handleReturnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder || activeOrder.status !== 'paid') return;
    onSubmitReturnRefund({
      orderId: activeOrder.id,
      type: requestType,
      reason,
      method: returnMethod,
      daysLate,
    });
    onNotifyToast(
      requestType === 'return'
        ? `Pengembalian untuk #${activeOrder.id} berhasil dijadwalkan.`
        : `Pengajuan refund untuk #${activeOrder.id} sedang diproses tim ROTERA.`,
    );
  };

  const handleSellerSend = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    onSendMessage('seller', clean);
    setSellerDraft('');
  };

  const handlePrioritySend = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = priorityDraft.trim();
    if (!clean) return;
    const res = onSendMessage('priority', clean, {
      orderId: priorityOrderId || undefined,
      issueType: priorityIssue,
    });
    setPriorityDraft('');
    if (res.ticketId) {
      onNotifyToast(`Tiket Priority CS ${res.ticketId} telah dibuat dan langsung ditangani.`);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="ROTERA Support Center"
      subtitle="Return & Refund Details, Contact Seller, dan Priority Customer Service"
      maxWidthClass="max-w-4xl"
    >
      <div className="space-y-6">
        {/* 3 Required Support Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'return'}
            onClick={() => setTab('return')}
            className={`rounded-2xl p-3.5 text-left border transition-colors cursor-pointer ${
              tab === 'return'
                ? 'bg-navy text-cream border-navy shadow-xs'
                : 'bg-cream-soft text-navy border-border-soft hover:bg-cream'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold text-xs sm:text-sm">
              <RotateCcw className="w-4 h-4 shrink-0" />
              View Return / Refund Details
            </div>
            <p className={`text-[11px] mt-1 ${tab === 'return' ? 'text-blue/90' : 'text-ink-muted'}`}>
              Jadwal kembali, denda &amp; ajukan refund
            </p>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'seller'}
            onClick={() => setTab('seller')}
            className={`rounded-2xl p-3.5 text-left border transition-colors cursor-pointer ${
              tab === 'seller'
                ? 'bg-navy text-cream border-navy shadow-xs'
                : 'bg-cream-soft text-navy border-border-soft hover:bg-cream'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold text-xs sm:text-sm">
              <MessageSquare className="w-4 h-4 shrink-0" />
              Contact Seller
            </div>
            <p className={`text-[11px] mt-1 ${tab === 'seller' ? 'text-blue/90' : 'text-ink-muted'}`}>
              Chat dummy stok, size &amp; jadwal kirim
            </p>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'priority'}
            onClick={() => setTab('priority')}
            className={`rounded-2xl p-3.5 text-left border transition-colors cursor-pointer ${
              tab === 'priority'
                ? 'bg-navy text-cream border-navy shadow-xs'
                : 'bg-cream-soft text-navy border-border-soft hover:bg-cream'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold text-xs sm:text-sm">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              Priority Customer Service
            </div>
            <p className={`text-[11px] mt-1 ${tab === 'priority' ? 'text-blue/90' : 'text-ink-muted'}`}>
              Jalur prioritas kendala &amp; tiket cepat
            </p>
          </button>
        </div>

        {/* Tab 1: View Return / Refund Details */}
        {tab === 'return' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl bg-cream-soft border border-border-soft p-4 space-y-3">
                <label htmlFor="ret-order-select" className="block text-xs font-semibold text-navy">
                  Pilih Pesanan untuk Dilihat / Diproses
                </label>
                <select
                  id="ret-order-select"
                  value={activeOrder?.id ?? ''}
                  onChange={(e) => setSelectedOrderId(e.target.value)}
                  className="w-full rounded-xl border border-border-soft bg-surface px-3 py-2 text-xs font-semibold text-navy"
                >
                  {orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      #{o.id} — {o.items[0]?.name} ({o.status})
                    </option>
                  ))}
                </select>

                {activeOrder && (
                  <div className="space-y-2 pt-2 border-t border-border-soft text-xs">
                    <div className="flex justify-between">
                      <span className="text-ink-muted">Status</span>
                      <span className="font-semibold text-navy uppercase">{activeOrder.status}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-muted">Mulai Sewa</span>
                      <span className="font-semibold text-navy">{formatDateId(activeOrder.rentStartDate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-muted">Batas Pengembalian</span>
                      <span className="font-semibold text-navy">{formatDateId(activeOrder.returnDueDate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-muted">Total Dibayar</span>
                      <span className="font-semibold text-navy">{formatRupiah(activeOrder.totalAmount)}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-2xl bg-blue/35 border border-border-soft p-4 space-y-2 text-xs text-navy">
                <p className="font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  Kebijakan Return &amp; Refund ROTERA
                </p>
                <ul className="list-disc list-inside space-y-1 text-ink-muted">
                  <li>Barang wajib dikembalikan bersih, rapi, dan sesuai tanggal kembali.</li>
                  <li>Keterlambatan pengembalian dikenakan biaya <strong>Rp10.000/hari</strong>.</li>
                  <li>Refund 100% berlaku jika dibatalkan sebelum dikirim atau barang diterima rusak/salah size.</li>
                </ul>
              </div>
            </div>

            <div className="lg:col-span-7">
              {activeOrder?.returnRequest ? (
                <div className="rounded-2xl bg-sage/25 border border-sage p-6 space-y-3">
                  <div className="flex items-center gap-2 text-navy font-semibold">
                    <CheckCircle2 className="w-5 h-5 text-sage-dark" />
                    Pengajuan {activeOrder.returnRequest.type === 'return' ? 'Pengembalian' : 'Refund'} Tercatat
                  </div>
                  <div className="text-xs space-y-1.5 text-navy">
                    <p><strong>Pesanan:</strong> #{activeOrder.id}</p>
                    <p><strong>Alasan:</strong> {activeOrder.returnRequest.reason}</p>
                    <p><strong>Metode:</strong> {activeOrder.returnRequest.method}</p>
                    <p>
                      <strong>Denda Keterlambatan ({activeOrder.returnRequest.daysLate} hari):</strong>{' '}
                      {formatRupiah(activeOrder.returnRequest.lateFee)}
                    </p>
                  </div>
                </div>
              ) : activeOrder?.status === 'paid' ? (
                <form
                  onSubmit={handleReturnSubmit}
                  className="rounded-2xl border border-border-soft bg-surface p-5 space-y-4"
                >
                  <h3 className="font-display text-xl text-navy">
                    Ajukan Pengembalian / Refund (#{activeOrder.id})
                  </h3>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setRequestType('return');
                        setReason('Selesai masa sewa — siap dikembalikan');
                      }}
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold border cursor-pointer ${
                        requestType === 'return'
                          ? 'bg-navy text-cream border-navy'
                          : 'bg-cream-soft text-navy border-border-soft'
                      }`}
                    >
                      Pengembalian Barang
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRequestType('refund');
                        setReason('Salah Size / Perlu Penukaran atau Refund');
                      }}
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold border cursor-pointer ${
                        requestType === 'refund'
                          ? 'bg-navy text-cream border-navy'
                          : 'bg-cream-soft text-navy border-border-soft'
                      }`}
                    >
                      Ajukan Refund
                    </button>
                  </div>

                  <div>
                    <label htmlFor="ret-reason" className="block text-xs font-semibold text-navy mb-1">
                      Alasan Pengajuan
                    </label>
                    <select
                      id="ret-reason"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="w-full rounded-xl border border-border-soft bg-cream-soft px-3 py-2 text-xs text-navy"
                    >
                      <option value="Selesai masa sewa — siap dikembalikan">
                        Selesai masa sewa — siap dikembalikan
                      </option>
                      <option value="Salah Size / Perlu Penukaran atau Refund">
                        Salah Size / Perlu Penukaran atau Refund
                      </option>
                      <option value="Barang Rusak / Noda saat diterima">
                        Barang Rusak / Noda saat diterima
                      </option>
                      <option value="Pembatalan sebelum barang dikirim (Refund 100%)">
                        Pembatalan sebelum barang dikirim (Refund 100%)
                      </option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="ret-method" className="block text-xs font-semibold text-navy mb-1">
                        Metode Pengiriman Balik
                      </label>
                      <select
                        id="ret-method"
                        value={returnMethod}
                        onChange={(e) => setReturnMethod(e.target.value)}
                        className="w-full rounded-xl border border-border-soft bg-cream-soft px-3 py-2 text-xs text-navy"
                      >
                        <option value="Pick Up GoSend">Pick Up GoSend</option>
                        <option value="Kirim via J&T / SiCepat / JNE">Kirim via J&amp;T / SiCepat / JNE</option>
                        <option value="Drop-off Butik ROTERA">Drop-off Butik ROTERA</option>
                      </select>
                    </div>

                    {requestType === 'return' && (
                      <div>
                        <label htmlFor="ret-late" className="block text-xs font-semibold text-navy mb-1">
                          Simulasi Hari Terlambat (Rp10.000/hari)
                        </label>
                        <input
                          id="ret-late"
                          type="number"
                          min={0}
                          max={30}
                          value={daysLate}
                          onChange={(e) => setDaysLate(Math.max(0, Number(e.target.value) || 0))}
                          className="w-full rounded-xl border border-border-soft bg-cream-soft px-3 py-2 text-xs text-navy"
                        />
                      </div>
                    )}
                  </div>

                  {requestType === 'return' && (
                    <div className="rounded-xl bg-cream p-3 text-xs flex justify-between items-center">
                      <span className="text-ink-muted">Estimasi Biaya Keterlambatan:</span>
                      <span className="font-semibold text-navy">{formatRupiah(simulatedLateFee)}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-navy text-cream py-3 text-sm font-semibold hover:bg-navy-dark transition-colors cursor-pointer"
                  >
                    {requestType === 'return' ? 'Konfirmasi Jadwal Pengembalian' : 'Kirim Pengajuan Refund'}
                  </button>
                </form>
              ) : (
                <div className="rounded-2xl bg-cream-soft border border-border-soft p-6 text-center space-y-2">
                  <p className="font-semibold text-sm text-navy">
                    Status pesanan #{activeOrder?.id}: {activeOrder?.status}
                  </p>
                  <p className="text-xs text-ink-muted">
                    Pilih pesanan berstatus <strong>paid</strong> (sudah dibayar) untuk mengajukan pengembalian atau refund, atau hubungi Priority CS di tab sebelah.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Contact Seller Dummy Chat */}
        {tab === 'seller' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {SELLER_QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSellerSend(q)}
                  className="px-3 py-1.5 rounded-full bg-cream-soft hover:bg-cream border border-border-soft text-xs font-medium text-navy cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-border-soft bg-cream-soft p-4 h-72 overflow-y-auto space-y-3">
              {sellerMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-navy text-cream rounded-br-xs'
                        : 'bg-surface text-navy border border-border-soft rounded-bl-xs'
                    }`}
                  >
                    <p className="text-[10px] opacity-75 mb-1 font-semibold">
                      {msg.sender === 'user' ? 'Anda' : 'Seller ROTERA'}
                    </p>
                    <p>{msg.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSellerSend(sellerDraft);
              }}
              className="flex gap-2"
            >
              <label htmlFor="seller-chat-input" className="sr-only">
                Ketik pesan ke Seller ROTERA
              </label>
              <input
                id="seller-chat-input"
                type="text"
                value={sellerDraft}
                onChange={(e) => setSellerDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing) return;
                }}
                placeholder="Tanya Seller ROTERA soal ukuran, stok, atau kurir..."
                className="flex-1 rounded-full border border-border-soft bg-surface px-4 py-2.5 text-sm text-navy focus:outline-2 focus:outline-navy"
              />
              <button
                type="submit"
                className="rounded-full bg-navy text-cream px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-navy-dark cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Kirim
              </button>
            </form>
          </div>
        )}

        {/* Tab 3: Priority Customer Service Dummy Chat */}
        {tab === 'priority' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-pink/35 border border-border-soft p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-navy">
                <Sparkles className="w-4 h-4" />
                Jalur Priority Customer Service · Tiket Otomatis Aktif
              </div>
              <div className="flex flex-wrap gap-2">
                <select
                  aria-label="Pilih pesanan terkait"
                  value={priorityOrderId}
                  onChange={(e) => setPriorityOrderId(e.target.value)}
                  className="rounded-full border border-border-soft bg-surface px-3 py-1 text-xs font-semibold text-navy"
                >
                  {orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      #{o.id}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Pilih kategori kendala"
                  value={priorityIssue}
                  onChange={(e) => setPriorityIssue(e.target.value)}
                  className="rounded-full border border-border-soft bg-surface px-3 py-1 text-xs font-semibold text-navy"
                >
                  <option value="Barang Rusak / Kurang">Barang Rusak / Kurang</option>
                  <option value="Salah Size">Salah Size</option>
                  <option value="Kendala Virtual Account">Kendala Virtual Account</option>
                  <option value="Kurir Terlambat">Kurir Terlambat</option>
                </select>
              </div>
            </div>

            <div className="rounded-2xl border border-border-soft bg-cream-soft p-4 h-72 overflow-y-auto space-y-3">
              {priorityMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-navy text-cream rounded-br-xs'
                        : 'bg-surface text-navy border border-border-soft rounded-bl-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-1">
                      <span className="text-[10px] opacity-75 font-semibold">
                        {msg.sender === 'user' ? 'Anda' : 'Priority Agent ROTERA'}
                      </span>
                      {msg.ticketId && (
                        <span className="px-2 py-0.5 rounded-full bg-sage/35 text-navy text-[10px] font-semibold">
                          {msg.ticketId}
                        </span>
                      )}
                    </div>
                    <p>{msg.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handlePrioritySend} className="flex gap-2">
              <label htmlFor="priority-chat-input" className="sr-only">
                Ketik keluhan ke Priority Customer Service
              </label>
              <input
                id="priority-chat-input"
                type="text"
                value={priorityDraft}
                onChange={(e) => setPriorityDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing) return;
                }}
                placeholder="Sampaikan kendala prioritas Anda (langsung dibuatkan nomor tiket)..."
                className="flex-1 rounded-full border border-border-soft bg-surface px-4 py-2.5 text-sm text-navy focus:outline-2 focus:outline-navy"
              />
              <button
                type="submit"
                className="rounded-full bg-navy text-cream px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-navy-dark cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Kirim Prioritas
              </button>
            </form>
          </div>
        )}
      </div>
    </ModalDialog>
  );
}
