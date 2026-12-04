import {
  Bell,
  Headphones,
  LogOut,
  PackageCheck,
  Ruler,
  Search,
  ShoppingBag,
  User as UserIcon,
  X,
} from 'lucide-react';
import type {UserProfile} from '../types/rotera';

interface HeaderProps {
  user: UserProfile;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  cartCount: number;
  unreadNotifications: number;
  onOpenCart: () => void;
  onOpenNotifications: () => void;
  onOpenSupport: () => void;
  onOpenReference: (tab?: 'size' | 'color' | 'terms') => void;
  onOpenOrders: () => void;
  onSelectPaketan: () => void;
  onLogout: () => void;
}

export function Header({
  user,
  searchQuery,
  onSearchChange,
  cartCount,
  unreadNotifications,
  onOpenCart,
  onOpenNotifications,
  onOpenSupport,
  onOpenReference,
  onOpenOrders,
  onSelectPaketan,
  onLogout,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-border-soft">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-18 flex items-center justify-between gap-3 sm:gap-5">
          {/* Brand Logo */}
          <a
            href="#top"
            className="flex items-baseline gap-2 shrink-0 group focus-visible:outline-2 focus-visible:outline-navy rounded-lg px-1"
          >
            <span className="font-display text-2xl sm:text-3xl tracking-tight text-navy">ROTERA.</span>
            <span className="hidden xl:inline-block text-[11px] uppercase tracking-[0.2em] text-ink-muted">
              Fashion Rental
            </span>
          </a>

          {/* Uniqlo-style Search Bar */}
          <search className="flex-1 max-w-md">
            <form
              onSubmit={(e) => e.preventDefault()}
              className="relative flex items-center"
              role="search"
            >
              <Search className="w-4 h-4 text-ink-muted absolute left-3.5 pointer-events-none" />
              <label htmlFor="rotera-search" className="sr-only">
                Cari pakaian, aksesoris, atau paketan
              </label>
              <input
                id="rotera-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari blouse, dress, paketan konser..."
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                className="w-full rounded-full bg-cream-soft border border-border-soft pl-10 pr-9 py-2 text-sm text-navy placeholder:text-ink-muted/75 focus:outline-2 focus:outline-navy focus:bg-surface transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Hapus kata kunci pencarian"
                  className="absolute right-2.5 p-1 rounded-full text-ink-muted hover:text-navy cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>
          </search>

          {/* Desktop Quick Nav */}
          <nav aria-label="Menu utama" className="hidden lg:flex items-center gap-1 text-xs font-semibold">
            <button
              type="button"
              onClick={onSelectPaketan}
              className="px-3 py-2 rounded-full text-navy hover:bg-cream transition-colors cursor-pointer"
            >
              Paketan
            </button>
            <button
              type="button"
              onClick={() => onOpenReference('size')}
              className="px-3 py-2 rounded-full text-navy hover:bg-cream transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Ruler className="w-3.5 h-3.5" />
              Ukuran & S&K
            </button>
            <button
              type="button"
              onClick={onOpenOrders}
              className="px-3 py-2 rounded-full text-navy hover:bg-cream transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <PackageCheck className="w-3.5 h-3.5" />
              Pesanan
            </button>
            <button
              type="button"
              onClick={onOpenSupport}
              className="px-3 py-2 rounded-full bg-blue/60 text-navy hover:bg-blue transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Headphones className="w-3.5 h-3.5" />
              Support Center
            </button>
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label={`Notifikasi (${unreadNotifications} belum dibaca)`}
              className="relative p-2.5 rounded-full text-navy hover:bg-cream transition-colors cursor-pointer"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifications > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-4 h-4 px-1 rounded-full bg-navy text-cream text-[10px] font-semibold flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Keranjang (${cartCount} item)`}
              className="relative p-2.5 rounded-full text-navy hover:bg-cream transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-4 h-4 px-1 rounded-full bg-pink text-navy text-[10px] font-bold flex items-center justify-center border border-navy/20">
                  {cartCount}
                </span>
              )}
            </button>

            <div className="hidden sm:flex items-center gap-2 pl-2 ml-1 border-l border-border-soft">
              <div className="text-right leading-tight">
                <p className="text-xs font-semibold text-navy max-w-28 truncate">{user.name}</p>
                <p className="text-[10px] text-ink-muted uppercase tracking-wider">
                  {user.provider === 'google' ? 'Google' : 'ROTERA'}
                </p>
              </div>
              <button
                type="button"
                onClick={onLogout}
                title="Keluar akun"
                aria-label="Keluar akun"
                className="p-2 rounded-full bg-cream-soft hover:bg-pink/50 text-navy transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={onLogout}
              aria-label="Keluar akun"
              className="sm:hidden p-2 rounded-full bg-cream-soft text-navy cursor-pointer"
            >
              <UserIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Quick Links */}
        <div className="flex lg:hidden items-center gap-2 pb-2.5 overflow-x-auto text-xs font-semibold">
          <button
            type="button"
            onClick={onSelectPaketan}
            className="px-3 py-1.5 rounded-full bg-cream-soft text-navy shrink-0 cursor-pointer"
          >
            Paketan Event
          </button>
          <button
            type="button"
            onClick={() => onOpenReference('size')}
            className="px-3 py-1.5 rounded-full bg-cream-soft text-navy shrink-0 cursor-pointer"
          >
            Panduan Size & S&K
          </button>
          <button
            type="button"
            onClick={onOpenOrders}
            className="px-3 py-1.5 rounded-full bg-cream-soft text-navy shrink-0 cursor-pointer"
          >
            Pesanan Saya
          </button>
          <button
            type="button"
            onClick={onOpenSupport}
            className="px-3 py-1.5 rounded-full bg-blue text-navy shrink-0 cursor-pointer"
          >
            Support Center
          </button>
        </div>
      </div>
    </header>
  );
}
