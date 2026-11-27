import { NextRequest } from "next/server";
import { db } from "@/db";
import { products, shortlistItems } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getShortlistEntries } from "@/lib/catalog-queries";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await getShortlistEntries();
    const totalInr = items.reduce((sum, i) => sum + i.selectedPriceInr, 0);
    return Response.json({
      items,
      totalInr,
      count: items.length,
    });
  } catch (err) {
    console.error("GET /api/shortlist error:", err);
    return Response.json(
      { error: "Failed to load budget shortlist" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      productId?: number;
      variantId?: number | null;
      selectedMode?: "rental" | "buy";
      selectedPriceInr?: number;
      occasion?: string;
      notes?: string | null;
    };

    if (!body.productId || typeof body.productId !== "number") {
      return Response.json(
        { error: "productId (number) is required" },
        { status: 400 }
      );
    }

    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.id, body.productId))
      .limit(1);

    if (!product) {
      return Response.json({ error: "Product not found" }, { status: 404 });
    }

    const requestedMode =
      body.selectedMode === "buy" && product.hasBuy
        ? "buy"
        : body.selectedMode === "rental" && product.hasRental
        ? "rental"
        : product.hasRental
        ? "rental"
        : "buy";

    const computedPrice =
      typeof body.selectedPriceInr === "number" && body.selectedPriceInr > 0
        ? Math.round(body.selectedPriceInr)
        : requestedMode === "rental"
        ? product.rentalPriceInr ?? product.minPriceInr
        : product.buyPriceInr ?? product.minPriceInr;

    const [created] = await db
      .insert(shortlistItems)
      .values({
        productId: product.id,
        variantId: body.variantId ?? null,
        selectedMode: requestedMode,
        selectedPriceInr: computedPrice,
        occasion: (body.occasion || "Wedding / Festive").trim().slice(0, 60),
        notes: body.notes ? body.notes.trim().slice(0, 280) : null,
      })
      .returning();

    const items = await getShortlistEntries();
    const totalInr = items.reduce((sum, i) => sum + i.selectedPriceInr, 0);

    return Response.json(
      {
        created,
        items,
        totalInr,
        count: items.length,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/shortlist error:", err);
    return Response.json(
      { error: "Failed to add outfit to shortlist" },
      { status: 500 }
    );
  }
}
