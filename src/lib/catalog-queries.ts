import { db } from "@/db";
import {
  products,
  productVariants,
  syncLogs,
  shortlistItems,
  type ProductRow,
  type ProductVariantRow,
} from "@/db/schema";
import {
  and,
  asc,
  desc,
  eq,
  gte,
  inArray,
  lte,
  or,
  sql,
  ilike,
  type SQL,
} from "drizzle-orm";
import { PRICE_TIERS } from "./format";
import { CURATED_COLLECTIONS, ensureCatalogSeeded } from "./kiki-sync";

export interface CatalogQueryParams {
  scope?: "collections_all" | "all_store";
  q?: string;
  category?: string;
  mode?: "all" | "rental" | "buy" | "both";
  tier?: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  sort?:
    | "featured"
    | "price_asc"
    | "price_desc"
    | "rental_asc"
    | "rental_desc"
    | "buy_asc"
    | "buy_desc"
    | "title_asc"
    | "newest";
  page?: number;
  limit?: number;
}

export interface ProductWithVariants extends ProductRow {
  variants: ProductVariantRow[];
}

export interface CatalogStats {
  storefrontCount: number;
  fullStoreCount: number;
  rentalCount: number;
  buyCount: number;
  bothCount: number;
  rentalMin: number | null;
  rentalMedian: number | null;
  rentalMax: number | null;
  buyMin: number | null;
  buyMax: number | null;
  tierCounts: Array<{
    id: string;
    label: string;
    shortLabel: string;
    min: number;
    max: number | null;
    count: number;
  }>;
  categoryCounts: Array<{
    handle: string;
    label: string;
    group: "category" | "occasion" | "highlight";
    count: number;
  }>;
  lastSyncedAt: string | null;
  lastSyncDurationMs: number | null;
}

function buildWhereClause(params: CatalogQueryParams): SQL | undefined {
  const conditions: SQL[] = [];

  if (params.scope !== "all_store") {
    conditions.push(eq(products.inCollectionsAll, true));
  }

  if (params.q && params.q.trim().length > 0) {
    const pattern = `%${params.q.trim()}%`;
    conditions.push(
      or(
        ilike(products.title, pattern),
        ilike(products.handle, pattern),
        ilike(products.bodyText, pattern),
        ilike(products.productType, pattern),
        sql`${products.colors}::text ILIKE ${pattern}`,
        sql`${products.categories}::text ILIKE ${pattern}`
      )!
    );
  }

  if (params.category && params.category !== "all") {
    const cat = params.category.trim();
    const jsonArr = JSON.stringify([cat]);
    conditions.push(
      sql`(${products.collectionHandles} @> ${jsonArr}::jsonb OR ${products.categories} @> ${jsonArr}::jsonb)`
    );
  }

  if (params.mode === "rental") {
    conditions.push(eq(products.hasRental, true));
  } else if (params.mode === "buy") {
    conditions.push(eq(products.hasBuy, true));
  } else if (params.mode === "both") {
    conditions.push(and(eq(products.hasRental, true), eq(products.hasBuy, true))!);
  }

  let effectiveMin = params.minPrice ?? null;
  let effectiveMax = params.maxPrice ?? null;

  if (params.tier) {
    const tierDef = PRICE_TIERS.find((t) => t.id === params.tier);
    if (tierDef) {
      effectiveMin = tierDef.min;
      effectiveMax = tierDef.max;
    }
  }

  const priceColumn =
    params.mode === "rental"
      ? products.rentalPriceInr
      : params.mode === "buy"
      ? products.buyPriceInr
      : products.minPriceInr;

  if (effectiveMin != null && !Number.isNaN(effectiveMin)) {
    conditions.push(gte(priceColumn, effectiveMin));
  }
  if (effectiveMax != null && !Number.isNaN(effectiveMax)) {
    conditions.push(lte(priceColumn, effectiveMax));
  }

  if (conditions.length === 0) return undefined;
  return and(...conditions);
}

function buildOrderBy(sort: CatalogQueryParams["sort"]) {
  switch (sort) {
    case "price_asc":
      return [asc(products.minPriceInr), asc(products.title)];
    case "price_desc":
      return [desc(products.minPriceInr), asc(products.title)];
    case "rental_asc":
      return [
        sql`${products.rentalPriceInr} ASC NULLS LAST`,
        asc(products.title),
      ];
    case "rental_desc":
      return [
        sql`${products.rentalPriceInr} DESC NULLS LAST`,
        asc(products.title),
      ];
    case "buy_asc":
      return [sql`${products.buyPriceInr} ASC NULLS LAST`, asc(products.title)];
    case "buy_desc":
      return [sql`${products.buyPriceInr} DESC NULLS LAST`, asc(products.title)];
    case "title_asc":
      return [asc(products.title)];
    case "newest":
      return [sql`${products.publishedAt} DESC NULLS LAST`, asc(products.title)];
    case "featured":
    default:
      return [
        sql`${products.featuredPosition} ASC NULLS LAST`,
        asc(products.title),
      ];
  }
}

export async function queryCatalog(params: CatalogQueryParams): Promise<{
  items: ProductWithVariants[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  stats: CatalogStats;
}> {
  await ensureCatalogSeeded();

  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(100, Math.max(1, params.limit ?? 24));
  const offset = (page - 1) * limit;

  const where = buildWhereClause(params);
  const orderBy = buildOrderBy(params.sort);

  const [rows, [{ count: totalCount }], stats] = await Promise.all([
    db
      .select()
      .from(products)
      .where(where)
      .orderBy(...orderBy)
      .limit(limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(products)
      .where(where),
    getCatalogStats(params.scope ?? "collections_all"),
  ]);

  const productIds = rows.map((r) => r.id);
  let variantsByProduct = new Map<number, ProductVariantRow[]>();

  if (productIds.length > 0) {
    const allVariants = await db
      .select()
      .from(productVariants)
      .where(inArray(productVariants.productId, productIds))
      .orderBy(asc(productVariants.position), asc(productVariants.priceInr));

    for (const v of allVariants) {
      const list = variantsByProduct.get(v.productId) ?? [];
      list.push(v);
      variantsByProduct.set(v.productId, list);
    }
  }

  const items: ProductWithVariants[] = rows.map((r) => ({
    ...r,
    variants: variantsByProduct.get(r.id) ?? [],
  }));

  return {
    items,
    total: totalCount,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(totalCount / limit)),
    stats,
  };
}

export async function queryAllForExport(
  params: CatalogQueryParams
): Promise<ProductWithVariants[]> {
  await ensureCatalogSeeded();
  const where = buildWhereClause(params);
  const orderBy = buildOrderBy(params.sort);

  const rows = await db
    .select()
    .from(products)
    .where(where)
    .orderBy(...orderBy);

  const productIds = rows.map((r) => r.id);
  const variantsByProduct = new Map<number, ProductVariantRow[]>();

  if (productIds.length > 0) {
    const allVariants = await db
      .select()
      .from(productVariants)
      .where(inArray(productVariants.productId, productIds))
      .orderBy(asc(productVariants.position), asc(productVariants.priceInr));

    for (const v of allVariants) {
      const list = variantsByProduct.get(v.productId) ?? [];
      list.push(v);
      variantsByProduct.set(v.productId, list);
    }
  }

  return rows.map((r) => ({
    ...r,
    variants: variantsByProduct.get(r.id) ?? [],
  }));
}

export async function getCatalogStats(
  scope: "collections_all" | "all_store" = "collections_all"
): Promise<CatalogStats> {
  const [allRows, latestSyncRows] = await Promise.all([
    db
      .select({
        inCollectionsAll: products.inCollectionsAll,
        hasRental: products.hasRental,
        hasBuy: products.hasBuy,
        rentalPriceInr: products.rentalPriceInr,
        buyPriceInr: products.buyPriceInr,
        minPriceInr: products.minPriceInr,
        collectionHandles: products.collectionHandles,
      })
      .from(products),
    db
      .select()
      .from(syncLogs)
      .where(eq(syncLogs.status, "success"))
      .orderBy(desc(syncLogs.createdAt))
      .limit(1),
  ]);

  const storefrontCount = allRows.filter((r) => r.inCollectionsAll).length;
  const fullStoreCount = allRows.length;
  const scopedRows =
    scope === "all_store"
      ? allRows
      : allRows.filter((r) => r.inCollectionsAll);

  const rentalPrices = scopedRows
    .map((r) => r.rentalPriceInr)
    .filter((p): p is number => p != null && p > 0)
    .sort((a, b) => a - b);

  const buyPrices = scopedRows
    .map((r) => r.buyPriceInr)
    .filter((p): p is number => p != null && p > 0)
    .sort((a, b) => a - b);

  const rentalMin = rentalPrices.length ? rentalPrices[0] : null;
  const rentalMax = rentalPrices.length
    ? rentalPrices[rentalPrices.length - 1]
    : null;
  const rentalMedian = rentalPrices.length
    ? rentalPrices[Math.floor(rentalPrices.length / 2)]
    : null;
  const buyMin = buyPrices.length ? buyPrices[0] : null;
  const buyMax = buyPrices.length ? buyPrices[buyPrices.length - 1] : null;

  const tierCounts = PRICE_TIERS.map((tier) => {
    const count = scopedRows.filter((r) => {
      const p = r.minPriceInr;
      if (tier.max == null) return p >= tier.min;
      return p >= tier.min && p <= tier.max;
    }).length;
    return {
      ...tier,
      count,
    };
  });

  const handleCountMap = new Map<string, number>();
  for (const r of scopedRows) {
    for (const h of r.collectionHandles || []) {
      handleCountMap.set(h, (handleCountMap.get(h) ?? 0) + 1);
    }
  }

  const categoryCounts = CURATED_COLLECTIONS.map((col) => ({
    handle: col.handle,
    label: col.label,
    group: col.group,
    count: handleCountMap.get(col.handle) ?? 0,
  })).filter((c) => c.count > 0);

  const lastSync = latestSyncRows[0] ?? null;

  return {
    storefrontCount,
    fullStoreCount,
    rentalCount: scopedRows.filter((r) => r.hasRental).length,
    buyCount: scopedRows.filter((r) => r.hasBuy).length,
    bothCount: scopedRows.filter((r) => r.hasRental && r.hasBuy).length,
    rentalMin,
    rentalMedian,
    rentalMax,
    buyMin,
    buyMax,
    tierCounts,
    categoryCounts,
    lastSyncedAt: lastSync ? lastSync.createdAt.toISOString() : null,
    lastSyncDurationMs: lastSync ? lastSync.durationMs : null,
  };
}

export async function getProductByIdOrHandle(
  idOrHandle: string
): Promise<ProductWithVariants | null> {
  await ensureCatalogSeeded();
  const isNumeric = /^\d+$/.test(idOrHandle);
  const rows = await db
    .select()
    .from(products)
    .where(
      isNumeric
        ? eq(products.id, Number(idOrHandle))
        : eq(products.handle, idOrHandle)
    )
    .limit(1);

  const product = rows[0];
  if (!product) return null;

  const variants = await db
    .select()
    .from(productVariants)
    .where(eq(productVariants.productId, product.id))
    .orderBy(asc(productVariants.position), asc(productVariants.priceInr));

  return { ...product, variants };
}

export interface ShortlistEntryWithProduct {
  id: number;
  productId: number;
  variantId: number | null;
  selectedMode: string;
  selectedPriceInr: number;
  occasion: string;
  notes: string | null;
  createdAt: string;
  product: ProductRow;
}

export async function getShortlistEntries(): Promise<ShortlistEntryWithProduct[]> {
  const rows = await db
    .select({
      item: shortlistItems,
      product: products,
    })
    .from(shortlistItems)
    .innerJoin(products, eq(shortlistItems.productId, products.id))
    .orderBy(desc(shortlistItems.createdAt));

  return rows.map((row) => ({
    id: row.item.id,
    productId: row.item.productId,
    variantId: row.item.variantId,
    selectedMode: row.item.selectedMode,
    selectedPriceInr: row.item.selectedPriceInr,
    occasion: row.item.occasion,
    notes: row.item.notes,
    createdAt: row.item.createdAt.toISOString(),
    product: row.product,
  }));
}
