import {CheckCircle2} from 'lucide-react';
import {
  REFERENSI_WARNA,
  SHOE_SIZES,
  SIZE_GUIDE_BOTTOMS,
  SIZE_GUIDE_TOPS_DRESS,
  TERMS_AND_CONDITIONS,
} from '../data/reference';
import {ModalDialog} from './ModalDialog';

interface ReferenceModalProps {
  open: boolean;
  activeTab: 'size' | 'color' | 'terms';
  onTabChange: (tab: 'size' | 'color' | 'terms') => void;
  onClose: () => void;
}

export function ReferenceModal({open, activeTab, onTabChange, onClose}: ReferenceModalProps) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Panduan Ukuran, Warna & Syarat Ketentuan"
      subtitle="Referensi resmi ROTERA Fashion Rental sebelum memilih barang"
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2" role="tablist">
          {[
            {id: 'size' as const, label: 'Ukuran (Size)'},
            {id: 'color' as const, label: 'Referensi Warna'},
            {id: 'terms' as const, label: 'Syarat & Ketentuan'},
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-navy text-cream'
                  : 'bg-cream-soft text-navy hover:bg-cream border border-border-soft'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'size' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-border-soft overflow-hidden">
              <table className="w-full text-sm text-left">
                <caption className="px-4 py-3 bg-navy text-cream font-semibold text-left text-xs uppercase tracking-wider">
                  Atasan / Dress (cm)
                </caption>
                <thead className="bg-cream-soft text-navy text-xs">
                  <tr>
                    <th scope="col" className="px-4 py-2.5">Ukuran</th>
                    <th scope="col" className="px-4 py-2.5">Lingkar Dada</th>
                    <th scope="col" className="px-4 py-2.5">Lingkar Pinggang</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-soft">
                  {SIZE_GUIDE_TOPS_DRESS.map((row) => (
                    <tr key={row.size} className="bg-surface">
                      <th scope="row" className="px-4 py-2.5 font-semibold text-navy">{row.size}</th>
                      <td className="px-4 py-2.5 text-ink-muted">{row.chest}</td>
                      <td className="px-4 py-2.5 text-ink-muted">{row.waist}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-2xl border border-border-soft overflow-hidden">
              <table className="w-full text-sm text-left">
                <caption className="px-4 py-3 bg-navy text-cream font-semibold text-left text-xs uppercase tracking-wider">
                  Celana dan Rok (cm)
                </caption>
                <thead className="bg-cream-soft text-navy text-xs">
                  <tr>
                    <th scope="col" className="px-4 py-2.5">Ukuran</th>
                    <th scope="col" className="px-4 py-2.5">Lingkar Pinggang</th>
                    <th scope="col" className="px-4 py-2.5">Lingkar Pinggul</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-soft">
                  {SIZE_GUIDE_BOTTOMS.map((row) => (
                    <tr key={row.size} className="bg-surface">
                      <th scope="row" className="px-4 py-2.5 font-semibold text-navy">{row.size}</th>
                      <td className="px-4 py-2.5 text-ink-muted">{row.waist}</td>
                      <td className="px-4 py-2.5 text-ink-muted">{row.hip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-cream-soft border border-border-soft p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-navy">Sepatu</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {SHOE_SIZES.map((s) => (
                    <span
                      key={s}
                      className="px-3 py-1 rounded-full bg-surface border border-border-soft text-xs font-semibold text-navy"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl bg-cream-soft border border-border-soft p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-navy">
                  Tas, Sunglasses &amp; Aksesoris
                </p>
                <p className="text-sm font-semibold text-navy mt-2">All Size (Satu Ukuran Standar)</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'color' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {REFERENSI_WARNA.map((w) => (
              <div
                key={w.name}
                className="rounded-2xl bg-cream-soft border border-border-soft p-4 flex flex-col items-center gap-2.5 text-center"
              >
                <span
                  className="w-12 h-12 rounded-full border border-navy/20 shadow-xs"
                  style={{backgroundColor: w.hex}}
                />
                <p className="text-sm font-semibold text-navy">{w.name}</p>
                <p className="text-[11px] font-mono text-ink-muted">{w.hex}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'terms' && (
          <div className="rounded-2xl bg-cream-soft border border-border-soft p-5 space-y-3">
            <h3 className="font-display text-xl text-navy">TERMS &amp; CONDITIONS — ROTERA</h3>
            <ol className="space-y-2.5 text-sm text-navy">
              {TERMS_AND_CONDITIONS.map((item, i) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-sage-dark mt-0.5 shrink-0" />
                  <span>
                    <strong className="font-semibold">{i + 1}.</strong> {item}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </ModalDialog>
  );
}
