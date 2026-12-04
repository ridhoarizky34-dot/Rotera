import {CheckCircle2, Mail} from 'lucide-react';
import {useState} from 'react';
import {ModalDialog} from './ModalDialog';

interface GoogleAuthModalProps {
  open: boolean;
  onClose: () => void;
  onSelectGoogleAccount: (account: {name: string; email: string}) => void;
}

const PRESET_GOOGLE_ACCOUNTS = [
  {name: 'Nadia Putri', email: 'nadia.putri@gmail.com', badge: 'N'},
  {name: 'Alya Kusuma', email: 'alya.kusuma@gmail.com', badge: 'A'},
];

export function GoogleAuthModal({
  open,
  onClose,
  onSelectGoogleAccount,
}: GoogleAuthModalProps) {
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [error, setError] = useState('');

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = customEmail.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Masukkan alamat email Google yang valid.');
      return;
    }
    const derivedName = customName.trim() || trimmedEmail.split('@')[0];
    onSelectGoogleAccount({name: derivedName, email: trimmedEmail});
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Masuk dengan Akun Google"
      subtitle="Pilih akun Google dummy atau masukkan email Google Anda untuk simulasi"
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        <div className="space-y-2">
          {PRESET_GOOGLE_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => {
                onSelectGoogleAccount({name: acc.name, email: acc.email});
                onClose();
              }}
              className="w-full flex items-center gap-3.5 p-3.5 rounded-xl border border-border-soft bg-canvas hover:bg-blue/40 hover:border-navy/40 transition-colors text-left cursor-pointer"
            >
              <span className="w-10 h-10 rounded-full bg-navy text-cream font-semibold flex items-center justify-center shrink-0">
                {acc.badge}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-sm text-navy truncate">{acc.name}</p>
                <p className="text-xs text-ink-muted truncate">{acc.email}</p>
              </div>
              <CheckCircle2 className="w-4 h-4 text-sage-dark shrink-0" />
            </button>
          ))}
        </div>

        <div className="relative py-1">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-border-soft" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-surface px-3 text-ink-muted">atau gunakan akun lain</span>
          </div>
        </div>

        <form onSubmit={handleCustomSubmit} className="space-y-3" noValidate>
          <div>
            <label htmlFor="google-custom-name" className="block text-xs font-medium text-navy mb-1">
              Nama Tampilan
            </label>
            <input
              id="google-custom-name"
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Contoh: Sinta Dewi"
              autoComplete="name"
              className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm text-navy focus:outline-2 focus:outline-navy"
            />
          </div>
          <div>
            <label htmlFor="google-custom-email" className="block text-xs font-medium text-navy mb-1">
              Email Google <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="google-custom-email"
                type="email"
                value={customEmail}
                onChange={(e) => {
                  setCustomEmail(e.target.value);
                  setError('');
                }}
                placeholder="nama@gmail.com"
                autoComplete="email"
                aria-invalid={Boolean(error)}
                className="w-full rounded-xl border border-border-soft pl-10 pr-3.5 py-2.5 text-sm text-navy focus:outline-2 focus:outline-navy"
              />
            </div>
            {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-navy text-cream py-2.5 text-sm font-semibold hover:bg-navy-dark transition-colors cursor-pointer"
          >
            Lanjutkan dengan Email Ini
          </button>
        </form>
      </div>
    </ModalDialog>
  );
}
