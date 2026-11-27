"use client";

import { useEffect } from "react";
import { X, Trash2, ExternalLink, Sparkles, ShoppingBag } from "lucide-react";
import { formatInr, shopifyImageWithWidth } from "@/lib/format";
import type { ShortlistEntryDTO } from "./types";

const OCCASION_OPTIONS = [
  "Haldi",
  "Mehandi",
  "Sangeet",
  "Wedding / Bridal",
  "Reception",
  "Cocktail",
  "Festive",
  "Wedding / Festive",
];

interface ShortlistDrawerProps {
  open: boolean;
  onClose: () => void;
  items: ShortlistEntryDTO[];
  totalInr: number;
  onUpdateItem: (
    id: number,
    patch: { selectedMode?: "rental" | "buy"; occasion?: string }
  ) => Promise<void>;
  onDeleteItem: (id: number) => Promise<void>;
}

export function ShortlistDrawer({
  open,
  onClose,
  items,
  totalInr,
  onUpdateItem,
  onDeleteItem,
}: ShortlistDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const rentalTotal = items
    .filter((i) => i.selectedMode === "rental")
    .reduce((acc, i) => acc + i.selectedPriceInr, 0);
  const buyTotal = items
    .filter((i) => i.selectedMode === "buy")
    .reduce((acc, i) => acc + i.selectedPriceInr, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-[#E6DDD0] bg-[#FAF7F2] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E6DDD0] bg-white px-5 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B08D57]">
              Saved Wardrobe Budget
            </p>
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
              Outfit Shortlist ({items.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortlist"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6DDD0] bg-[#FAF7F2] text-[#1C1917] transition hover:bg-[#1C1917] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Summary Banner */}
        <div className="border-b border-[#E6DDD0] bg-[#F5EFE6] px-5 py-3.5">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium text-[#57534E]">
              Estimated Total Budget
            </span>
            <span className="tabular-nums text-2xl font-bold text-[#6E1F2A]">
              {formatInr(totalInr)}
            </span>
          </div>
          {items.length > 0 && (
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#78716C]">
              <span>Rental Subtotal: {formatInr(rentalTotal)}</span>
              <span>Buy Subtotal: {formatInr(buyTotal)}</span>
            </div>
          )}
        </div>

        {/* List */}
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8CBB8] bg-white/70 p-8 text-center">
              <ShoppingBag className="h-9 w-9 text-[#B08D57]" />
              <h3 className="mt-3 font-serif text-xl font-semibold text-[#1C1917]">
                No outfits shortlisted yet
              </h3>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#78716C]">
                Click{" "}
                <span className="font-semibold text-[#1C1917]">
                  + Shortlist
                </span>{" "}
                on any KIKI lehenga, drape saree, or gown to compare Rental vs
                Buy prices across wedding or festive events.
              </p>
            </div>
          ) : (
            items.map((item) => {
              const thumb = shopifyImageWithWidth(item.product.imageUrl, 220);
              const canSwitchToRental = item.product.hasRental;
              const canSwitchToBuy = item.product.hasBuy;

              return (
                <div
                  key={item.id}
                  className="flex gap-3.5 rounded-xl border border-[#E6DDD0] bg-white p-3 shadow-xs"
                >
                  <div className="h-24 w-18 shrink-0 overflow-hidden rounded-lg bg-[#EFE7DA]">
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={item.product.title}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : null}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="truncate font-serif text-lg font-semibold text-[#1C1917]">
                          {item.product.title}
                        </h4>
                        <button
                          type="button"
                          onClick={() => onDeleteItem(item.id)}
                          aria-label={`Remove ${item.product.title}`}
                          className="rounded-md p-1 text-[#A8A29E] transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <select
                          value={item.occasion}
                          onChange={(e) =>
                            onUpdateItem(item.id, { occasion: e.target.value })
                          }
                          aria-label="Occasion"
                          className="rounded-md border border-[#E5DAC8] bg-[#FAF7F2] px-2 py-0.5 text-[11px] font-medium text-[#44403C] focus:border-[#B08D57] focus:outline-none"
                        >
                          {OCCASION_OPTIONS.map((occ) => (
                            <option key={occ} value={occ}>
                              {occ}
                            </option>
                          ))}
                        </select>

                        {canSwitchToRental && canSwitchToBuy ? (
                          <div className="inline-flex rounded-md border border-[#E5DAC8] bg-[#FAF7F2] p-0.5 text-[10px] font-semibold">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateItem(item.id, {
                                  selectedMode: "rental",
                                })
                              }
                              className={`rounded px-1.5 py-0.5 transition ${
                                item.selectedMode === "rental"
                                  ? "bg-[#1C1917] text-white"
                                  : "text-[#78716C] hover:text-[#1C1917]"
                              }`}
                            >
                              Rent
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateItem(item.id, { selectedMode: "buy" })
                              }
                              className={`rounded px-1.5 py-0.5 transition ${
                                item.selectedMode === "buy"
                                  ? "bg-[#6E1F2A] text-white"
                                  : "text-[#78716C] hover:text-[#1C1917]"
                              }`}
                            >
                              Buy
                            </button>
                          </div>
                        ) : (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                              item.selectedMode === "buy"
                                ? "bg-[#6E1F2A]/10 text-[#6E1F2A]"
                                : "bg-[#B08D57]/15 text-[#7A5B2B]"
                            }`}
                          >
                            {item.selectedMode}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <span className="tabular-nums text-base font-bold text-[#1C1917]">
                        {formatInr(item.selectedPriceInr)}
                      </span>
                      <a
                        href={item.product.productUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#846434] hover:text-[#6E1F2A]"
                      >
                        KIKI Page
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#E6DDD0] bg-white px-5 py-3.5 text-xs text-[#78716C]">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#B08D57]" />
              <span>
                Saved directly to PostgreSQL — persists across refreshes.
              </span>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
