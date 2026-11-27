import {
  pgTable,
  bigint,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  index,
} from "drizzle-orm/pg-core";

export const products = pgTable(
  "products",
  {
    id: bigint("id", { mode: "number" }).primaryKey(),
    title: text("title").notNull(),
    handle: text("handle").notNull().unique(),
    vendor: text("vendor"),
    productType: text("product_type"),
    bodyText: text("body_text"),
    bodyHtml: text("body_html"),
    productUrl: text("product_url").notNull(),
    imageUrl: text("image_url"),
    secondaryImageUrl: text("secondary_image_url"),
    imagesJson: jsonb("images_json").$type<string[]>().notNull().default([]),
    colors: jsonb("colors").$type<string[]>().notNull().default([]),
    categories: jsonb("categories").$type<string[]>().notNull().default([]),
    collectionHandles: jsonb("collection_handles")
      .$type<string[]>()
      .notNull()
      .default([]),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    inCollectionsAll: boolean("in_collections_all").notNull().default(false),
    featuredPosition: integer("featured_position"),
    hasRental: boolean("has_rental").notNull().default(false),
    hasBuy: boolean("has_buy").notNull().default(false),
    rentalPriceInr: integer("rental_price_inr"),
    rentalMaxPriceInr: integer("rental_max_price_inr"),
    buyPriceInr: integer("buy_price_inr"),
    buyMaxPriceInr: integer("buy_max_price_inr"),
    minPriceInr: integer("min_price_inr").notNull(),
    maxPriceInr: integer("max_price_inr").notNull(),
    variantsCount: integer("variants_count").notNull().default(1),
    available: boolean("available").notNull().default(true),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    updatedAtSource: timestamp("updated_at_source", { withTimezone: true }),
    syncedAt: timestamp("synced_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("products_in_collections_all_idx").on(table.inCollectionsAll),
    index("products_featured_pos_idx").on(table.featuredPosition),
    index("products_min_price_idx").on(table.minPriceInr),
    index("products_rental_price_idx").on(table.rentalPriceInr),
    index("products_buy_price_idx").on(table.buyPriceInr),
  ]
);

export const productVariants = pgTable(
  "product_variants",
  {
    id: bigint("id", { mode: "number" }).primaryKey(),
    productId: bigint("product_id", { mode: "number" })
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    mode: text("mode").notNull(), // "rental" | "buy" | "standard"
    color: text("color"),
    sizeLabel: text("size_label"),
    sku: text("sku"),
    priceInr: integer("price_inr").notNull(),
    compareAtPriceInr: integer("compare_at_price_inr"),
    available: boolean("available").notNull().default(true),
    position: integer("position").notNull().default(1),
  },
  (table) => [index("product_variants_product_id_idx").on(table.productId)]
);

export const syncLogs = pgTable("sync_logs", {
  id: serial("id").primaryKey(),
  sourceUrl: text("source_url").notNull(),
  totalProducts: integer("total_products").notNull(),
  storefrontProducts: integer("storefront_products").notNull(),
  durationMs: integer("duration_ms").notNull(),
  status: text("status").notNull(), // "success" | "error"
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const shortlistItems = pgTable(
  "shortlist_items",
  {
    id: serial("id").primaryKey(),
    productId: bigint("product_id", { mode: "number" })
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    variantId: bigint("variant_id", { mode: "number" }).references(
      () => productVariants.id,
      { onDelete: "set null" }
    ),
    selectedMode: text("selected_mode").notNull().default("rental"),
    selectedPriceInr: integer("selected_price_inr").notNull(),
    occasion: text("occasion").notNull().default("Wedding / Festive"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("shortlist_items_product_id_idx").on(table.productId)]
);

export type ProductRow = typeof products.$inferSelect;
export type NewProductRow = typeof products.$inferInsert;
export type ProductVariantRow = typeof productVariants.$inferSelect;
export type NewProductVariantRow = typeof productVariants.$inferInsert;
export type SyncLogRow = typeof syncLogs.$inferSelect;
export type ShortlistItemRow = typeof shortlistItems.$inferSelect;
