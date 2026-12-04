import type {CartItem, PackageBundle, Product} from '../types/rotera';

export function isPackageSelectionComplete(
  pkg: PackageBundle,
  products: Product[],
  selections: Record<string, {color: string; size: string}>,
): boolean {
  const byId = new Map(products.map((p) => [p.id, p]));
  for (const itemId of pkg.itemIds) {
    const product = byId.get(itemId);
    if (!product) return false;
    const chosen = selections[itemId];
    if (!chosen || !chosen.color.trim() || !chosen.size.trim()) {
      return false;
    }
    const validColor = product.colors.some((c) => c.name === chosen.color);
    const validSize = product.sizes.includes(chosen.size);
    if (!validColor || !validSize) {
      return false;
    }
  }
  return true;
}

export function buildCartItemKey(item: Omit<CartItem, 'id' | 'quantity'>): string {
  if (item.kind === 'product') {
    return `${item.refId}__${item.color ?? ''}__${item.size ?? ''}`;
  }
  const parts = (item.packageSelections ?? [])
    .slice()
    .sort((a, b) => a.productId.localeCompare(b.productId))
    .map((s) => `${s.productId}:${s.color}:${s.size}`)
    .join('|');
  return `${item.refId}__${parts}`;
}

export function upsertCartItem(
  cart: CartItem[],
  item: Omit<CartItem, 'id' | 'quantity'>,
  quantityToAdd = 1,
): CartItem[] {
  const id = buildCartItemKey(item);
  const qty = Math.max(1, Math.floor(quantityToAdd));
  const existingIndex = cart.findIndex((entry) => entry.id === id);
  if (existingIndex === -1) {
    return [...cart, {...item, id, quantity: qty}];
  }
  return cart.map((entry, idx) =>
    idx === existingIndex ? {...entry, quantity: entry.quantity + qty} : entry,
  );
}
