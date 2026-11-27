import type { Metadata } from "next";
import { getIshikaProductsInRange } from "@/lib/ishika-store";
import { formatInr, formatPriceRange, shopifyImageWithWidth } from "@/lib/format";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Ishika Agarwal ₹15k–₹18k | KIKI Price Ledger",
  description: "All products from ishikaagarwal.in priced between ₹15,000 and ₹18,000.",
};

const MIN_INR = 15000;
const MAX_INR = 18000;

export default async function IshikaRangePage() {
  let products: Awaited<ReturnType<typeof getIshikaProductsInRange>> = [];
  let error: string | null = null;
  try {
    products = await getIshikaProductsInRange(MIN_INR, MAX_INR);
  } catch (err) {
    console.error("ishika-15k-18k fetch failed:", err);
    error = "Could not load products from ishikaagarwal.in. Try again shortly.";
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 border-b border-[#E7DED0] pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B08D57]">
          ishikaagarwal.in
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-[#6E1F2A]">
          {formatInr(MIN_INR)} – {formatInr(MAX_INR)}
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          {error ? "—" : `${products.length} products with a variant priced in this range. Sorted by price, low to high.`}
        </p>
      </header>

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>
      ) : products.length === 0 ? (
        <p className="text-sm text-stone-600">No products in this range right now.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => {
            const img = shopifyImageWithWidth(p.imageUrl, 560);
            return (
              <li key={p.id}>
                <a
                  href={p.productUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block overflow-hidden rounded-xl border border-[#E7DED0] bg-white transition hover:shadow-md"
                >
                  <div className="aspect-[3/4] overflow-hidden bg-[#F5EFE6]">
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={img}
                        alt={p.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : null}
                  </div>
                  <div className="p-3">
                    <h2 className="line-clamp-1 font-serif text-lg font-semibold">{p.title}</h2>
                    {p.productType ? (
                      <p className="text-xs text-stone-500">{p.productType}</p>
                    ) : null}
                    <p className="mt-1 text-sm font-semibold tabular-nums text-[#6E1F2A]">
                      {formatPriceRange(p.minPriceInr, p.maxPriceInr)}
                      {p.compareAtPriceInr && p.compareAtPriceInr > p.maxPriceInr ? (
                        <span className="ml-2 font-normal text-stone-400 line-through">
                          {formatInr(p.compareAtPriceInr)}
                        </span>
                      ) : null}
                    </p>
                    {!p.available ? (
                      <p className="mt-1 text-xs text-stone-500">Sold out</p>
                    ) : null}
                  </div>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}



