"use client";

import { useEffect, useState } from "react";
import {
  X,
  ExternalLink,
  BookmarkPlus,
  Check,
  Sparkles,
  Tag,
  Palette,
  Layers,
} from "lucide-react";
import {
  formatInr,
  formatPriceRange,
  shopifyImageWithWidth,
} from "@/lib/format";
import type { ProductDTO, ProductVariantDTO } from "./types";

const OCCASION_OPTIONS = [
  "Haldi",
  "Mehandi",
  "Sangeet",
  "Wedding / Bridal",
  "Reception",
  "Cocktail",
  "Festive",
];

interface ProductDetailModalProps {
  product: ProductDTO | null;
  onClose: () => void;
  onAddToShortlist: (payload: {
    productId: number;
    variantId?: number | null;
    selectedMode: "rental" | "buy";
    selectedPriceInr: number;
    occasion: string;
    notes?: string;
  }) => Promise<void>;
  shortlistedProductIds: Set<number>;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToShortlist,
  shortlistedProductIds,
}: ProductDetailModalProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [occasion, setOccasion] = useState("Sangeet");
  const [addingId, setAddingId] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const images =
    product.imagesJson && product.imagesJson.length > 0
      ? product.imagesJson
      : product.imageUrl
      ? [product.imageUrl]
      : [];

  const mainImg = shopifyImageWithWidth(images[activeImageIdx] || images[0], 900);
  const isShortlisted = shortlistedProductIds.has(product.id);

  async function handleQuickAdd(
    mode: "rental" | "buy",
    price: number,
    variant?: ProductVariantDTO
  ) {
    if (!product) return;
    const key = variant ? `v-${variant.id}` : mode;
    setAddingId(key);
    try {
      await onAddToShortlist({
        productId: product.id,
        variantId: variant?.id ?? null,
        selectedMode: mode,
        selectedPriceInr: price,
        occasion,
      });
      setJustAdded(true);
    } finally {
      setAddingId(null);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E6DDD0] bg-[#FAF7F2] shadow-2xl md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close outfit details"
          className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#E6DDD0] bg-white/95 text-[#1C1917] shadow-sm transition hover:bg-[#1C1917] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Image Gallery */}
        <div className="flex w-full flex-col bg-[#F3EDE3] md:w-[44%]">
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#ECE4D8]">
            {mainImg ? (
              <img
                src={mainImg}
                alt={product.title}
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm text-[#78716C]">
                No Image Available
              </div>
            )}
            <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
              {product.inCollectionsAll && (
                <span className="rounded-full bg-[#1C1917]/85 px-2.5 py-1 text-[11px] font-medium tracking-wide text-[#FAF7F2] backdrop-blur-sm">
                  /collections/all #{product.featuredPosition}
                </span>
              )}
              <span className="rounded-full bg-[#6E1F2A]/90 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                Unveiled from Storefront
              </span>
            </div>
          </div>

          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto p-3">
              {images.map((src, idx) => {
                const thumb = shopifyImageWithWidth(src, 180);
                return (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`relative h-16 w-12 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      idx === activeImageIdx
                        ? "border-[#6E1F2A] ring-2 ring-[#6E1F2A]/20"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    {thumb && (
                      <img
                        src={thumb}
                        alt={`${product.title} view ${idx + 1}`}
                        className="h-full w-full object-cover object-top"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Price & Details */}
        <div className="flex flex-1 flex-col overflow-y-auto p-5 sm:p-7">
          <div className="pr-8">
            <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.12em] text-[#8C7A65]">
              <span>KIKI by Ishika Agrawal</span>
              {product.productType && (
                <>
                  <span>·</span>
                  <span>{product.productType}</span>
                </>
              )}
            </div>
            <h2 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#1C1917]">
              {product.title}
            </h2>
          </div>

          {/* Highlighted Unveiled Prices */}
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[#E5DAC8] bg-white p-3.5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#78716C]">
                  Rental Price
                </span>
                <span className="rounded-full bg-[#B08D57]/15 px-2 py-0.5 text-[10px] font-semibold text-[#846434]">
                  {product.hasRental ? "Available" : "N/A"}
                </span>
              </div>
              <p className="mt-1.5 tabular-nums text-2xl font-bold text-[#1C1917]">
                {product.hasRental
                  ? formatPriceRange(
                      product.rentalPriceInr,
                      product.rentalMaxPriceInr
                    )
                  : "Not for Rent"}
              </p>
              <p className="mt-0.5 text-[11px] text-[#78716C]">
                {product.hasRental
                  ? "Hidden behind 'Price On Request' on storefront"
                  : "Purchase-only designer garment"}
              </p>
            </div>

            <div className="rounded-xl border border-[#E5DAC8] bg-white p-3.5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#78716C]">
                  Purchase (Buy) Price
                </span>
                <span className="rounded-full bg-[#6E1F2A]/10 px-2 py-0.5 text-[10px] font-semibold text-[#6E1F2A]">
                  {product.hasBuy ? "Available" : "Rent Only"}
                </span>
              </div>
              <p className="mt-1.5 tabular-nums text-2xl font-bold text-[#1C1917]">
                {product.hasBuy
                  ? formatPriceRange(product.buyPriceInr, product.buyMaxPriceInr)
                  : "Rental Only"}
              </p>
              <p className="mt-0.5 text-[11px] text-[#78716C]">
                {product.hasBuy
                  ? product.buyMaxPriceInr &&
                    product.buyMaxPriceInr > (product.buyPriceInr ?? 0)
                    ? "Varies by size tier (XS–XXXL)"
                    : "Made-to-measure purchase option"
                  : "No purchase variant listed in catalog"}
              </p>
            </div>
          </div>

          {/* Colors & Categories */}
          <div className="mt-4 space-y-2.5">
            {product.colors.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <Palette className="h-3.5 w-3.5 text-[#8C7A65]" />
                <span className="font-medium text-[#57534E]">Color:</span>
                {product.colors.map((c) => (
                  <span
                    key={c}
                    className="rounded-md border border-[#E5DAC8] bg-white px-2 py-0.5 text-[#1C1917]"
                  >
                    {c}
                  </span>
                ))}
              </div>
            )}

            {product.categories.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <Tag className="h-3.5 w-3.5 text-[#8C7A65]" />
                <span className="font-medium text-[#57534E]">Collections:</span>
                {product.categories.map((cat) => (
                  <span
                    key={cat}
                    className="rounded-full bg-[#EFE7DA] px-2.5 py-0.5 text-[11px] font-medium text-[#4A4036]"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          {product.bodyText && (
            <p className="mt-4 text-sm leading-relaxed text-[#44403C]">
              {product.bodyText}
            </p>
          )}

          {/* Variants Breakdown */}
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#57534E]">
                <Layers className="h-3.5 w-3.5 text-[#B08D57]" />
                All Listed Variants & Exact INR Prices ({product.variants.length})
              </h3>
            </div>
            <div className="overflow-hidden rounded-xl border border-[#E5DAC8] bg-white">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#EFE7DA] bg-[#F7F2EA] text-[11px] uppercase tracking-wider text-[#78716C]">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Mode</th>
                    <th className="px-3 py-2 font-semibold">Size / Color</th>
                    <th className="px-3 py-2 text-right font-semibold">
                      Price (INR)
                    </th>
                    <th className="px-3 py-2 text-right font-semibold">
                      Shortlist
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2ECE1]">
                  {product.variants.map((v) => {
                    const modeLabel =
                      v.mode === "buy" ? "Buy" : "Rental";
                    const variantMode: "rental" | "buy" =
                      v.mode === "buy" ? "buy" : "rental";
                    return (
                      <tr key={v.id} className="hover:bg-[#FAF7F2]">
                        <td className="px-3 py-2.5">
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                              variantMode === "buy"
                                ? "bg-[#6E1F2A]/10 text-[#6E1F2A]"
                                : "bg-[#B08D57]/15 text-[#7A5B2B]"
                            }`}
                          >
                            {modeLabel}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-[#44403C]">
                          <div className="font-medium text-[#1C1917]">
                            {v.sizeLabel || v.title}
                          </div>
                          {v.color && (
                            <div className="text-[11px] text-[#78716C]">
                              {v.color}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right tabular-nums font-semibold text-[#1C1917]">
                          {formatInr(v.priceInr)}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <button
                            type="button"
                            disabled={addingId === `v-${v.id}`}
                            onClick={() =>
                              handleQuickAdd(variantMode, v.priceInr, v)
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-[#DECFAF] bg-[#FAF7F2] px-2 py-1 text-[11px] font-medium text-[#1C1917] transition hover:border-[#6E1F2A] hover:bg-[#6E1F2A] hover:text-white disabled:opacity-50"
                          >
                            <BookmarkPlus className="h-3 w-3" />
                            Add
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Shortlist + External Link Footer */}
          <div className="mt-6 border-t border-[#E6DDD0] pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="modal-occasion"
                className="text-xs font-medium text-[#57534E]"
              >
                Plan for occasion:
              </label>
              <select
                id="modal-occasion"
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="rounded-lg border border-[#DFD4C4] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1C1917] focus:border-[#B08D57] focus:outline-none"
              >
                {OCCASION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {(justAdded || isShortlisted) && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                  <Check className="h-3.5 w-3.5" />
                  Saved in Budget Shortlist
                </span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-2.5">
              {product.hasRental && product.rentalPriceInr != null && (
                <button
                  type="button"
                  disabled={addingId === "rental"}
                  onClick={() =>
                    handleQuickAdd("rental", product.rentalPriceInr!)
                  }
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1C1917] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#332E2A] disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#D8B986]" />
                  Shortlist Rental ({formatInr(product.rentalPriceInr)})
                </button>
              )}

              {product.hasBuy && product.buyPriceInr != null && (
                <button
                  type="button"
                  disabled={addingId === "buy"}
                  onClick={() => handleQuickAdd("buy", product.buyPriceInr!)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#6E1F2A] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#571720] disabled:opacity-50"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Shortlist Buy ({formatInr(product.buyPriceInr)})
                </button>
              )}

              <a
                href={product.productUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D8CBB8] bg-white px-4 py-2.5 text-xs font-semibold text-[#1C1917] transition hover:border-[#1C1917]"
              >
                View on KIKI
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
