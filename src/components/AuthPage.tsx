import {ArrowRight, Eye, EyeOff, ShieldCheck, Sparkles, UserPlus} from 'lucide-react';
import {useState} from 'react';
import {DEMO_ACCOUNT} from '../data/seedOrders';
import {GoogleAuthModal} from './GoogleAuthModal';

interface AuthPageProps {
  onLoginEmail: (email: string, password: string) => {ok: boolean; error?: string};
  onRegister: (payload: {
    name: string;
    email: string;
    phone: string;
    address: string;
    password: string;
  }) => {ok: boolean; error?: string};
  onLoginGoogle: (account: {name: string; email: string}) => void;
}

export function AuthPage({onLoginEmail, onRegister, onLoginGoogle}: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [googleOpen, setGoogleOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Register fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [regError, setRegError] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword) {
      setLoginError('Email dan kata sandi wajib diisi.');
      return;
    }
    const res = onLoginEmail(loginEmail, loginPassword);
    if (!res.ok) {
      setLoginError(res.error ?? 'Gagal masuk.');
    }
  };

  const handleFillDemo = () => {
    setLoginEmail(DEMO_ACCOUNT.email);
    setLoginPassword(DEMO_ACCOUNT.password);
    setLoginError('');
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPhone.trim() || !regPassword) {
      setRegError('Mohon lengkapi nama, email, nomor WhatsApp, dan kata sandi.');
      return;
    }
    if (!regEmail.includes('@')) {
      setRegError('Format email belum valid.');
      return;
    }
    if (regPassword.length < 6) {
      setRegError('Kata sandi minimal 6 karakter.');
      return;
    }
    if (regPassword !== regConfirm) {
      setRegError('Konfirmasi kata sandi tidak cocok.');
      return;
    }
    const res = onRegister({
      name: regName,
      email: regEmail,
      phone: regPhone,
      address: regAddress,
      password: regPassword,
    });
    if (!res.ok) {
      setRegError(res.error ?? 'Gagal mendaftar.');
    }
  };

  return (
    <main className="min-h-screen bg-canvas flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl border border-border-soft bg-surface grid grid-cols-1 lg:grid-cols-12">
        {/* Left Editorial Brand Panel matching Contoh poster */}
        <section className="lg:col-span-5 bg-navy text-cream p-8 md:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10 space-y-6">
            <div>
              <p className="font-display text-4xl tracking-wide text-surface">ROTERA.</p>
              <p className="text-xs uppercase tracking-[0.25em] text-blue mt-1">Fashion Rental</p>
            </div>

            <div className="w-12 h-0.5 bg-pink/60" />

            <h1 className="font-display text-3xl md:text-4xl leading-snug text-surface">
              Sewa gaya favoritmu untuk setiap momen.
            </h1>
            <p className="text-sm text-blue/90 leading-relaxed">
              Koleksi pakaian, tas, kacamata, sepatu, dan paketan konser atau event yang terkurasi rapi ala editorial minimalis.
            </p>

            <div className="space-y-2.5 pt-2 text-xs text-cream/90">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-pink shrink-0" />
                <span>Durasi fleksibel 3 hari atau 7 hari</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-sage shrink-0" />
                <span>Pembayaran Virtual Account BRI, BNI, BCA & Mandiri</span>
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-2xl overflow-hidden border border-white/15 aspect-[16/10] bg-navy-dark relative z-10">
            <img
              src="/src/assets/images/hero-rack.jpg"
              alt="Koleksi pakaian kurasi ROTERA"
              className="w-full h-full object-cover scale-[1.04]"
            />
          </div>
        </section>

        {/* Right Auth Form Card */}
        <section className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cream text-navy text-xs font-semibold">
                Langkah 1 · Akses Akun ROTERA
              </span>
              <h2 className="font-display text-3xl text-navy mt-3">
                {mode === 'login' ? 'Selamat Datang Kembali' : 'Buat Akun ROTERA'}
              </h2>
              <p className="text-sm text-ink-muted mt-1">
                {mode === 'login'
                  ? 'Masuk dengan akun ROTERA atau akun Google untuk mulai menyewa.'
                  : 'Daftar cepat untuk mulai memilih pakaian, aksesoris, dan paketan.'}
              </p>
            </div>

            {/* Mode Switcher Tabs */}
            <div className="grid grid-cols-2 p-1 rounded-xl bg-cream-soft border border-border-soft" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => {
                  setMode('login');
                  setLoginError('');
                }}
                className={`py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                  mode === 'login' ? 'bg-navy text-cream shadow-xs' : 'text-navy hover:bg-cream'
                }`}
              >
                Masuk Akun
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => {
                  setMode('register');
                  setRegError('');
                }}
                className={`py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                  mode === 'register' ? 'bg-navy text-cream shadow-xs' : 'text-navy hover:bg-cream'
                }`}
              >
                Buat Akun Baru
              </button>
            </div>

            {/* Google Sign-In */}
            <button
              type="button"
              onClick={() => setGoogleOpen(true)}
              className="w-full flex items-center justify-center gap-3 rounded-xl border border-border-soft bg-surface hover:bg-blue/30 py-3 px-4 text-sm font-semibold text-navy transition-colors cursor-pointer"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              Lanjutkan dengan Akun Google
            </button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-border-soft" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-surface px-3 text-ink-muted">atau pakai akun ROTERA</span>
              </div>
            </div>

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4" noValidate>
                <div>
                  <label htmlFor="login-email" className="block text-xs font-medium text-navy mb-1">
                    Email ROTERA
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    value={loginEmail}
                    onChange={(e) => {
                      setLoginEmail(e.target.value);
                      setLoginError('');
                    }}
                    placeholder="nadia@rotera.id"
                    autoComplete="email"
                    required
                    className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm text-navy focus:outline-2 focus:outline-navy"
                  />
                </div>

                <div>
                  <label htmlFor="login-password" className="block text-xs font-medium text-navy mb-1">
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => {
                        setLoginPassword(e.target.value);
                        setLoginError('');
                      }}
                      placeholder="Masukkan kata sandi"
                      autoComplete="current-password"
                      required
                      className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 pr-11 text-sm text-navy focus:outline-2 focus:outline-navy"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                      aria-pressed={showPassword}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-navy cursor-pointer p-1"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                    {loginError}
                  </p>
                )}

                <div className="flex items-center justify-between gap-2 bg-cream-soft border border-border-soft rounded-xl px-3.5 py-2.5">
                  <div className="text-xs text-ink-muted">
                    Akun demo: <span className="font-semibold text-navy">{DEMO_ACCOUNT.email}</span> /{' '}
                    <span className="font-semibold text-navy">{DEMO_ACCOUNT.password}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleFillDemo}
                    className="text-xs font-semibold text-navy underline underline-offset-2 hover:text-navy-dark shrink-0 cursor-pointer"
                  >
                    Isi Demo
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-navy text-cream py-3 px-4 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-navy-dark transition-colors cursor-pointer"
                >
                  Masuk ke Katalog ROTERA
                  <ArrowRight className="w-4 h-4" />
                </button>

                <p className="text-center text-xs text-ink-muted">
                  Belum punya akun ROTERA?{' '}
                  <button
                    type="button"
                    onClick={() => setMode('register')}
                    className="font-semibold text-navy underline underline-offset-2 cursor-pointer"
                  >
                    Buat akun di sini
                  </button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="reg-name" className="block text-xs font-medium text-navy mb-1">
                      Nama Lengkap <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="reg-name"
                      type="text"
                      value={regName}
                      onChange={(e) => {
                        setRegName(e.target.value);
                        setRegError('');
                      }}
                      placeholder="Nadia Putri"
                      autoComplete="name"
                      required
                      className="w-full rounded-xl border border-border-soft px-3.5 py-2 text-sm text-navy focus:outline-2 focus:outline-navy"
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-phone" className="block text-xs font-medium text-navy mb-1">
                      No. WhatsApp <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="reg-phone"
                      type="tel"
                      value={regPhone}
                      onChange={(e) => {
                        setRegPhone(e.target.value);
                        setRegError('');
                      }}
                      placeholder="081234567890"
                      autoComplete="tel"
                      required
                      className="w-full rounded-xl border border-border-soft px-3.5 py-2 text-sm text-navy focus:outline-2 focus:outline-navy"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-email" className="block text-xs font-medium text-navy mb-1">
                    Email <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={regEmail}
                    onChange={(e) => {
                      setRegEmail(e.target.value);
                      setRegError('');
                    }}
                    placeholder="nama@email.com"
                    autoComplete="email"
                    required
                    className="w-full rounded-xl border border-border-soft px-3.5 py-2 text-sm text-navy focus:outline-2 focus:outline-navy"
                  />
                </div>

                <div>
                  <label htmlFor="reg-address" className="block text-xs font-medium text-navy mb-1">
                    Alamat Pengiriman (Opsional, bisa dilengkapi saat checkout)
                  </label>
                  <input
                    id="reg-address"
                    type="text"
                    value={regAddress}
                    onChange={(e) => setRegAddress(e.target.value)}
                    placeholder="Jl. Kemang Raya No. 18, Jakarta Selatan"
                    autoComplete="street-address"
                    className="w-full rounded-xl border border-border-soft px-3.5 py-2 text-sm text-navy focus:outline-2 focus:outline-navy"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="reg-pw" className="block text-xs font-medium text-navy mb-1">
                      Kata Sandi <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="reg-pw"
                      type="password"
                      value={regPassword}
                      onChange={(e) => {
                        setRegPassword(e.target.value);
                        setRegError('');
                      }}
                      placeholder="Min. 6 karakter"
                      autoComplete="new-password"
                      required
                      className="w-full rounded-xl border border-border-soft px-3.5 py-2 text-sm text-navy focus:outline-2 focus:outline-navy"
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-pw2" className="block text-xs font-medium text-navy mb-1">
                      Ulangi Sandi <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="reg-pw2"
                      type="password"
                      value={regConfirm}
                      onChange={(e) => {
                        setRegConfirm(e.target.value);
                        setRegError('');
                      }}
                      placeholder="Ulangi kata sandi"
                      autoComplete="new-password"
                      required
                      className="w-full rounded-xl border border-border-soft px-3.5 py-2 text-sm text-navy focus:outline-2 focus:outline-navy"
                    />
                  </div>
                </div>

                {regError && (
                  <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                    {regError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full rounded-xl bg-navy text-cream py-3 px-4 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-navy-dark transition-colors cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  Buat Akun & Masuk
                </button>
              </form>
            )}
          </div>
        </section>
      </div>

      <GoogleAuthModal
        open={googleOpen}
        onClose={() => setGoogleOpen(false)}
        onSelectGoogleAccount={onLoginGoogle}
      />
    </main>
  );
}
