import Link from "next/link";

export function StoreFooter() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50 py-10 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-4">
        <div>
          <p className="text-base font-bold text-slate-900 dark:text-white">OMKAN v2</p>
          <p className="mt-2 text-xs">Modular Go + Next.js Commerce Platform.</p>
        </div>
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">Shop</p>
          <ul className="mt-2 space-y-1 text-xs">
            <li><Link href="/search?q=all" className="hover:underline">All Products</Link></li>
            <li><Link href="/cart" className="hover:underline">Shopping Cart</Link></li>
            <li><Link href="/checkout" className="hover:underline">Checkout</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">Portals</p>
          <ul className="mt-2 space-y-1 text-xs">
            <li><Link href="/account" className="hover:underline">Customer Account</Link></li>
            <li><Link href="/seller" className="hover:underline">Seller Panel</Link></li>
            <li><Link href="/rider" className="hover:underline">Rider Panel</Link></li>
            <li><Link href="/admin" className="hover:underline">Admin Panel</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">Account</p>
          <ul className="mt-2 space-y-1 text-xs">
            <li><Link href="/login" className="hover:underline">Sign In</Link></li>
            <li><Link href="/register" className="hover:underline">Create Account</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
