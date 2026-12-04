import fs from 'fs';
import path from 'path';
import {describe, expect, it} from 'vitest';
import {CATEGORIES, PRODUCTS} from '../src/data/catalog';
import {PACKAGES} from '../src/data/packages';
import {
  COLOR_HEX_MAP,
  COURIER_OPTIONS,
  SHOE_SIZES,
  SIZE_GUIDE_BOTTOMS,
  SIZE_GUIDE_TOPS_DRESS,
  TERMS_AND_CONDITIONS,
  VA_BANKS,
} from '../src/data/reference';
import {SEED_ORDERS} from '../src/data/seedOrders';

const rootDir = path.resolve(__dirname, '..');

describe('ROTERA catalog & reference data integrity', () => {
  it('contains all 35 unique SKUs across Baju, Celana, Rok, Dress, Shoes, Sunglasses, Tas, and Aksesoris', () => {
    expect(PRODUCTS).toHaveLength(35);
    const ids = new Set(PRODUCTS.map((p) => p.id));
    expect(ids.size).toBe(35);
    expect(CATEGORIES.map((c) => c.id)).toEqual([
      'all',
      'baju',
      'celana',
      'rok',
      'dress',
      'tas',
      'sunglasses',
      'shoes',
      'aksesoris',
      'paketan',
    ]);
  });

  it('maps every product color variant to a known swatch hex and existing local image file', () => {
    for (const product of PRODUCTS) {
      expect(product.colors.length).toBeGreaterThan(0);
      expect(product.sizes.length).toBeGreaterThan(0);
      for (const variant of product.colors) {
        expect(COLOR_HEX_MAP[variant.name]).toBeDefined();
        const relPath = variant.image.replace(/^\//, '');
        const absPath = path.join(rootDir, relPath);
        expect(fs.existsSync(absPath), `Missing image ${absPath}`).toBe(true);
      }
    }
  });

  it('defines 4 curated Paketan referencing valid SKUs and offering bundle savings', () => {
    expect(PACKAGES).toHaveLength(4);
    const productById = new Map(PRODUCTS.map((p) => [p.id, p]));
    for (const pkg of PACKAGES) {
      let sumIndividual = 0;
      for (const itemId of pkg.itemIds) {
        const product = productById.get(itemId);
        expect(product, `Invalid SKU ${itemId} in ${pkg.id}`).toBeDefined();
        sumIndividual += product!.price3Days;
      }
      expect(pkg.price3Days).toBeLessThan(sumIndividual);
      const relPath = pkg.coverImage.replace(/^\//, '');
      expect(fs.existsSync(path.join(rootDir, relPath))).toBe(true);
    }
  });

  it('includes hero-rack editorial image, exact Size Guide tables, 10 T&C points, 4 couriers, and strictly 4 VA banks', () => {
    expect(fs.existsSync(path.join(rootDir, 'src/assets/images/hero-rack.jpg'))).toBe(true);
    expect(SIZE_GUIDE_TOPS_DRESS.map((r) => r.size)).toEqual(['S', 'M', 'L', 'XL']);
    expect(SIZE_GUIDE_TOPS_DRESS[0]).toEqual({size: 'S', chest: '80–84 cm', waist: '64–68 cm'});
    expect(SIZE_GUIDE_BOTTOMS.map((r) => r.size)).toEqual(['S', 'M', 'L', 'XL']);
    expect(SIZE_GUIDE_BOTTOMS[3]).toEqual({size: 'XL', waist: '79–84 cm', hip: '103–108 cm'});
    expect(SHOE_SIZES).toEqual(['36', '37', '38', '39', '40']);
    expect(TERMS_AND_CONDITIONS).toHaveLength(10);
    expect(COURIER_OPTIONS.map((c) => c.id)).toEqual(['gosend', 'sicepat', 'jnt', 'jne']);
    expect(VA_BANKS.map((b) => b.code)).toEqual(['BRI', 'BNI', 'BCA', 'Mandiri']);
    expect(SEED_ORDERS.length).toBeGreaterThanOrEqual(2);
  });
});
