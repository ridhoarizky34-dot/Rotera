import {ArrowDown, Check, Sparkles} from 'lucide-react';
import {motion} from 'motion/react';
import type {PackageBundle} from '../types/rotera';
import {formatRupiah} from '../utils/pricing';

interface HeroSectionProps {
  featuredPackage: PackageBundle;
  onExploreCatalog: () => void;
  onOpenPackage: (pkg: PackageBundle) => void;
  onOpenReference: (tab: 'size' | 'color' | 'terms') => void;
}

export function HeroSection({
  featuredPackage,
  onExploreCatalog,
  onOpenPackage,
  onOpenReference,
}: HeroSectionProps) {
  return (
    <section id="top" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Navy Editorial Poster Panel matching Contoh */}
        <motion.div
          initial={{opacity: 0, y: 12}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.45}}
          className="lg:col-span-5 rounded-3xl bg-navy text-cream overflow-hidden flex flex-col justify-between relative shadow-lg"
        >
          <div className="p-7 sm:p-9 space-y-5 relative z-10">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-display text-3xl sm:text-4xl text-surface tracking-tight">ROTERA.</p>
                <p className="text-xs uppercase tracking-[0.22em] text-blue/90 mt-0.5">Fashion Rental</p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface/10 text-cream text-xs font-medium border border-white/15">
                <Sparkles className="w-3.5 h-3.5 text-pink" />
                3 & 7 Hari
              </span>
            </div>

            {/* Minimalist Hanger Icon from Contoh */}
            <svg
              className="w-12 h-8 text-cream/85"
              viewBox="0 0 64 40"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M32 10a4 4 0 1 0-4-4c0 2.2 4 3 4 6v3" />
              <path d="M32 15 6 31a2 2 0 0 0 1 3.7h50A2 2 0 0 0 58 31L32 15Z" />
            </svg>

            <h1 className="font-display text-3xl sm:text-4xl leading-[1.18] text-surface">
              Sewa gaya favoritmu untuk setiap momen.
            </h1>

            <p className="text-sm text-blue/90 leading-relaxed max-w-md">
              Pilih atasan, celana, rok, dress, tas, sepatu, kacamata, atau paketan konser &amp; event dengan ukuran yang pas.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={onExploreCatalog}
                className="rounded-full bg-cream text-navy px-5 py-2.5 text-sm font-semibold inline-flex items-center gap-2 hover:bg-surface transition-colors cursor-pointer"
              >
                Jelajahi Katalog
                <ArrowDown className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenReference('size')}
                className="rounded-full border border-cream/35 text-cream px-4 py-2.5 text-sm font-semibold hover:bg-white/10 transition-colors cursor-pointer"
              >
                Panduan Size
              </button>
            </div>
          </div>

          {/* Decorative wave + rack photo at bottom */}
          <div className="relative mt-2">
            <svg
              viewBox="0 0 400 32"
              className="w-full h-6 text-cream/25 block"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0 16 Q 100 0 200 16 T 400 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
            <div className="h-44 sm:h-52 overflow-hidden">
              <img
                src="/src/assets/images/hero-rack.jpg"
                alt="Rak koleksi busana dan tas kurasi ROTERA"
                className="w-full h-full object-cover scale-[1.04]"
              />
            </div>
          </div>
        </motion.div>

        {/* Right Editorial Spotlight + Quick Guides (matching Contoh layout density) */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div className="rounded-3xl bg-cream-soft border border-border-soft p-6 sm:p-8 flex-1 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-5 rounded-2xl overflow-hidden bg-surface border border-border-soft aspect-[4/5]">
              <img
                src={featuredPackage.coverImage}
                alt={featuredPackage.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="sm:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-pink/60 text-navy text-xs font-semibold">
                  Paketan Populer
                </span>
                <span className="px-3 py-1 rounded-full bg-blue text-navy text-xs font-semibold">
                  {featuredPackage.occasionTag}
                </span>
              </div>

              <h2 className="font-display text-3xl text-navy leading-tight">{featuredPackage.name}</h2>
              <p className="text-sm text-ink-muted leading-relaxed">{featuredPackage.description}</p>

              <div className="flex flex-wrap items-center gap-3">
                <span className="px-4 py-1.5 rounded-full bg-cream text-navy text-sm font-semibold border border-border-soft">
                  {formatRupiah(featuredPackage.price3Days)} / 3 hari
                </span>
                <span className="text-xs text-ink-muted">
                  atau {formatRupiah(featuredPackage.price3Days * 2)} / 7 hari · Size per item
                </span>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onOpenPackage(featuredPackage)}
                  className="rounded-full bg-navy text-cream px-6 py-2.5 text-sm font-semibold hover:bg-navy-dark transition-colors cursor-pointer"
                >
                  Pilih Size Per Item &amp; Sewa
                </button>
              </div>
            </div>
          </div>

          {/* 3 Editorial Reference Quick Tiles (Size, Color, T&C) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => onOpenReference('size')}
              className="rounded-2xl bg-surface border border-border-soft p-4 text-left hover:border-navy/40 hover:bg-cream-soft transition-colors cursor-pointer"
            >
              <p className="text-[11px] uppercase tracking-wider text-ink-muted font-semibold">Panduan</p>
              <p className="font-display text-lg text-navy mt-0.5">Ukuran (Size)</p>
              <p className="text-xs text-ink-muted mt-1">Atasan S–XL, Celana/Rok S–XL, Sepatu 36–40</p>
            </button>

            <button
              type="button"
              onClick={() => onOpenReference('color')}
              className="rounded-2xl bg-surface border border-border-soft p-4 text-left hover:border-navy/40 hover:bg-cream-soft transition-colors cursor-pointer"
            >
              <p className="text-[11px] uppercase tracking-wider text-ink-muted font-semibold">Palet</p>
              <p className="font-display text-lg text-navy mt-0.5">Referensi Warna</p>
              <div className="flex items-center gap-1.5 mt-2">
                {['#F5EBDD', '#D4C4E3', '#EBCBD0', '#B6D4E8', '#A6B8A0', '#183D69'].map((hex) => (
                  <span
                    key={hex}
                    className="w-4 h-4 rounded-full border border-navy/20"
                    style={{backgroundColor: hex}}
                  />
                ))}
              </div>
            </button>

            <button
              type="button"
              onClick={() => onOpenReference('terms')}
              className="rounded-2xl bg-surface border border-border-soft p-4 text-left hover:border-navy/40 hover:bg-cream-soft transition-colors cursor-pointer"
            >
              <p className="text-[11px] uppercase tracking-wider text-ink-muted font-semibold">Ketentuan</p>
              <p className="font-display text-lg text-navy mt-0.5">Syarat &amp; Ketentuan</p>
              <p className="text-xs text-ink-muted mt-1 flex items-center gap-1">
                <Check className="w-3.5 h-3.5 text-sage-dark shrink-0" />
                Min. 3 hari · Denda Rp10.000/hari
              </p>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
