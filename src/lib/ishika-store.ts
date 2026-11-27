const STORE_BASE_URL = "https://ishikaagarwal.in";

interface ShopifyVariant {
  id: number;
  title: string;
  price: string;
  compare_at_price: string | null;
  available: boolean;
}

interface ShopifyProduct {
  id: number;
  title: string;
  handle: string;
  product_type: string | null;
  variants: ShopifyVariant[];
  images: Array<{ src: string; position: number }>;
}

export interface IshikaProduct {
  id: number;
  title: string;
  handle: string;
  productType: string | null;
  productUrl: string;
  imageUrl: string | null;
  minPriceInr: number;
  maxPriceInr: number;
  compareAtPriceInr: number | null;
  available: boolean;
}

async function fetchAllProducts(): Promise<ShopifyProduct[]> {
  const all: ShopifyProduct[] = [];
  for (let page = 1; page <= 20; page += 1) {
    const res = await fetch(
      `${STORE_BASE_URL}/products.json?limit=250&page=${page}`,
      {
        headers: { "User-Agent": "KikiPriceLedger/1.0" },
        next: { revalidate: 3600 },
      }
    );
    if (!res.ok) {
      throw new Error(`ishikaagarwal.in products.json page ${page}: ${res.status}`);
    }
    const data = (await res.json()) as { products?: ShopifyProduct[] };
    const items = data.products ?? [];
    all.push(...items);
    if (items.length < 250) break;
  }
  return all;
}

/**
 * Products with at least one variant priced within [minInr, maxInr] (inclusive).
 * Reported price range covers only the in-range variants.
 */
export async function getIshikaProductsInRange(
  minInr: number,
  maxInr: number
): Promise<IshikaProduct[]> {
  const raw = await fetchAllProducts();
  const result: IshikaProduct[] = [];

  for (const p of raw) {
    const inRange = (p.variants ?? []).filter((v) => {
      const price = Math.round(Number(v.price) || 0);
      return price >= minInr && price <= maxInr;
    });
    if (inRange.length === 0) continue;

    const prices = inRange.map((v) => Math.round(Number(v.price)));
    const compareAt = inRange
      .map((v) => Math.round(Number(v.compare_at_price) || 0))
      .filter((n) => n > 0);
    const image = [...(p.images ?? [])].sort((a, b) => a.position - b.position)[0];

    result.push({
      id: p.id,
      title: p.title.trim(),
      handle: p.handle,
      productType: p.product_type || null,
      productUrl: `${STORE_BASE_URL}/products/${p.handle}`,
      imageUrl: image?.src ?? null,
      minPriceInr: Math.min(...prices),
      maxPriceInr: Math.max(...prices),
      compareAtPriceInr: compareAt.length ? Math.max(...compareAt) : null,
      available: inRange.some((v) => v.available),
    });
  }

  return result.sort((a, b) => a.minPriceInr - b.minPriceInr);
}
