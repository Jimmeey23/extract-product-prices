import { db } from "@/db";
import {
  products,
  productVariants,
  syncLogs,
  type NewProductRow,
  type NewProductVariantRow,
} from "@/db/schema";
import { count, inArray, notInArray } from "drizzle-orm";

const STORE_BASE_URL = "https://kikibyishikaagrawal.com";

export const CURATED_COLLECTIONS: ReadonlyArray<{
  handle: string;
  label: string;
  group: "category" | "occasion" | "highlight";
}> = [
  { handle: "shop-by-occassion-1", label: "Bridal", group: "category" },
  { handle: "bridal-2025", label: "Bridal '25", group: "category" },
  { handle: "lehanga", label: "Lehenga", group: "category" },
  { handle: "drape-sarees", label: "Drape Sarees", group: "category" },
  { handle: "saree", label: "Saree", group: "category" },
  { handle: "gowns", label: "Gowns", group: "category" },
  { handle: "evening-gowns", label: "Evening Gowns", group: "category" },
  { handle: "party-gowns", label: "Party Gowns", group: "category" },
  { handle: "cordset", label: "Co-ord Sets", group: "category" },
  { handle: "jumpsuits", label: "Jumpsuits", group: "category" },
  { handle: "pdp-inspired-collection", label: "Spring Summer", group: "category" },
  { handle: "haldi", label: "Haldi", group: "occasion" },
  { handle: "mehandi", label: "Mehandi", group: "occasion" },
  { handle: "shop-by-occassion", label: "Sangeet", group: "occasion" },
  { handle: "coktail", label: "Cocktail", group: "occasion" },
  { handle: "reception", label: "Reception", group: "occasion" },
  { handle: "carnival", label: "Carnival", group: "occasion" },
  { handle: "new-arrivals", label: "New Arrivals", group: "highlight" },
  { handle: "best-seller", label: "Best Seller", group: "highlight" },
  { handle: "kiki-best-sellers", label: "Buy Bestsellers", group: "highlight" },
  { handle: "ready-to-dispatch", label: "Ready to Dispatch", group: "highlight" },
  { handle: "maternity", label: "The Mother Edit", group: "highlight" },
  { handle: "flat-30-off", label: "Flat 30% Off", group: "highlight" },
  { handle: "the-biggest-sale", label: "The Biggest Sale", group: "highlight" },
];

interface ShopifyOption {
  name: string;
  position: number;
  values: string[];
}

interface ShopifyVariant {
  id: number;
  title: string;
  option1: string | null;
  option2: string | null;
  option3: string | null;
  sku: string | null;
  available: boolean;
  price: string;
  compare_at_price: string | null;
  position: number;
}

interface ShopifyImage {
  id: number;
  src: string;
  position: number;
}

interface ShopifyProduct {
  id: number;
  title: string;
  handle: string;
  body_html: string | null;
  published_at: string | null;
  created_at: string | null;
  updated_at: string | null;
  vendor: string | null;
  product_type: string | null;
  tags: string[] | string;
  variants: ShopifyVariant[];
  images: ShopifyImage[];
  options: ShopifyOption[];
}

function stripBoilerplateAndHtml(html: string | null | undefined): string {
  if (!html) return "";
  const decoded = html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&rsquo;/gi, "’")
    .replace(/&lsquo;/gi, "‘")
    .replace(/&ndash;/gi, "–")
    .replace(/&mdash;/gi, "—");

  const lines = decoded
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => {
      if (!line) return false;
      if (/^Need Assistance\?/i.test(line)) return false;
      if (/^Stylist Consultation:/i.test(line)) return false;
      if (/^Contact us at/i.test(line)) return false;
      return true;
    });

  return lines.join(" ").replace(/\s+/g, " ").trim();
}

function cleanSizeLabel(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const rangeMatch = trimmed.match(/available in\s+([A-Za-z0-9]+\s+to\s+[A-Za-z0-9]+)/i);
  if (rangeMatch) {
    return `${rangeMatch[1].toUpperCase()} (Custom Fit)`;
  }
  if (/stylist will call/i.test(trimmed)) {
    return "Custom Fit (S–XL)";
  }
  return trimmed;
}

function normalizeColor(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/stylist|available in|rental|buy/i.test(trimmed)) return null;
  return trimmed;
}

function parseVariant(
  variant: ShopifyVariant,
  options: ShopifyOption[],
  tags: string[]
) {
  const optionValues = [variant.option1, variant.option2, variant.option3];
  let colorRaw: string | null = null;
  let sizeRaw: string | null = null;
  let priceModeRaw: string | null = null;

  for (let idx = 0; idx < options.length; idx += 1) {
    const opt = options[idx];
    const val = optionValues[idx] ?? null;
    if (!val) continue;
    const name = (opt.name || "").toLowerCase();
    if (name.includes("color") || name.includes("colour")) {
      colorRaw = val;
    } else if (name.includes("size")) {
      sizeRaw = val;
    } else if (name.includes("price") || name.includes("option")) {
      priceModeRaw = val;
    }
  }

  // Fallback inspection if option names didn't cleanly match
  const combinedTitle = `${priceModeRaw ?? ""} ${variant.title ?? ""}`;
  let mode: "rental" | "buy" | "standard" = "standard";

  if (/\b(rent|rental|rentel)\b/i.test(combinedTitle)) {
    mode = "rental";
  } else if (/\bbuy\b/i.test(combinedTitle)) {
    mode = "buy";
  } else if (
    sizeRaw &&
    /^(xs|s|m|l|xl|2xl|xxl|3xl|xxxl|4xl)$/i.test(sizeRaw.trim())
  ) {
    mode = "buy";
  } else if (
    tags.some((t) => t.toLowerCase() === "izyrent") &&
    /stylist|custom|s to xl|xs to xl/i.test(variant.title || "")
  ) {
    mode = "rental";
  } else if (tags.some((t) => t.toLowerCase() === "izyrent")) {
    mode = "rental";
  } else {
    mode = "buy";
  }

  const priceInr = Math.max(0, Math.round(Number(variant.price) || 0));
  const compareAtPriceInr = variant.compare_at_price
    ? Math.max(0, Math.round(Number(variant.compare_at_price) || 0))
    : null;

  return {
    id: variant.id,
    title: variant.title,
    mode,
    color: normalizeColor(colorRaw),
    sizeLabel: cleanSizeLabel(sizeRaw),
    sku: variant.sku || null,
    priceInr,
    compareAtPriceInr:
      compareAtPriceInr && compareAtPriceInr > 0 ? compareAtPriceInr : null,
    available: Boolean(variant.available),
    position: variant.position ?? 1,
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(
  url: string,
  attempts = 3
): Promise<Response> {
  let lastRes: Response | null = null;
  for (let i = 0; i < attempts; i += 1) {
    const res = await fetch(url, {
      headers: { "User-Agent": "KikiPriceLedger/1.0" },
      cache: "no-store",
    });
    if (res.status !== 429 && res.status < 500) {
      return res;
    }
    lastRes = res;
    const retryAfterSec = Number(res.headers.get("retry-after") || "0");
    const backoffMs =
      retryAfterSec > 0 ? retryAfterSec * 1000 : 700 * (i + 1);
    await sleep(backoffMs);
  }
  return lastRes!;
}

async function fetchAllShopifyProducts(): Promise<ShopifyProduct[]> {
  const all: ShopifyProduct[] = [];
  let page = 1;
  while (page <= 10) {
    const res = await fetchWithRetry(
      `${STORE_BASE_URL}/products.json?limit=250&page=${page}`
    );
    if (!res.ok) {
      throw new Error(`Failed fetching products.json page ${page}: ${res.status}`);
    }
    const data = (await res.json()) as { products?: ShopifyProduct[] };
    const items = data.products ?? [];
    all.push(...items);
    if (items.length < 250) break;
    page += 1;
    await sleep(180);
  }
  return all;
}

async function fetchCollectionsAllOrder(): Promise<Map<string, number>> {
  const orderMap = new Map<string, number>();
  let position = 1;

  for (let start = 1; start <= 12; start += 3) {
    const batch = [start, start + 1, start + 2].filter((p) => p <= 12);
    const htmlPages = await Promise.all(
      batch.map(async (page) => {
        try {
          const res = await fetchWithRetry(
            `${STORE_BASE_URL}/collections/all?page=${page}`
          );
          if (!res.ok) return "";
          return await res.text();
        } catch {
          return "";
        }
      })
    );

    let batchAdded = 0;
    for (const html of htmlPages) {
      if (!html) continue;
      const matches = html.matchAll(/href="\/products\/([a-z0-9-]+)"/gi);
      for (const m of matches) {
        const handle = m[1];
        if (!orderMap.has(handle)) {
          orderMap.set(handle, position);
          position += 1;
          batchAdded += 1;
        }
      }
    }

    if (batchAdded === 0) break;
    await sleep(150);
  }

  return orderMap;
}

async function fetchCollectionMappings(): Promise<{
  byProductId: Map<number, { labels: Set<string>; handles: Set<string> }>;
}> {
  const byProductId = new Map<
    number,
    { labels: Set<string>; handles: Set<string> }
  >();

  for (let i = 0; i < CURATED_COLLECTIONS.length; i += 4) {
    const batch = CURATED_COLLECTIONS.slice(i, i + 4);
    await Promise.all(
      batch.map(async (col) => {
        try {
          const res = await fetchWithRetry(
            `${STORE_BASE_URL}/collections/${col.handle}/products.json?limit=250`
          );
          if (!res.ok) return;
          const data = (await res.json()) as {
            products?: Array<{ id: number }>;
          };
          for (const p of data.products ?? []) {
            let entry = byProductId.get(p.id);
            if (!entry) {
              entry = { labels: new Set<string>(), handles: new Set<string>() };
              byProductId.set(p.id, entry);
            }
            entry.labels.add(col.label);
            entry.handles.add(col.handle);
          }
        } catch {
          // Ignore individual collection fetch errors so main catalog still syncs
        }
      })
    );
    if (i + 4 < CURATED_COLLECTIONS.length) {
      await sleep(180);
    }
  }

  return { byProductId };
}

export interface SyncResult {
  ok: boolean;
  totalProducts: number;
  storefrontProducts: number;
  durationMs: number;
  syncedAt: string;
}

export async function syncKikiCatalog(): Promise<SyncResult> {
  const startedAt = Date.now();
  try {
    const rawProducts = await fetchAllShopifyProducts();
    const storefrontOrder = await fetchCollectionsAllOrder();
    const collectionMappings = await fetchCollectionMappings();

    if (rawProducts.length === 0) {
      throw new Error("Shopify products.json returned 0 products");
    }

    const now = new Date();
    const productRecords: NewProductRow[] = [];
    const variantRecords: NewProductVariantRow[] = [];

    let storefrontProducts = 0;

    for (const p of rawProducts) {
      const tags = Array.isArray(p.tags)
        ? p.tags
        : typeof p.tags === "string"
        ? p.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : [];

      const parsedVariants = (p.variants || []).map((v) =>
        parseVariant(v, p.options || [], tags)
      );

      for (const pv of parsedVariants) {
        variantRecords.push({
          ...pv,
          productId: p.id,
        });
      }

      const rentalPrices = parsedVariants
        .filter((v) => v.mode === "rental" && v.priceInr > 0)
        .map((v) => v.priceInr);
      const buyPrices = parsedVariants
        .filter((v) => v.mode === "buy" && v.priceInr > 0)
        .map((v) => v.priceInr);
      const allPrices = parsedVariants
        .filter((v) => v.priceInr > 0)
        .map((v) => v.priceInr);

      const rentalPriceInr = rentalPrices.length
        ? Math.min(...rentalPrices)
        : null;
      const rentalMaxPriceInr = rentalPrices.length
        ? Math.max(...rentalPrices)
        : null;
      const buyPriceInr = buyPrices.length ? Math.min(...buyPrices) : null;
      const buyMaxPriceInr = buyPrices.length ? Math.max(...buyPrices) : null;
      const minPriceInr = allPrices.length ? Math.min(...allPrices) : 0;
      const maxPriceInr = allPrices.length ? Math.max(...allPrices) : 0;

      const colors = Array.from(
        new Set(
          parsedVariants
            .map((v) => v.color)
            .filter((c): c is string => Boolean(c))
        )
      );

      const colEntry = collectionMappings.byProductId.get(p.id);
      const categories = colEntry ? Array.from(colEntry.labels) : [];
      if (p.product_type && !categories.includes(p.product_type)) {
        // Keep product_type separately too, and add concise type if categories empty
        if (categories.length === 0) {
          categories.push(p.product_type);
        }
      }
      const collectionHandles = colEntry ? Array.from(colEntry.handles) : [];

      const featuredPosition = storefrontOrder.get(p.handle) ?? null;
      const inCollectionsAll = featuredPosition !== null;
      if (inCollectionsAll) storefrontProducts += 1;

      const sortedImages = [...(p.images || [])].sort(
        (a, b) => (a.position ?? 0) - (b.position ?? 0)
      );
      const imagesJson = sortedImages.map((img) => img.src);

      productRecords.push({
        id: p.id,
        title: p.title.trim(),
        handle: p.handle,
        vendor: p.vendor || "kikibyishikaagrawal",
        productType: p.product_type || null,
        bodyText: stripBoilerplateAndHtml(p.body_html),
        bodyHtml: p.body_html || null,
        productUrl: `${STORE_BASE_URL}/products/${p.handle}`,
        imageUrl: imagesJson[0] ?? null,
        secondaryImageUrl: imagesJson[1] ?? null,
        imagesJson,
        colors,
        categories,
        collectionHandles,
        tags,
        inCollectionsAll,
        featuredPosition,
        hasRental: rentalPrices.length > 0,
        hasBuy: buyPrices.length > 0,
        rentalPriceInr,
        rentalMaxPriceInr,
        buyPriceInr,
        buyMaxPriceInr,
        minPriceInr,
        maxPriceInr,
        variantsCount: parsedVariants.length,
        available: parsedVariants.some((v) => v.available),
        publishedAt: p.published_at ? new Date(p.published_at) : null,
        updatedAtSource: p.updated_at ? new Date(p.updated_at) : null,
        syncedAt: now,
      });
    }

    const syncedIds = productRecords.map((p) => p.id);

    await db.transaction(async (tx) => {
      // Upsert products in chunks
      const chunkSize = 50;
      for (let i = 0; i < productRecords.length; i += chunkSize) {
        const chunk = productRecords.slice(i, i + chunkSize);
        for (const item of chunk) {
          await tx
            .insert(products)
            .values(item)
            .onConflictDoUpdate({
              target: products.id,
              set: {
                title: item.title,
                handle: item.handle,
                vendor: item.vendor,
                productType: item.productType,
                bodyText: item.bodyText,
                bodyHtml: item.bodyHtml,
                productUrl: item.productUrl,
                imageUrl: item.imageUrl,
                secondaryImageUrl: item.secondaryImageUrl,
                imagesJson: item.imagesJson,
                colors: item.colors,
                categories: item.categories,
                collectionHandles: item.collectionHandles,
                tags: item.tags,
                inCollectionsAll: item.inCollectionsAll,
                featuredPosition: item.featuredPosition,
                hasRental: item.hasRental,
                hasBuy: item.hasBuy,
                rentalPriceInr: item.rentalPriceInr,
                rentalMaxPriceInr: item.rentalMaxPriceInr,
                buyPriceInr: item.buyPriceInr,
                buyMaxPriceInr: item.buyMaxPriceInr,
                minPriceInr: item.minPriceInr,
                maxPriceInr: item.maxPriceInr,
                variantsCount: item.variantsCount,
                available: item.available,
                publishedAt: item.publishedAt,
                updatedAtSource: item.updatedAtSource,
                syncedAt: item.syncedAt,
              },
            });
        }
      }

      // Remove variants of synced products and re-insert fresh variants
      for (let i = 0; i < syncedIds.length; i += 100) {
        const idSlice = syncedIds.slice(i, i + 100);
        await tx
          .delete(productVariants)
          .where(inArray(productVariants.productId, idSlice));
      }

      for (let i = 0; i < variantRecords.length; i += 100) {
        const vSlice = variantRecords.slice(i, i + 100);
        await tx.insert(productVariants).values(vSlice);
      }

      // Clean up products no longer on the storefront if full sync got >= 100 items
      if (syncedIds.length >= 100) {
        await tx
          .delete(products)
          .where(notInArray(products.id, syncedIds));
      }

      const durationMs = Date.now() - startedAt;
      await tx.insert(syncLogs).values({
        sourceUrl: `${STORE_BASE_URL}/collections/all`,
        totalProducts: productRecords.length,
        storefrontProducts,
        durationMs,
        status: "success",
      });
    });

    return {
      ok: true,
      totalProducts: productRecords.length,
      storefrontProducts,
      durationMs: Date.now() - startedAt,
      syncedAt: now.toISOString(),
    };
  } catch (err) {
    const durationMs = Date.now() - startedAt;
    const message = err instanceof Error ? err.message : "Unknown sync error";
    try {
      await db.insert(syncLogs).values({
        sourceUrl: `${STORE_BASE_URL}/collections/all`,
        totalProducts: 0,
        storefrontProducts: 0,
        durationMs,
        status: "error",
        errorMessage: message,
      });
    } catch {
      // Ignore logging error
    }
    throw err;
  }
}

const globalForSync = globalThis as typeof globalThis & {
  __kikiSeedPromise?: Promise<void> | null;
};

export async function ensureCatalogSeeded(): Promise<void> {
  const [{ value: existingCount }] = await db
    .select({ value: count() })
    .from(products);

  if (existingCount > 0) return;

  if (!globalForSync.__kikiSeedPromise) {
    globalForSync.__kikiSeedPromise = syncKikiCatalog()
      .then(() => undefined)
      .catch((err) => {
        console.error("Initial KIKI catalog sync failed:", err);
      })
      .finally(() => {
        globalForSync.__kikiSeedPromise = null;
      });
  }

  await globalForSync.__kikiSeedPromise;
}
