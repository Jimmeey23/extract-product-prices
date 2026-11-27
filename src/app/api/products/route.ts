import { NextRequest } from "next/server";
import { queryCatalog, type CatalogQueryParams } from "@/lib/catalog-queries";

export const dynamic = "force-dynamic";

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
      page: Number(sp.get("page") || "1"),
      limit: Number(sp.get("limit") || "24"),
    };

    const result = await queryCatalog(params);
    return Response.json(result);
  } catch (err) {
    console.error("GET /api/products error:", err);
    return Response.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to query product catalog",
      },
      { status: 500 }
    );
  }
}
