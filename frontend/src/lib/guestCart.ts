export interface GuestCartItem {
  variant_id: string;
  product_id: string;
  product_name: string;
  slug: string;
  sku: string;
  price_minor: number;
  currency: string;
  quantity: number;
}

const STORAGE_KEY = "omkan_guest_cart_v1";

export function getGuestCart(): GuestCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GuestCartItem[]) : [];
  } catch {
    return [];
  }
}

export function saveGuestCart(items: GuestCartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

export function addToGuestCart(item: GuestCartItem): GuestCartItem[] {
  const items = getGuestCart();
  const idx = items.findIndex((x) => x.variant_id === item.variant_id);
  if (idx >= 0) {
    items[idx] = { ...items[idx], quantity: items[idx].quantity + item.quantity };
  } else {
    items.push(item);
  }
  saveGuestCart(items);
  return items;
}

export function updateGuestCartQty(variantId: string, quantity: number): GuestCartItem[] {
  const items = getGuestCart()
    .map((x) => (x.variant_id === variantId ? { ...x, quantity } : x))
    .filter((x) => x.quantity > 0);
  saveGuestCart(items);
  return items;
}

export function removeFromGuestCart(variantId: string): GuestCartItem[] {
  const items = getGuestCart().filter((x) => x.variant_id !== variantId);
  saveGuestCart(items);
  return items;
}

export function clearGuestCart(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
