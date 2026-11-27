import { NextRequest } from "next/server";
import {
  queryAllForExport,
  type CatalogQueryParams,
} from "@/lib/catalog-queries";

export const dynamic = "force-dynamic";

function csvCell(val: string | number | boolean | null | undefined): string {
  const s = val == null ? "" : String(val);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const scopeParam = sp.get("scope");
    const modeParam = sp.get("mode");
    const sortParam = sp.get("sort");
    const minPriceRaw = sp.get("minPrice");
    const maxPriceRaw = sp.get("maxPrice");

    const params: CatalogQueryParams = {
      scope: scopeParam === "all_store" ? "all_store" : "collections_all",
      q: sp.get("q") || undefined,
      category: sp.get("category") || undefined,
      mode:
        modeParam === "rental" || modeParam === "buy" || modeParam === "both"
          ? modeParam
          : "all",
      tier: sp.get("tier") || undefined,
      minPrice:
        minPriceRaw && minPriceRaw.trim() !== "" ? Number(minPriceRaw) : null,
      maxPrice:
        maxPriceRaw && maxPriceRaw.trim() !== "" ? Number(maxPriceRaw) : null,
      sort: (sortParam as CatalogQueryParams["sort"]) || "featured",
    };

    const items = await queryAllForExport(params);

    const header = [
      "Title",
      "Handle",
      "On /collections/all",
      "Categories",
      "Colors",
      "Rental Price Min (INR)",
      "Rental Price Max (INR)",
      "Buy Price Min (INR)",
      "Buy Price Max (INR)",
      "Lowest Price (INR)",
      "Variants Breakdown",
      "Product URL",
    ];

    const rows = items.map((item) => {
      const variantsSummary = item.variants
        .map((v) => `${v.mode.toUpperCase()}: ${v.title} = ₹${v.priceInr}`)
        .join(" | ");
      return [
        item.title,
        item.handle,
        item.inCollectionsAll ? "Yes" : "No",
        (item.categories || []).join("; "),
        (item.colors || []).join("; "),
        item.rentalPriceInr ?? "",
        item.rentalMaxPriceInr ?? "",
        item.buyPriceInr ?? "",
        item.buyMaxPriceInr ?? "",
        item.minPriceInr,
        variantsSummary,
        item.productUrl,
      ]
        .map(csvCell)
        .join(",");
    });

    const csv = "\uFEFF" + [header.map(csvCell).join(","), ...rows].join("\n");

    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="kiki-ishika-agrawal-prices.csv"`,
      },
    });
  } catch (err) {
    console.error("GET /api/products/export error:", err);
    return Response.json(
      { error: "Failed to export CSV" },
      { status: 500 }
    );
  }
}
