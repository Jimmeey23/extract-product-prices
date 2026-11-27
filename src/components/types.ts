export interface ProductVariantDTO {
  id: number;
  productId: number;
  title: string;
  mode: string;
  color: string | null;
  sizeLabel: string | null;
  sku: string | null;
  priceInr: number;
  compareAtPriceInr: number | null;
  available: boolean;
  position: number;
}

export interface ProductDTO {
  id: number;
  title: string;
  handle: string;
  vendor: string | null;
  productType: string | null;
  bodyText: string | null;
  productUrl: string;
  imageUrl: string | null;
  secondaryImageUrl: string | null;
  imagesJson: string[];
  colors: string[];
  categories: string[];
  collectionHandles: string[];
  tags: string[];
  inCollectionsAll: boolean;
  featuredPosition: number | null;
  hasRental: boolean;
  hasBuy: boolean;
  rentalPriceInr: number | null;
  rentalMaxPriceInr: number | null;
  buyPriceInr: number | null;
  buyMaxPriceInr: number | null;
  minPriceInr: number;
  maxPriceInr: number;
  variantsCount: number;
  available: boolean;
  publishedAt: string | null;
  syncedAt: string;
  variants: ProductVariantDTO[];
}

export interface CatalogStatsDTO {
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

export interface ShortlistEntryDTO {
  id: number;
  productId: number;
  variantId: number | null;
  selectedMode: string;
  selectedPriceInr: number;
  occasion: string;
  notes: string | null;
  createdAt: string;
  product: {
    id: number;
    title: string;
    handle: string;
    productUrl: string;
    imageUrl: string | null;
    colors: string[];
    hasRental: boolean;
    hasBuy: boolean;
    rentalPriceInr: number | null;
    buyPriceInr: number | null;
    minPriceInr: number;
  };
}
