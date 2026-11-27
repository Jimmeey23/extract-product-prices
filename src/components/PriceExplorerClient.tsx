"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  RefreshCw,
  Download,
  LayoutGrid,
  Table2,
  Bookmark,
  BookmarkPlus,
  Check,
  ExternalLink,
  SlidersHorizontal,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Info,
  X,
} from "lucide-react";
import {
  PRICE_TIERS,
  formatInr,
  formatPriceRange,
  shopifyImageWithWidth,
} from "@/lib/format";
import type {
  CatalogStatsDTO,
  ProductDTO,
  ShortlistEntryDTO,
} from "./types";
import { ProductDetailModal } from "./ProductDetailModal";
import { ShortlistDrawer } from "./ShortlistDrawer";

interface PriceExplorerClientProps {
  initialItems: ProductDTO[];
  initialTotal: number;
  initialPage: number;
  initialTotalPages: number;
  initialStats: CatalogStatsDTO;
  initialShortlist: ShortlistEntryDTO[];
  initialShortlistTotal: number;
}

export function PriceExplorerClient({
  initialItems,
  initialTotal,
  initialPage,
  initialTotalPages,
  initialStats,
  initialShortlist,
  initialShortlistTotal,
}: PriceExplorerClientProps) {
  const [items, setItems] = useState<ProductDTO[]>(initialItems);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [stats, setStats] = useState<CatalogStatsDTO>(initialStats);

  // Filters
  const [scope, setScope] = useState<"collections_all" | "all_store">(
    "collections_all"
  );
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [mode, setMode] = useState<"all" | "rental" | "buy" | "both">("all");
  const [tier, setTier] = useState<string>("");
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [sort, setSort] = useState<string>("featured");
  const [limit, setLimit] = useState<number>(24);
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  // UI State
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<ProductDTO | null>(
    null
  );
  const [shortlistOpen, setShortlistOpen] = useState(false);

  // Shortlist State
  const [shortlistItems, setShortlistItems] =
    useState<ShortlistEntryDTO[]>(initialShortlist);
  const [shortlistTotal, setShortlistTotal] = useState(initialShortlistTotal);

  const abortRef = useRef<AbortController | null>(null);
  const isFirstRender = useRef(true);

  const shortlistedProductIds = useMemo(
    () => new Set(shortlistItems.map((i) => i.productId)),
    [shortlistItems]
  );

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(searchInput);
      setPage(1);
    }, 280);
    return () => clearTimeout(t);
  }, [searchInput]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  const buildQueryString = useCallback(
    (overrides?: { page?: number }) => {
      const sp = new URLSearchParams();
      sp.set("scope", scope);
      if (debouncedQuery.trim()) sp.set("q", debouncedQuery.trim());
      if (category && category !== "all") sp.set("category", category);
      if (mode !== "all") sp.set("mode", mode);
      if (tier) sp.set("tier", tier);
      if (minPrice.trim()) sp.set("minPrice", minPrice.trim());
      if (maxPrice.trim()) sp.set("maxPrice", maxPrice.trim());
      if (sort) sp.set("sort", sort);
      sp.set("page", String(overrides?.page ?? page));
      sp.set("limit", String(limit));
      return sp.toString();
    },
    [
      scope,
      debouncedQuery,
      category,
      mode,
      tier,
      minPrice,
      maxPrice,
      sort,
      page,
      limit,
    ]
  );

  const fetchCatalog = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    try {
      const qs = buildQueryString();
      const res = await fetch(`/api/products?${qs}`, {
        signal: controller.signal,
      });
      if (!res.ok) throw new Error("Failed to fetch catalog");
      const data = await res.json();
      setItems(data.items);
      setTotal(data.total);
      setTotalPages(data.totalPages);
      setStats(data.stats);
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setToast({
          type: "error",
          text: "Could not refresh catalog results. Please try again.",
        });
      }
    } finally {
      setLoading(false);
    }
  }, [buildQueryString]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    fetchCatalog();
  }, [fetchCatalog]);

  async function handleLiveSync() {
    setSyncing(true);
    try {
      const res = await fetch("/api/sync", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sync failed");
      await fetchCatalog();
      setToast({
        type: "success",
        text: `Synced ${data.totalProducts} outfits (${data.storefrontProducts} on /collections/all) in ${(
          data.durationMs / 1000
        ).toFixed(1)}s.`,
      });
    } catch (err) {
      setToast({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Live sync failed from kikibyishikaagrawal.com",
      });
    } finally {
      setSyncing(false);
    }
  }

  async function handleAddToShortlist(payload: {
    productId: number;
    variantId?: number | null;
    selectedMode: "rental" | "buy";
    selectedPriceInr: number;
    occasion: string;
    notes?: string;
  }) {
    const res = await fetch("/api/shortlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setToast({
        type: "error",
        text: data.error || "Failed to shortlist outfit",
      });
      return;
    }
    setShortlistItems(data.items);
    setShortlistTotal(data.totalInr);
    setToast({
      type: "success",
      text: "Saved outfit to your Budget Shortlist.",
    });
  }

  async function handleQuickCardShortlist(
    e: React.MouseEvent,
    product: ProductDTO
  ) {
    e.stopPropagation();
    const defaultMode: "rental" | "buy" =
      mode === "buy" && product.hasBuy
        ? "buy"
        : product.hasRental
        ? "rental"
        : "buy";
    const price =
      defaultMode === "rental"
        ? product.rentalPriceInr ?? product.minPriceInr
        : product.buyPriceInr ?? product.minPriceInr;

    await handleAddToShortlist({
      productId: product.id,
      selectedMode: defaultMode,
      selectedPriceInr: price,
      occasion: "Wedding / Festive",
    });
  }

  async function handleUpdateShortlistItem(
    id: number,
    patch: { selectedMode?: "rental" | "buy"; occasion?: string }
  ) {
    const res = await fetch(`/api/shortlist/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (res.ok) {
      setShortlistItems(data.items);
      setShortlistTotal(data.totalInr);
    }
  }

  async function handleDeleteShortlistItem(id: number) {
    const res = await fetch(`/api/shortlist/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) {
      setShortlistItems(data.items);
      setShortlistTotal(data.totalInr);
    }
  }

  function clearAllFilters() {
    setSearchInput("");
    setDebouncedQuery("");
    setCategory("all");
    setMode("all");
    setTier("");
    setMinPrice("");
    setMaxPrice("");
    setSort("featured");
    setPage(1);
  }

  const hasActiveFilters =
    Boolean(debouncedQuery) ||
    category !== "all" ||
    mode !== "all" ||
    Boolean(tier) ||
    Boolean(minPrice) ||
    Boolean(maxPrice) ||
    sort !== "featured";

  const exportUrl = `/api/products/export?${buildQueryString({ page: 1 })}`;

  const maxTierCount = useMemo(
    () => Math.max(1, ...stats.tierCounts.map((t) => t.count)),
    [stats.tierCounts]
  );

  const groupedCategories = useMemo(() => {
    const cat = stats.categoryCounts.filter((c) => c.group === "category");
    const occ = stats.categoryCounts.filter((c) => c.group === "occasion");
    const hi = stats.categoryCounts.filter((c) => c.group === "highlight");
    return { cat, occ, hi };
  }, [stats.categoryCounts]);

  const formattedLastSync = useMemo(() => {
    if (!stats.lastSyncedAt) return "Synced just now";
    try {
      return new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(stats.lastSyncedAt));
    } catch {
      return "Synced";
    }
  }, [stats.lastSyncedAt]);

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      {/* Top Announcement Ribbon */}
      <div className="border-b border-[#342C26] bg-[#1C1917] px-4 py-2 text-center text-[11px] tracking-[0.12em] text-[#E6D9C5]">
        <span>
          LIVE PRICE EXTRACTION FOR{" "}
          <a
            href="https://kikibyishikaagrawal.com/collections/all"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#E8C58E] underline decoration-[#E8C58E]/40 underline-offset-4 hover:text-white"
          >
            KIKIBYISHIKAAGRAWAL.COM/COLLECTIONS/ALL
          </a>{" "}
          · UNVEILING PRICES MASKED AS &ldquo;PRICE ON REQUEST&rdquo;
        </span>
      </div>

      {/* Main Header */}
      <header className="border-b border-[#E6DDD0] bg-white/90 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#B08D57]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>KIKI Price Ledger · INR Catalog Explorer</span>
              </div>
              <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#1C1917] sm:text-4xl">
                KIKI by Ishika Agrawal — Unveiled Product Prices
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-[#57534E]">
                The public storefront replaces outfit prices with{" "}
                <span className="font-medium text-[#6E1F2A]">
                  &ldquo;📲 Price On Request&rdquo;
                </span>{" "}
                WhatsApp links. Here are the live Rental &amp; Buy INR prices
                synced directly from the store&apos;s catalog into PostgreSQL.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShortlistOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#DFD4C4] bg-[#FAF7F2] px-3.5 py-2.5 text-xs font-semibold text-[#1C1917] shadow-2xs transition hover:border-[#6E1F2A] hover:bg-white"
              >
                <Bookmark className="h-4 w-4 text-[#6E1F2A]" />
                <span>Shortlist ({shortlistItems.length})</span>
                {shortlistTotal > 0 && (
                  <span className="rounded-md bg-[#6E1F2A] px-1.5 py-0.5 tabular-nums text-[11px] text-white">
                    {formatInr(shortlistTotal)}
                  </span>
                )}
              </button>

              <a
                href={exportUrl}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD4C4] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#1C1917] shadow-2xs transition hover:border-[#B08D57] hover:bg-[#FAF7F2]"
              >
                <Download className="h-4 w-4 text-[#846434]" />
                <span>Export CSV</span>
              </a>

              <button
                type="button"
                onClick={handleLiveSync}
                disabled={syncing}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1C1917] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#322C27] disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 text-[#D8B986] ${
                    syncing ? "animate-spin" : ""
                  }`}
                />
                <span>{syncing ? "Syncing Store..." : "Refresh Live Prices"}</span>
              </button>
            </div>
          </div>

          {/* Scope Toggle + KPI Summary Cards */}
          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
            {/* Card 1: Catalog Scope */}
            <div className="rounded-2xl border border-[#E6DDD0] bg-[#FAF7F2] p-4">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.1em] text-[#78716C]">
                <span>Catalog Scope</span>
                <span className="text-[10px] font-normal normal-case text-[#8C7A65]">
                  {formattedLastSync}
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-1.5 rounded-xl border border-[#E5DAC8] bg-white p-1">
                <button
                  type="button"
                  onClick={() => {
                    setScope("collections_all");
                    setPage(1);
                  }}
                  className={`rounded-lg px-2 py-1.5 text-left transition ${
                    scope === "collections_all"
                      ? "bg-[#1C1917] text-white"
                      : "text-[#57534E] hover:bg-[#FAF7F2]"
                  }`}
                >
                  <div className="text-[10px] uppercase tracking-wider opacity-80">
                    /collections/all
                  </div>
                  <div className="tabular-nums text-sm font-bold">
                    {stats.storefrontCount} outfits
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setScope("all_store");
                    setPage(1);
                  }}
                  className={`rounded-lg px-2 py-1.5 text-left transition ${
                    scope === "all_store"
                      ? "bg-[#6E1F2A] text-white"
                      : "text-[#57534E] hover:bg-[#FAF7F2]"
                  }`}
                >
                  <div className="text-[10px] uppercase tracking-wider opacity-80">
                    Full JSON Store
                  </div>
                  <div className="tabular-nums text-sm font-bold">
                    {stats.fullStoreCount} outfits
                  </div>
                </button>
              </div>
            </div>

            {/* Card 2: Rental Price Range */}
            <div className="rounded-2xl border border-[#E6DDD0] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#78716C]">
                  Rental Price Range
                </span>
                <span className="rounded-full bg-[#B08D57]/15 px-2 py-0.5 text-[10px] font-semibold text-[#7A5B2B]">
                  {stats.rentalCount} rentable
                </span>
              </div>
              <div className="mt-2 tabular-nums text-2xl font-bold text-[#1C1917]">
                {formatInr(stats.rentalMin)} – {formatInr(stats.rentalMax)}
              </div>
              <p className="mt-1 text-xs text-[#78716C]">
                Median rental:{" "}
                <span className="font-semibold tabular-nums text-[#1C1917]">
                  {formatInr(stats.rentalMedian)}
                </span>
              </p>
            </div>

            {/* Card 3: Purchase Price Range */}
            <div className="rounded-2xl border border-[#E6DDD0] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#78716C]">
                  Buy / Purchase Range
                </span>
                <span className="rounded-full bg-[#6E1F2A]/10 px-2 py-0.5 text-[10px] font-semibold text-[#6E1F2A]">
                  {stats.buyCount} buyable
                </span>
              </div>
              <div className="mt-2 tabular-nums text-2xl font-bold text-[#1C1917]">
                {formatInr(stats.buyMin)} – {formatInr(stats.buyMax)}
              </div>
              <p className="mt-1 text-xs text-[#78716C]">
                Both Rent &amp; Buy:{" "}
                <span className="font-semibold tabular-nums text-[#1C1917]">
                  {stats.bothCount} outfits
                </span>
              </p>
            </div>

            {/* Card 4: Clickable Price Tier Breakdown */}
            <div className="rounded-2xl border border-[#E6DDD0] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#78716C]">
                  Filter by Price Tier
                </span>
                {tier && (
                  <button
                    type="button"
                    onClick={() => {
                      setTier("");
                      setPage(1);
                    }}
                    className="text-[10px] font-semibold text-[#6E1F2A] hover:underline"
                  >
                    Clear tier
                  </button>
                )}
              </div>
              <div className="mt-2.5 grid grid-cols-6 items-end gap-1.5">
                {stats.tierCounts.map((t) => {
                  const pct = Math.max(
                    18,
                    Math.round((t.count / maxTierCount) * 100)
                  );
                  const active = tier === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      title={`${t.label}: ${t.count} outfits`}
                      onClick={() => {
                        setTier(active ? "" : t.id);
                        setMinPrice("");
                        setMaxPrice("");
                        setPage(1);
                      }}
                      className="group flex flex-col items-center gap-1"
                    >
                      <span
                        className={`tabular-nums text-[10px] font-semibold ${
                          active ? "text-[#6E1F2A]" : "text-[#78716C]"
                        }`}
                      >
                        {t.count}
                      </span>
                      <div className="flex h-9 w-full items-end overflow-hidden rounded-md bg-[#F3ECE1] p-0.5">
                        <div
                          style={{ height: `${pct}%` }}
                          className={`w-full rounded-sm transition ${
                            active
                              ? "bg-[#6E1F2A]"
                              : "bg-[#B08D57]/75 group-hover:bg-[#1C1917]"
                          }`}
                        />
                      </div>
                      <span
                        className={`text-[9px] leading-none tracking-tight ${
                          active
                            ? "font-bold text-[#6E1F2A]"
                            : "text-[#78716C]"
                        }`}
                      >
                        {t.shortLabel.replace("₹", "")}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Note explaining 228 vs 326 */}
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#E7DCCB] bg-[#F5EFE5] px-4 py-3 text-xs text-[#57534E]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B08D57]" />
          <p className="leading-relaxed">
            <strong className="font-semibold text-[#1C1917]">
              Why 228 vs 326 outfits?
            </strong>{" "}
            The webpage at{" "}
            <span className="font-mono text-[11px] text-[#1C1917]">
              /collections/all
            </span>{" "}
            displays <strong>{stats.storefrontCount}</strong> active garments
            across pages 1–10, while the store&apos;s underlying Shopify feed
            exposes <strong>{stats.fullStoreCount}</strong> published outfits
            (including 98 live unlisted/archived pages). Use the{" "}
            <strong>Catalog Scope</strong> toggle above to inspect either set.
          </p>
        </div>

        {/* Filter & Search Toolbar */}
        <section className="sticky top-2 z-30 rounded-2xl border border-[#E3D9CA] bg-white/95 p-4 shadow-sm backdrop-blur-md">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7A65]" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search outfit name (e.g. HEIRLOOM, Blush Maharani), color, or fabric..."
                className="w-full rounded-xl border border-[#DFD4C4] bg-[#FAF7F2] py-2.5 pl-10 pr-9 text-sm text-[#1C1917] placeholder:text-[#9A8F82] focus:border-[#B08D57] focus:bg-white focus:outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#78716C] hover:text-[#1C1917]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Mode Pills */}
            <div className="inline-flex rounded-xl border border-[#DFD4C4] bg-[#FAF7F2] p-1">
              {(
                [
                  { id: "all", label: "All Modes" },
                  { id: "rental", label: "Rental" },
                  { id: "buy", label: "Buy" },
                  { id: "both", label: "Rent + Buy" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMode(m.id);
                    setPage(1);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    mode === m.id
                      ? "bg-[#1C1917] text-white shadow-2xs"
                      : "text-[#57534E] hover:text-[#1C1917]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* View Toggle */}
            <div className="inline-flex items-center gap-1 rounded-xl border border-[#DFD4C4] bg-[#FAF7F2] p-1">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === "grid"
                    ? "bg-white text-[#1C1917] shadow-xs"
                    : "text-[#78716C] hover:text-[#1C1917]"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === "table"
                    ? "bg-white text-[#1C1917] shadow-xs"
                    : "text-[#78716C] hover:text-[#1C1917]"
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                <span>Price Table</span>
              </button>
            </div>
          </div>

          {/* Secondary Filter Row */}
          <div className="mt-3 flex flex-wrap items-center gap-2.5 border-t border-[#EFE7DA] pt-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#78716C]">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters:</span>
            </div>

            {/* Category Select */}
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by collection"
              className="rounded-lg border border-[#DFD4C4] bg-[#FAF7F2] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] focus:border-[#B08D57] focus:outline-none"
            >
              <option value="all">All Collections</option>
              {groupedCategories.cat.length > 0 && (
                <optgroup label="Garment Categories">
                  {groupedCategories.cat.map((c) => (
                    <option key={c.handle} value={c.handle}>
                      {c.label} ({c.count})
                    </option>
                  ))}
                </optgroup>
              )}
              {groupedCategories.occ.length > 0 && (
                <optgroup label="Occasions">
                  {groupedCategories.occ.map((c) => (
                    <option key={c.handle} value={c.handle}>
                      {c.label} ({c.count})
                    </option>
                  ))}
                </optgroup>
              )}
              {groupedCategories.hi.length > 0 && (
                <optgroup label="Highlights">
                  {groupedCategories.hi.map((c) => (
                    <option key={c.handle} value={c.handle}>
                      {c.label} ({c.count})
                    </option>
                  ))}
                </optgroup>
              )}
            </select>

            {/* Price Tier Select */}
            <select
              value={tier}
              onChange={(e) => {
                setTier(e.target.value);
                if (e.target.value) {
                  setMinPrice("");
                  setMaxPrice("");
                }
                setPage(1);
              }}
              aria-label="Filter by price tier"
              className="rounded-lg border border-[#DFD4C4] bg-[#FAF7F2] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] focus:border-[#B08D57] focus:outline-none"
            >
              <option value="">All Price Tiers</option>
              {PRICE_TIERS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>

            {/* Custom Min / Max INR */}
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={0}
                step={500}
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setTier("");
                  setPage(1);
                }}
                placeholder="Min ₹"
                aria-label="Minimum price in INR"
                className="w-24 rounded-lg border border-[#DFD4C4] bg-[#FAF7F2] px-2.5 py-1.5 tabular-nums text-xs text-[#1C1917] placeholder:text-[#9A8F82] focus:border-[#B08D57] focus:outline-none"
              />
              <span className="text-xs text-[#A8A29E]">–</span>
              <input
                type="number"
                min={0}
                step={500}
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setTier("");
                  setPage(1);
                }}
                placeholder="Max ₹"
                aria-label="Maximum price in INR"
                className="w-24 rounded-lg border border-[#DFD4C4] bg-[#FAF7F2] px-2.5 py-1.5 tabular-nums text-xs text-[#1C1917] placeholder:text-[#9A8F82] focus:border-[#B08D57] focus:outline-none"
              />
            </div>

            {/* Sort */}
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort outfits"
              className="rounded-lg border border-[#DFD4C4] bg-[#FAF7F2] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] focus:border-[#B08D57] focus:outline-none"
            >
              <option value="featured">Sort: Featured (/collections/all)</option>
              <option value="rental_asc">Rental Price: Low → High</option>
              <option value="rental_desc">Rental Price: High → Low</option>
              <option value="buy_asc">Buy Price: Low → High</option>
              <option value="buy_desc">Buy Price: High → Low</option>
              <option value="price_asc">Lowest Variant: Low → High</option>
              <option value="price_desc">Lowest Variant: High → Low</option>
              <option value="title_asc">Title: A → Z</option>
              <option value="newest">Newest Arrivals</option>
            </select>

            {/* Per page */}
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              aria-label="Items per page"
              className="rounded-lg border border-[#DFD4C4] bg-[#FAF7F2] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] focus:border-[#B08D57] focus:outline-none"
            >
              <option value={24}>24 / page</option>
              <option value={48}>48 / page</option>
              <option value={96}>96 / page</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="ml-auto inline-flex items-center gap-1 rounded-lg bg-[#6E1F2A]/10 px-2.5 py-1.5 text-xs font-semibold text-[#6E1F2A] transition hover:bg-[#6E1F2A] hover:text-white"
              >
                <X className="h-3 w-3" />
                Reset Filters
              </button>
            )}
          </div>
        </section>

        {/* Results Meta */}
        <div className="mt-5 mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
          <div>
            Showing{" "}
            <span className="font-semibold tabular-nums text-[#1C1917]">
              {items.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold tabular-nums text-[#1C1917]">
              {total}
            </span>{" "}
            outfits{" "}
            {loading && (
              <span className="ml-2 inline-flex items-center gap-1 text-[#B08D57]">
                <RefreshCw className="h-3 w-3 animate-spin" />
                Updating...
              </span>
            )}
          </div>
          <div className="tabular-nums">
            Page {page} of {totalPages}
          </div>
        </div>

        {/* Empty State */}
        {items.length === 0 && !loading ? (
          <div className="rounded-2xl border border-dashed border-[#D8CBB8] bg-white p-12 text-center">
            <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
              No outfits match your current filters
            </h3>
            <p className="mt-2 text-sm text-[#78716C]">
              Try widening your INR price range, clearing the collection filter,
              or switching to Full JSON Store ({stats.fullStoreCount} items).
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-4 rounded-xl bg-[#1C1917] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#322C27]"
            >
              Reset All Filters
            </button>
          </div>
        ) : viewMode === "grid" ? (
          /* Editorial Grid View */
          <div
            className={`grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${
              loading ? "opacity-65 transition-opacity" : ""
            }`}
          >
            {items.map((product) => {
              const primaryImg = shopifyImageWithWidth(product.imageUrl, 560);
              const secondaryImg = shopifyImageWithWidth(
                product.secondaryImageUrl,
                560
              );
              const isShortlisted = shortlistedProductIds.has(product.id);

              return (
                <article
                  key={product.id}
                  onClick={() => setSelectedProduct(product)}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#E6DDD0] bg-white shadow-2xs transition duration-300 hover:-translate-y-0.5 hover:border-[#CBB99F] hover:shadow-lg"
                >
                  {/* Image */}
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#EFE8DC]">
                    {primaryImg ? (
                      <>
                        <img
                          src={primaryImg}
                          alt={product.title}
                          loading="lazy"
                          className={`h-full w-full object-cover object-top transition duration-500 ${
                            secondaryImg
                              ? "group-hover:scale-105 group-hover:opacity-0"
                              : "group-hover:scale-105"
                          }`}
                        />
                        {secondaryImg && (
                          <img
                            src={secondaryImg}
                            alt={`${product.title} alternate`}
                            loading="lazy"
                            className="absolute inset-0 h-full w-full scale-105 object-cover object-top opacity-0 transition duration-500 group-hover:scale-100 group-hover:opacity-100"
                          />
                        )}
                      </>
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-[#8C7A65]">
                        No Image
                      </div>
                    )}

                    {/* Top badges */}
                    <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1">
                      {product.featuredPosition && (
                        <span className="rounded-full bg-[#1C1917]/80 px-2 py-0.5 tabular-nums text-[10px] font-semibold text-[#FAF7F2] backdrop-blur-xs">
                          #{product.featuredPosition}
                        </span>
                      )}
                      {product.hasRental && product.hasBuy && (
                        <span className="rounded-full bg-[#6E1F2A]/90 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                          Rent + Buy
                        </span>
                      )}
                      {!product.hasRental && product.hasBuy && (
                        <span className="rounded-full bg-[#6E1F2A]/90 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                          Buy Only
                        </span>
                      )}
                    </div>

                    {/* Quick Shortlist Button */}
                    <button
                      type="button"
                      onClick={(e) => handleQuickCardShortlist(e, product)}
                      aria-label={`Shortlist ${product.title}`}
                      className={`absolute right-2.5 top-2.5 flex h-8 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold shadow-sm backdrop-blur-xs transition ${
                        isShortlisted
                          ? "bg-emerald-700 text-white"
                          : "bg-white/90 text-[#1C1917] hover:bg-[#6E1F2A] hover:text-white"
                      }`}
                    >
                      {isShortlisted ? (
                        <>
                          <Check className="h-3 w-3" />
                          <span>Saved</span>
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="h-3 w-3" />
                          <span>Save</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Body */}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif text-xl font-semibold leading-snug text-[#1C1917] group-hover:text-[#6E1F2A]">
                          {product.title}
                        </h3>
                      </div>

                      <p className="mt-1 truncate text-xs text-[#78716C]">
                        {product.colors.length > 0
                          ? product.colors.join(", ")
                          : product.productType || "Designer Couture"}
                      </p>

                      {product.categories.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {product.categories.slice(0, 3).map((cat) => (
                            <span
                              key={cat}
                              className="rounded-md bg-[#F5EFE6] px-2 py-0.5 text-[10px] font-medium text-[#5C5145]"
                            >
                              {cat}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Unveiled Price Ledger Box */}
                    <div className="mt-3.5 rounded-xl border border-[#ECE2D3] bg-[#FAF7F2] p-2.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#78716C]">
                          Rental
                        </span>
                        <span className="tabular-nums text-base font-bold text-[#1C1917]">
                          {product.hasRental
                            ? formatPriceRange(
                                product.rentalPriceInr,
                                product.rentalMaxPriceInr
                              )
                            : "—"}
                        </span>
                      </div>
                      <div className="mt-1 flex items-baseline justify-between gap-2 border-t border-[#EAE0D0] pt-1">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#78716C]">
                          Buy
                        </span>
                        <span
                          className={`tabular-nums text-sm font-semibold ${
                            product.hasBuy
                              ? "text-[#6E1F2A]"
                              : "text-[#A8A29E]"
                          }`}
                        >
                          {product.hasBuy
                            ? formatPriceRange(
                                product.buyPriceInr,
                                product.buyMaxPriceInr
                              )
                            : "Rental Only"}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* High-Density Price Ledger Table View */
          <div
            className={`overflow-x-auto rounded-2xl border border-[#E6DDD0] bg-white shadow-xs ${
              loading ? "opacity-65 transition-opacity" : ""
            }`}
          >
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-[#E6DDD0] bg-[#F6F0E6] text-[11px] uppercase tracking-[0.1em] text-[#6B6258]">
                <tr>
                  <th className="px-4 py-3 font-semibold">#</th>
                  <th className="px-4 py-3 font-semibold">Outfit</th>
                  <th className="px-4 py-3 font-semibold">Color</th>
                  <th className="px-4 py-3 font-semibold">Collections</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Rental Price
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Buy Price
                  </th>
                  <th className="px-4 py-3 text-center font-semibold">
                    Variants
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECE1]">
                {items.map((product) => {
                  const thumb = shopifyImageWithWidth(product.imageUrl, 120);
                  const isShortlisted = shortlistedProductIds.has(product.id);
                  return (
                    <tr
                      key={product.id}
                      onClick={() => setSelectedProduct(product)}
                      className="cursor-pointer transition hover:bg-[#FAF7F2]"
                    >
                      <td className="px-4 py-3 tabular-nums text-xs text-[#78716C]">
                        {product.featuredPosition ?? "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-9 shrink-0 overflow-hidden rounded-md bg-[#EFE7DA]">
                            {thumb && (
                              <img
                                src={thumb}
                                alt={product.title}
                                loading="lazy"
                                className="h-full w-full object-cover object-top"
                              />
                            )}
                          </div>
                          <div>
                            <div className="font-serif text-base font-semibold text-[#1C1917]">
                              {product.title}
                            </div>
                            <div className="text-[11px] text-[#8C7A65]">
                              /{product.handle}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#44403C]">
                        {product.colors.length > 0
                          ? product.colors.join(", ")
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex max-w-[200px] flex-wrap gap-1">
                          {product.categories.slice(0, 3).map((cat) => (
                            <span
                              key={cat}
                              className="rounded bg-[#F5EFE6] px-1.5 py-0.5 text-[10px] font-medium text-[#57534E]"
                            >
                              {cat}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums font-bold text-[#1C1917]">
                        {product.hasRental
                          ? formatPriceRange(
                              product.rentalPriceInr,
                              product.rentalMaxPriceInr
                            )
                          : "—"}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums font-semibold text-[#6E1F2A]">
                        {product.hasBuy
                          ? formatPriceRange(
                              product.buyPriceInr,
                              product.buyMaxPriceInr
                            )
                          : "Rental Only"}
                      </td>
                      <td className="px-4 py-3 text-center tabular-nums text-xs text-[#57534E]">
                        {product.variantsCount}
                      </td>
                      <td
                        className="px-4 py-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) =>
                              handleQuickCardShortlist(e, product)
                            }
                            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                              isShortlisted
                                ? "border-emerald-700 bg-emerald-50 text-emerald-700"
                                : "border-[#DFD4C4] bg-white text-[#1C1917] hover:border-[#6E1F2A] hover:text-[#6E1F2A]"
                            }`}
                          >
                            {isShortlisted ? "Saved" : "+ Save"}
                          </button>
                          <a
                            href={product.productUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${product.title} on KIKI`}
                            className="rounded-lg border border-[#DFD4C4] bg-white p-1.5 text-[#78716C] transition hover:border-[#1C1917] hover:text-[#1C1917]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <nav
            aria-label="Catalog pagination"
            className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6DDD0] bg-white px-4 py-3"
          >
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => {
                setPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#DFD4C4] px-3 py-1.5 text-xs font-semibold text-[#1C1917] transition hover:bg-[#FAF7F2] disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </button>

            <div className="flex flex-wrap items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(
                  (p) =>
                    p === 1 ||
                    p === totalPages ||
                    Math.abs(p - page) <= 2
                )
                .map((p, idx, arr) => {
                  const prev = arr[idx - 1];
                  const showEllipsis = prev && p - prev > 1;
                  return (
                    <div key={p} className="flex items-center gap-1">
                      {showEllipsis && (
                        <span className="px-1.5 text-xs text-[#A8A29E]">
                          …
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setPage(p);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className={`h-8 min-w-8 rounded-lg px-2 tabular-nums text-xs font-semibold transition ${
                          p === page
                            ? "bg-[#1C1917] text-white"
                            : "text-[#57534E] hover:bg-[#FAF7F2]"
                        }`}
                      >
                        {p}
                      </button>
                    </div>
                  );
                })}
            </div>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => {
                setPage((p) => Math.min(totalPages, p + 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#DFD4C4] px-3 py-1.5 text-xs font-semibold text-[#1C1917] transition hover:bg-[#FAF7F2] disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </nav>
        )}
      </main>

      {/* Modals & Drawers */}
      <ProductDetailModal
        key={selectedProduct?.id ?? "closed"}
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToShortlist={handleAddToShortlist}
        shortlistedProductIds={shortlistedProductIds}
      />

      <ShortlistDrawer
        open={shortlistOpen}
        onClose={() => setShortlistOpen(false)}
        items={shortlistItems}
        totalInr={shortlistTotal}
        onUpdateItem={handleUpdateShortlistItem}
        onDeleteItem={handleDeleteShortlistItem}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl px-4 py-3 text-xs font-semibold text-white shadow-xl ${
            toast.type === "error" ? "bg-red-700" : "bg-[#1C1917]"
          }`}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="opacity-75 hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
