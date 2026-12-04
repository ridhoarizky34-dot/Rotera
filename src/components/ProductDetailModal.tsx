import {AlertCircle, Check, Minus, Plus, Ruler, ShoppingBag, Sparkles} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {PRODUCTS} from '../data/catalog';
import type {CartItem, PackageBundle, PackageItemSelection, Product} from '../types/rotera';
import {isPackageSelectionComplete} from '../utils/cart';
import {calculateRentalPrice, formatRupiah} from '../utils/pricing';
import {ModalDialog} from './ModalDialog';

export type DetailTarget =
  | {kind: 'product'; product: Product}
  | {kind: 'package'; pkg: PackageBundle}
  | null;

interface ProductDetailModalProps {
  target: DetailTarget;
  onClose: () => void;
  onOpenSizeGuide: () => void;
  onAddToCart: (item: Omit<CartItem, 'id' | 'quantity'>, qty: number) => void;
  onDirectCheckout: (item: Omit<CartItem, 'id' | 'quantity'>, qty: number) => void;
}

export function ProductDetailModal({
  target,
  onClose,
  onOpenSizeGuide,
  onAddToCart,
  onDirectCheckout,
}: ProductDetailModalProps) {
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [pkgSelections, setPkgSelections] = useState<Record<string, {color: string; size: string}>>({});

  const productById = useMemo(() => new Map(PRODUCTS.map((p) => [p.id, p])), []);

  useEffect(() => {
    if (!target) return;
    setQuantity(1);
    if (target.kind === 'product') {
      setSelectedColor(target.product.colors[0]?.name ?? '');
      setSelectedSize(target.product.sizes.length === 1 ? target.product.sizes[0] : '');
      setPkgSelections({});
    } else {
      const init: Record<string, {color: string; size: string}> = {};
      for (const id of target.pkg.itemIds) {
        const p = productById.get(id);
        if (p) {
          init[id] = {
            color: p.colors[0]?.name ?? '',
            size: p.sizes.length === 1 ? p.sizes[0] : '',
          };
        }
      }
      setPkgSelections(init);
      setSelectedColor('');
      setSelectedSize('');
    }
  }, [target, productById]);

  if (!target) return null;

  if (target.kind === 'product') {
    const product = target.product;
    const activeVariant =
      product.colors.find((c) => c.name === selectedColor) ?? product.colors[0];
    const canSubmit = Boolean(selectedColor && selectedSize);

    const buildPayload = (): Omit<CartItem, 'id' | 'quantity'> => ({
      kind: 'product',
      refId: product.id,
      name: product.name,
      image: activeVariant.image,
      basePrice3Days: product.price3Days,
      color: selectedColor,
      size: selectedSize,
    });

    return (
      <ModalDialog
        open
        onClose={onClose}
        title={product.name}
        subtitle={`${product.id} · ${product.categoryLabel}`}
        maxWidthClass="max-w-3xl"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-5 rounded-2xl overflow-hidden bg-cream-soft border border-border-soft aspect-[4/5]">
            <img
              src={activeVariant.image}
              alt={`${product.name} warna ${activeVariant.name}`}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="md:col-span-7 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <p className="text-sm text-ink-muted leading-relaxed">{product.description}</p>

              {/* 3-day & 7-day price preview */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-cream p-3 border border-border-soft">
                  <p className="text-[11px] text-ink-muted font-medium">Sewa 3 Hari</p>
                  <p className="text-base font-semibold text-navy">
                    {formatRupiah(calculateRentalPrice(product.price3Days, 3))}
                  </p>
                </div>
                <div className="rounded-xl bg-blue/45 p-3 border border-border-soft">
                  <p className="text-[11px] text-ink-muted font-medium">Sewa 7 Hari (2×)</p>
                  <p className="text-base font-semibold text-navy">
                    {formatRupiah(calculateRentalPrice(product.price3Days, 7))}
                  </p>
                </div>
              </div>

              {/* Color Selector */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-navy">
                  Pilih Warna: <span className="font-normal text-ink-muted">{selectedColor}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c) => {
                    const active = c.name === selectedColor;
                    return (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-navy text-cream border-navy'
                            : 'bg-surface text-navy border-border-soft hover:bg-cream-soft'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-navy/25"
                          style={{backgroundColor: c.hex}}
                        />
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Size Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-navy">
                    Pilih Ukuran (Size) <span className="text-red-600">*</span>
                  </p>
                  <button
                    type="button"
                    onClick={onOpenSizeGuide}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-navy underline underline-offset-2 cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    Panduan Ukuran
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const active = size === selectedSize;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        aria-pressed={active}
                        className={`min-w-12 px-4 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-navy text-cream border-navy'
                            : 'bg-surface text-navy border-border-soft hover:bg-cream-soft'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
                {!selectedSize && (
                  <p className="text-xs text-amber-800 bg-cream-soft border border-border-soft rounded-lg px-3 py-1.5 inline-flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    Pilih ukuran terlebih dahulu untuk melanjutkan.
                  </p>
                )}
              </div>

              {/* Quantity */}
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-navy">Jumlah:</span>
                <div className="inline-flex items-center rounded-full border border-border-soft bg-cream-soft">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Kurangi jumlah"
                    className="p-2 text-navy hover:bg-cream rounded-l-full cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-4 text-sm font-semibold text-navy">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(5, q + 1))}
                    aria-label="Tambah jumlah"
                    className="p-2 text-navy hover:bg-cream rounded-r-full cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-border-soft">
              <button
                type="button"
                disabled={!canSubmit}
                onClick={() => {
                  onAddToCart(buildPayload(), quantity);
                  onClose();
                }}
                className="rounded-xl border border-navy text-navy py-3 px-4 text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-cream transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                Tambah ke Keranjang
              </button>
              <button
                type="button"
                disabled={!canSubmit}
                onClick={() => {
                  onDirectCheckout(buildPayload(), quantity);
                  onClose();
                }}
                className="rounded-xl bg-navy text-cream py-3 px-4 text-sm font-semibold hover:bg-navy-dark transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                Sewa &amp; Bayar Sekarang
              </button>
            </div>
          </div>
        </div>
      </ModalDialog>
    );
  }

  // Package Detail with Per-Item Color & Size Selection
  const pkg = target.pkg;
  const bundleItems = pkg.itemIds
    .map((id) => productById.get(id))
    .filter((p): p is Product => Boolean(p));
  const complete = isPackageSelectionComplete(pkg, PRODUCTS, pkgSelections);
  const sumSingle = bundleItems.reduce((acc, item) => acc + item.price3Days, 0);

  const buildPackagePayload = (): Omit<CartItem, 'id' | 'quantity'> => {
    const selections: PackageItemSelection[] = bundleItems.map((item) => {
      const sel = pkgSelections[item.id];
      const variant = item.colors.find((c) => c.name === sel.color) ?? item.colors[0];
      return {
        productId: item.id,
        productName: item.name,
        categoryLabel: item.categoryLabel,
        image: variant.image,
        color: sel.color,
        size: sel.size,
      };
    });
    return {
      kind: 'package',
      refId: pkg.id,
      name: pkg.name,
      image: pkg.coverImage,
      basePrice3Days: pkg.price3Days,
      packageSelections: selections,
    };
  };

  return (
    <ModalDialog
      open
      onClose={onClose}
      title={pkg.name}
      subtitle={`${pkg.id} · ${pkg.occasionTag} · Pemilihan size per item`}
      maxWidthClass="max-w-4xl"
    >
      <div className="space-y-6">
        <div className="rounded-2xl bg-cream-soft border border-border-soft p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sage/35 text-navy text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Hemat {formatRupiah(sumSingle - pkg.price3Days)} dibanding sewa satuan
            </div>
            <p className="text-xs sm:text-sm text-ink-muted">{pkg.description}</p>
          </div>
          <div className="flex sm:flex-col items-end gap-2 shrink-0">
            <span className="px-3.5 py-1 rounded-full bg-cream text-navy text-sm font-semibold border border-border-soft">
              {formatRupiah(pkg.price3Days)} / 3 hari
            </span>
            <span className="text-xs text-ink-muted">
              {formatRupiah(pkg.price3Days * 2)} / 7 hari
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl text-navy">
            Atur Warna &amp; Ukuran Tiap Item ({bundleItems.length} Item)
          </h3>
          <button
            type="button"
            onClick={onOpenSizeGuide}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy underline underline-offset-2 cursor-pointer"
          >
            <Ruler className="w-3.5 h-3.5" />
            Lihat Panduan Ukuran
          </button>
        </div>

        <div className="space-y-3">
          {bundleItems.map((item) => {
            const current = pkgSelections[item.id] ?? {
              color: item.colors[0]?.name ?? '',
              size: item.sizes.length === 1 ? item.sizes[0] : '',
            };
            const activeVariant =
              item.colors.find((c) => c.name === current.color) ?? item.colors[0];

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-border-soft bg-surface p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <div className="flex items-center gap-3.5 sm:w-56 shrink-0">
                  <img
                    src={activeVariant.image}
                    alt={item.name}
                    className="w-16 h-20 rounded-xl object-cover bg-cream-soft border border-border-soft shrink-0"
                  />
                  <div>
                    <p className="text-[11px] font-semibold text-ink-muted">
                      {item.id} · {item.categoryLabel}
                    </p>
                    <p className="font-display text-lg text-navy leading-tight">{item.name}</p>
                    {current.size ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sage-dark mt-1">
                        <Check className="w-3 h-3" /> Size {current.size}
                      </span>
                    ) : (
                      <span className="inline-block text-[11px] font-semibold text-amber-700 mt-1">
                        Pilih ukuran
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Per-item Color */}
                  <div>
                    <p className="text-[11px] font-semibold text-navy mb-1.5">Warna</p>
                    <div className="flex flex-wrap gap-1.5">
                      {item.colors.map((c) => {
                        const active = c.name === current.color;
                        return (
                          <button
                            key={c.name}
                            type="button"
                            onClick={() =>
                              setPkgSelections((prev) => ({
                                ...prev,
                                [item.id]: {...current, color: c.name},
                              }))
                            }
                            aria-pressed={active}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                              active
                                ? 'bg-navy text-cream border-navy'
                                : 'bg-cream-soft text-navy border-border-soft'
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-navy/25"
                              style={{backgroundColor: c.hex}}
                            />
                            {c.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Per-item Size */}
                  <div>
                    <p className="text-[11px] font-semibold text-navy mb-1.5">Ukuran</p>
                    <div className="flex flex-wrap gap-1.5">
                      {item.sizes.map((sz) => {
                        const active = sz === current.size;
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() =>
                              setPkgSelections((prev) => ({
                                ...prev,
                                [item.id]: {...current, size: sz},
                              }))
                            }
                            aria-pressed={active}
                            className={`min-w-9 px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                              active
                                ? 'bg-navy text-cream border-navy'
                                : 'bg-surface text-navy border-border-soft hover:bg-cream-soft'
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {!complete && (
          <p className="text-xs text-amber-800 bg-cream-soft border border-border-soft rounded-xl px-4 py-2.5 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            Lengkapi pemilihan ukuran untuk semua item di atas sebelum memasukkan paketan ke keranjang atau membayar.
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-border-soft">
          <button
            type="button"
            disabled={!complete}
            onClick={() => {
              onAddToCart(buildPackagePayload(), 1);
              onClose();
            }}
            className="rounded-xl border border-navy text-navy py-3 px-4 text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-cream transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            Tambah Paketan ke Keranjang
          </button>
          <button
            type="button"
            disabled={!complete}
            onClick={() => {
              onDirectCheckout(buildPackagePayload(), 1);
              onClose();
            }}
            className="rounded-xl bg-navy text-cream py-3 px-4 text-sm font-semibold hover:bg-navy-dark transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            Sewa &amp; Bayar Sekarang
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
