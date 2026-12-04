import {Heart, Layers, Sparkles} from 'lucide-react';
import {useMemo, useState} from 'react';
import {CATEGORIES, PRODUCTS} from '../data/catalog';
import {PACKAGES} from '../data/packages';
import type {CategoryId, PackageBundle, Product} from '../types/rotera';
import {formatRupiah} from '../utils/pricing';

interface CatalogSectionProps {
  selectedCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
  searchQuery: string;
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  onSelectProduct: (product: Product) => void;
  onSelectPackage: (pkg: PackageBundle) => void;
}

export function CatalogSection({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  wishlist,
  onToggleWishlist,
  onSelectProduct,
  onSelectPackage,
}: CatalogSectionProps) {
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc'>('default');
  const [activeSwatches, setActiveSwatches] = useState<Record<string, number>>({});

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredPackages = useMemo(() => {
    if (selectedCategory !== 'all' && selectedCategory !== 'paketan') return [];
    const list = PACKAGES.filter((pkg) => {
      if (!normalizedQuery) return true;
      const itemsText = pkg.itemIds
        .map((id) => PRODUCTS.find((p) => p.id === id)?.name ?? '')
        .join(' ')
        .toLowerCase();
      return (
        pkg.name.toLowerCase().includes(normalizedQuery) ||
        pkg.occasionTag.toLowerCase().includes(normalizedQuery) ||
        pkg.description.toLowerCase().includes(normalizedQuery) ||
        itemsText.includes(normalizedQuery)
      );
    });
    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price3Days - b.price3Days);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price3Days - a.price3Days);
    return list;
  }, [selectedCategory, normalizedQuery, sortBy]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'paketan') return [];
    const list = PRODUCTS.filter((p) => {
      const catMatch = selectedCategory === 'all' || p.category === selectedCategory;
      if (!catMatch) return false;
      if (!normalizedQuery) return true;
      return (
        p.name.toLowerCase().includes(normalizedQuery) ||
        p.categoryLabel.toLowerCase().includes(normalizedQuery) ||
        p.id.toLowerCase().includes(normalizedQuery) ||
        p.colors.some((c) => c.name.toLowerCase().includes(normalizedQuery))
      );
    });
    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price3Days - b.price3Days);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price3Days - a.price3Days);
    return list;
  }, [selectedCategory, normalizedQuery, sortBy]);

  const totalCount = filteredPackages.length + filteredProducts.length;
  const productById = useMemo(() => new Map(PRODUCTS.map((p) => [p.id, p])), []);

  return (
    <section id="katalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Category Tabs & Sort */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-soft pb-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-navy text-cream shadow-xs'
                    : 'bg-cream-soft text-navy hover:bg-cream border border-border-soft'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
          <span className="text-xs text-ink-muted">{totalCount} pilihan tampil</span>
          <label htmlFor="sort-select" className="sr-only">
            Urutkan produk
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'default' | 'price-asc' | 'price-desc')}
            className="rounded-full bg-surface border border-border-soft px-3.5 py-2 text-xs font-semibold text-navy focus:outline-2 focus:outline-navy cursor-pointer"
          >
            <option value="default">Urutkan: Kurasi ROTERA</option>
            <option value="price-asc">Harga: Termurah</option>
            <option value="price-desc">Harga: Termahal</option>
          </select>
        </div>
      </div>

      {/* Empty State */}
      {totalCount === 0 && (
        <div className="rounded-3xl bg-cream-soft border border-border-soft p-12 text-center space-y-3">
          <p className="font-display text-2xl text-navy">Tidak ada koleksi yang cocok</p>
          <p className="text-sm text-ink-muted">
            Coba kata kunci lain atau lihat semua kategori koleksi ROTERA.
          </p>
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className="rounded-full bg-navy text-cream px-5 py-2.5 text-sm font-semibold cursor-pointer"
          >
            Tampilkan Semua Koleksi
          </button>
        </div>
      )}

      {/* Paketan Section */}
      {filteredPackages.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl text-navy flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-navy" />
                Paketan Acara &amp; Konser
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted">
                Satu set lengkap lebih hemat — pilih ukuran dan warna untuk setiap item di dalam paket.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredPackages.map((pkg) => {
              const bundleItems = pkg.itemIds
                .map((id) => productById.get(id))
                .filter((x): x is Product => Boolean(x));
              const sumSingle = bundleItems.reduce((acc, item) => acc + item.price3Days, 0);
              const saved = sumSingle - pkg.price3Days;
              const isWishlisted = wishlist.includes(pkg.id);

              return (
                <article
                  key={pkg.id}
                  className="rounded-2xl bg-surface border border-border-soft p-4 sm:p-5 flex flex-col sm:flex-row gap-5 hover:border-navy/35 transition-all shadow-xs"
                >
                  <div className="sm:w-44 shrink-0 relative rounded-xl overflow-hidden bg-cream-soft aspect-[4/5]">
                    <img
                      src={pkg.coverImage}
                      alt={pkg.name}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                    />
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(pkg.id)}
                      aria-label={`Simpan ${pkg.name} ke wishlist`}
                      className="absolute top-2.5 right-2.5 p-2 rounded-full bg-surface/90 text-navy hover:bg-pink/70 transition-colors cursor-pointer"
                    >
                      <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-navy text-navy' : ''}`} />
                    </button>
                  </div>

                  <div className="flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-blue text-navy text-[11px] font-semibold">
                          {pkg.occasionTag}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-sage/35 text-navy text-[11px] font-semibold">
                          Hemat {formatRupiah(saved)}
                        </span>
                      </div>
                      <h3 className="font-display text-2xl text-navy">{pkg.name}</h3>
                      <p className="text-xs text-ink-muted leading-relaxed">{pkg.description}</p>

                      {/* Included items mini thumbnails */}
                      <div className="flex items-center gap-1.5 pt-1">
                        <Layers className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                        <span className="text-[11px] font-semibold text-navy">
                          {bundleItems.length} Item:
                        </span>
                        <div className="flex -space-x-1.5">
                          {bundleItems.map((item) => (
                            <img
                              key={item.id}
                              src={item.colors[0].image}
                              alt={item.name}
                              title={item.name}
                              className="w-7 h-7 rounded-full object-cover border-2 border-surface bg-cream-soft"
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-border-soft">
                      <div>
                        <span className="inline-block px-3.5 py-1 rounded-full bg-cream text-navy text-sm font-semibold">
                          {formatRupiah(pkg.price3Days)} / 3 hari
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectPackage(pkg)}
                        className="rounded-full bg-navy text-cream px-4 py-2 text-xs sm:text-sm font-semibold hover:bg-navy-dark transition-colors cursor-pointer"
                      >
                        Pilih Size Item
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Individual Product Grid */}
      {filteredProducts.length > 0 && (
        <div className="space-y-4">
          {selectedCategory === 'all' && (
            <div className="pt-2">
              <h2 className="font-display text-2xl sm:text-3xl text-navy">Katalog Satuan ROTERA</h2>
              <p className="text-xs sm:text-sm text-ink-muted">
                Klik warna untuk melihat variasi, lalu pilih size sebelum masuk keranjang atau bayar.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProducts.map((product) => {
              const activeIdx = activeSwatches[product.id] ?? 0;
              const activeColor = product.colors[activeIdx] ?? product.colors[0];
              const isWishlisted = wishlist.includes(product.id);

              return (
                <article
                  key={product.id}
                  className="group rounded-2xl bg-surface border border-border-soft p-3.5 flex flex-col justify-between hover:-translate-y-0.5 hover:border-navy/35 transition-all shadow-xs"
                >
                  <div>
                    <div className="relative rounded-xl overflow-hidden bg-cream-soft aspect-[4/5]">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="w-full h-full block cursor-pointer focus-visible:outline-2 focus-visible:outline-navy"
                        aria-label={`Lihat detail ${product.name}`}
                      >
                        <img
                          src={activeColor.image}
                          alt={`${product.name} warna ${activeColor.name}`}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleWishlist(product.id)}
                        aria-label={`Simpan ${product.name} ke wishlist`}
                        className="absolute top-2.5 right-2.5 p-2 rounded-full bg-surface/90 text-navy hover:bg-pink/70 transition-colors cursor-pointer shadow-xs"
                      >
                        <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-navy text-navy' : ''}`} />
                      </button>

                      <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-surface/90 text-navy text-[10px] font-semibold">
                        {product.id} · {product.sizes.length === 1 ? 'All Size' : `Size ${product.sizes[0]}–${product.sizes[product.sizes.length - 1]}`}
                      </span>
                    </div>

                    <div className="pt-3.5 px-1 space-y-1.5">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-left block w-full cursor-pointer"
                      >
                        <h3 className="font-display text-xl text-navy leading-snug group-hover:underline underline-offset-4">
                          {product.name}
                        </h3>
                      </button>
                      <p className="text-xs text-ink-muted">{product.categoryLabel}</p>
                    </div>
                  </div>

                  <div className="pt-3 px-1 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-block px-3 py-1 rounded-full bg-cream text-navy text-xs sm:text-sm font-semibold">
                        {formatRupiah(product.price3Days)} / 3 hari
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-1.5" role="group" aria-label={`Pilihan warna ${product.name}`}>
                        {product.colors.map((c, idx) => (
                          <button
                            key={c.name}
                            type="button"
                            onClick={() => setActiveSwatches((prev) => ({...prev, [product.id]: idx}))}
                            aria-label={`Warna ${c.name}`}
                            aria-pressed={idx === activeIdx}
                            className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                              idx === activeIdx
                                ? 'border-navy ring-2 ring-navy/30 scale-110'
                                : 'border-navy/25 hover:scale-105'
                            }`}
                            style={{backgroundColor: c.hex}}
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="rounded-full bg-navy text-cream px-3.5 py-1.5 text-xs font-semibold hover:bg-navy-dark transition-colors cursor-pointer"
                      >
                        Pilih Size
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
