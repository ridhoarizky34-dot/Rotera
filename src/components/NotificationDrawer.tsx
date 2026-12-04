import {Bell, CheckCheck, CreditCard, Headphones, RotateCcw} from 'lucide-react';
import type {NotificationItem} from '../types/rotera';
import {ModalDialog} from './ModalDialog';

interface NotificationDrawerProps {
  open: boolean;
  notifications: NotificationItem[];
  onClose: () => void;
  onMarkAllRead: () => void;
}

export function NotificationDrawer({
  open,
  notifications,
  onClose,
  onMarkAllRead,
}: NotificationDrawerProps) {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Pusat Notifikasi"
      subtitle="Pemberitahuan status pembayaran VA, pengembalian, dan layanan pelanggan"
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4">
        {unreadCount > 0 && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy hover:underline underline-offset-2 cursor-pointer"
            >
              <CheckCheck className="w-4 h-4" />
              Tandai Semua Dibaca ({unreadCount})
            </button>
          </div>
        )}

        {notifications.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <Bell className="w-8 h-8 text-ink-muted mx-auto" />
            <p className="text-sm text-ink-muted">Belum ada notifikasi baru.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => {
              const Icon =
                n.type === 'payment' ? CreditCard : n.type === 'return' ? RotateCcw : Headphones;
              return (
                <div
                  key={n.id}
                  className={`rounded-2xl border p-4 flex gap-3.5 ${
                    n.read ? 'bg-surface border-border-soft' : 'bg-blue/35 border-navy/25'
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-cream text-navy flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-navy">{n.title}</p>
                      {!n.read && (
                        <span className="w-2 h-2 rounded-full bg-navy shrink-0" aria-label="Belum dibaca" />
                      )}
                    </div>
                    <p className="text-xs text-ink-muted leading-relaxed">{n.message}</p>
                    <p className="text-[10px] text-ink-muted">
                      {new Date(n.createdAt).toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ModalDialog>
  );
}
