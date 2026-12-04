import {Headphones, RotateCcw, Ruler, ShieldCheck} from 'lucide-react';

interface FooterProps {
  onOpenReference: (tab: 'size' | 'color' | 'terms') => void;
  onOpenSupport: (tab: 'return' | 'seller' | 'priority') => void;
  onResetDemo: () => void;
}

export function Footer({onOpenReference, onOpenSupport, onResetDemo}: FooterProps) {
  return (
    <footer className="bg-navy text-cream mt-12 border-t border-navy-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-3">
          <p className="font-display text-3xl text-surface">ROTERA.</p>
          <p className="text-xs uppercase tracking-[0.2em] text-blue">Fashion Rental</p>
          <p className="text-sm text-blue/90 leading-relaxed max-w-sm">
            Sewa gaya favoritmu untuk setiap momen — kurasi busana, tas, sepatu, kacamata, dan paketan acara dengan durasi 3 atau 7 hari.
          </p>
        </div>

        <div className="md:col-span-3 space-y-2.5 text-xs">
          <p className="font-semibold text-sm text-surface">Panduan &amp; Ketentuan</p>
          <ul className="space-y-2 text-blue/90">
            <li>
              <button
                type="button"
                onClick={() => onOpenReference('size')}
                className="inline-flex items-center gap-1.5 hover:text-surface cursor-pointer"
              >
                <Ruler className="w-3.5 h-3.5" />
                Panduan Ukuran (Size)
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onOpenReference('color')}
                className="hover:text-surface cursor-pointer"
              >
                Referensi Warna
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onOpenReference('terms')}
                className="inline-flex items-center gap-1.5 hover:text-surface cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Syarat &amp; Ketentuan ROTERA
              </button>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-2.5 text-xs">
          <p className="font-semibold text-sm text-surface">Support Center</p>
          <ul className="space-y-2 text-blue/90">
            <li>
              <button
                type="button"
                onClick={() => onOpenSupport('return')}
                className="inline-flex items-center gap-1.5 hover:text-surface cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                View Return / Refund Details
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onOpenSupport('seller')}
                className="inline-flex items-center gap-1.5 hover:text-surface cursor-pointer"
              >
                <Headphones className="w-3.5 h-3.5" />
                Contact Seller &amp; Priority Customer Service
              </button>
            </li>
          </ul>
          <div className="pt-3">
            <button
              type="button"
              onClick={onResetDemo}
              className="px-3 py-1.5 rounded-full border border-cream/30 text-[11px] font-semibold text-cream hover:bg-white/10 cursor-pointer"
            >
              Reset Data Demo
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 px-4 text-center text-xs text-blue/80">
        © 2026 ROTERA Fashion Rental · Prototipe Desain Web Tugas Kuliah · Virtual Account BRI · BNI · BCA · Mandiri
      </div>
    </footer>
  );
}
