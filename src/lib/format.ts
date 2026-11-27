export const PRICE_TIERS = [
  { id: "tier-1800-5000", label: "₹1,800 – ₹5,000", shortLabel: "₹1.8k–5k", min: 1800, max: 5000 },
  { id: "tier-5000-10000", label: "₹5,000 – ₹10,000", shortLabel: "₹5k–10k", min: 5000, max: 10000 },
  { id: "tier-10000-15000", label: "₹10,000 – ₹15,000", shortLabel: "₹10k–15k", min: 10000, max: 15000 },
  { id: "tier-15000-20000", label: "₹15,000 – ₹20,000", shortLabel: "₹15k–20k", min: 15000, max: 20000 },
  { id: "tier-20000-25000", label: "₹20,000 – ₹25,000", shortLabel: "₹20k–25k", min: 20000, max: 25000 },
  { id: "tier-25000-plus", label: "Above ₹25,000", shortLabel: "₹25k+", min: 25000, max: null },
] as const;

export function formatInr(amount: number | null | undefined): string {
  if (amount == null || Number.isNaN(amount)) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPriceRange(min: number | null | undefined, max: number | null | undefined): string {
  if (min == null) return "—";
  if (max != null && max > min) {
    return `${formatInr(min)} – ${formatInr(max)}`;
  }
  return formatInr(min);
}

export function shopifyImageWithWidth(url: string | null | undefined, width = 600): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    parsed.searchParams.set("width", String(width));
    return parsed.toString();
  } catch {
    return url;
  }
}
