import { queryCatalog, getShortlistEntries } from "@/lib/catalog-queries";
import { PriceExplorerClient } from "@/components/PriceExplorerClient";
import type { ProductDTO, ShortlistEntryDTO } from "@/components/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [catalog, shortlist] = await Promise.all([
    queryCatalog({
      scope: "collections_all",
      sort: "featured",
      page: 1,
      limit: 24,
    }),
    getShortlistEntries(),
  ]);

  const serializedItems: ProductDTO[] = catalog.items.map((item) => ({
    ...item,
    publishedAt: item.publishedAt ? item.publishedAt.toISOString() : null,
    syncedAt: item.syncedAt.toISOString(),
  }));

  const serializedShortlist: ShortlistEntryDTO[] = shortlist.map((entry) => ({
    ...entry,
    product: {
      id: entry.product.id,
      title: entry.product.title,
      handle: entry.product.handle,
      productUrl: entry.product.productUrl,
      imageUrl: entry.product.imageUrl,
      colors: entry.product.colors,
      hasRental: entry.product.hasRental,
      hasBuy: entry.product.hasBuy,
      rentalPriceInr: entry.product.rentalPriceInr,
      buyPriceInr: entry.product.buyPriceInr,
      minPriceInr: entry.product.minPriceInr,
    },
  }));

  const shortlistTotal = serializedShortlist.reduce(
    (sum, item) => sum + item.selectedPriceInr,
    0
  );

  return (
    <PriceExplorerClient
      initialItems={serializedItems}
      initialTotal={catalog.total}
      initialPage={catalog.page}
      initialTotalPages={catalog.totalPages}
      initialStats={catalog.stats}
      initialShortlist={serializedShortlist}
      initialShortlistTotal={shortlistTotal}
    />
  );
}
