"use client";

import { useState } from "react";
import { Check, Copy, Ticket } from "lucide-react";
import type { CouponCard } from "@/modules/storefront/types";
import { formatPrice } from "@/modules/storefront/types";

function couponLabel(c: CouponCard): string {
  if (c.percent) return `${c.percent}% OFF`;
  if (c.amount_minor) return `${formatPrice(c.amount_minor)} OFF`;
  return "Discount";
}

function CouponChip({ coupon }: { coupon: CouponCard }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(coupon.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="flex w-full max-w-xs shrink-0 items-center gap-3 rounded-xl border border-dashed border-white/30 bg-white/10 p-4 backdrop-blur-sm">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-white">
        <Ticket size={20} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-white">{couponLabel(coupon)}</p>
        {coupon.min_spend_minor ? (
          <p className="text-[11px] text-white/70">Min spend {formatPrice(coupon.min_spend_minor)}</p>
        ) : (
          <p className="text-[11px] text-white/70">No minimum spend</p>
        )}
      </div>
      <button
        type="button"
        onClick={handleCopy}
        className="flex shrink-0 items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-white/90"
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
        {copied ? "Copied" : coupon.code}
      </button>
    </div>
  );
}

export function CouponsSection({
  coupons,
  bgColor,
  title,
  subtitle,
}: {
  coupons: CouponCard[];
  bgColor?: string;
  title?: string;
  subtitle?: string;
}) {
  if (coupons.length === 0) return null;

  return (
    <section
      className="rounded-2xl px-6 py-8"
      style={{ backgroundColor: bgColor || "#059669" }}
    >
      <div className="mb-5 text-center">
        <h2 className="text-xl font-bold text-white">{title || "Coupons & Vouchers"}</h2>
        <p className="text-sm text-white/80">{subtitle || "Collect active promo codes and save instantly at checkout."}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-4">
        {coupons.map((c) => (
          <CouponChip key={c.id} coupon={c} />
        ))}
      </div>
    </section>
  );
}
