import { NextRequest } from "next/server";
import { db } from "@/db";
import { products, shortlistItems } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getShortlistEntries } from "@/lib/catalog-queries";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const itemId = Number(id);
    if (!Number.isInteger(itemId) || itemId <= 0) {
      return Response.json({ error: "Invalid shortlist ID" }, { status: 400 });
    }

    const [existing] = await db
      .select()
      .from(shortlistItems)
      .where(eq(shortlistItems.id, itemId))
      .limit(1);

    if (!existing) {
      return Response.json({ error: "Shortlist item not found" }, { status: 404 });
    }

    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.id, existing.productId))
      .limit(1);

    const body = (await req.json()) as {
      selectedMode?: "rental" | "buy";
      selectedPriceInr?: number;
      occasion?: string;
      notes?: string | null;
    };

    const nextMode =
      body.selectedMode === "rental" || body.selectedMode === "buy"
        ? body.selectedMode
        : existing.selectedMode;

    let nextPrice = existing.selectedPriceInr;
    if (typeof body.selectedPriceInr === "number" && body.selectedPriceInr > 0) {
      nextPrice = Math.round(body.selectedPriceInr);
    } else if (body.selectedMode && product) {
      nextPrice =
        nextMode === "rental"
          ? product.rentalPriceInr ?? product.minPriceInr
          : product.buyPriceInr ?? product.minPriceInr;
    }

    await db
      .update(shortlistItems)
      .set({
        selectedMode: nextMode,
        selectedPriceInr: nextPrice,
        occasion:
          typeof body.occasion === "string" && body.occasion.trim()
            ? body.occasion.trim().slice(0, 60)
            : existing.occasion,
        notes:
          body.notes !== undefined
            ? body.notes
              ? body.notes.trim().slice(0, 280)
              : null
            : existing.notes,
      })
      .where(eq(shortlistItems.id, itemId));

    const items = await getShortlistEntries();
    const totalInr = items.reduce((sum, i) => sum + i.selectedPriceInr, 0);

    return Response.json({ items, totalInr, count: items.length });
  } catch (err) {
    console.error("PATCH /api/shortlist/[id] error:", err);
    return Response.json(
      { error: "Failed to update shortlist item" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const itemId = Number(id);
    if (!Number.isInteger(itemId) || itemId <= 0) {
      return Response.json({ error: "Invalid shortlist ID" }, { status: 400 });
    }

    await db.delete(shortlistItems).where(eq(shortlistItems.id, itemId));
    const items = await getShortlistEntries();
    const totalInr = items.reduce((sum, i) => sum + i.selectedPriceInr, 0);

    return Response.json({ items, totalInr, count: items.length });
  } catch (err) {
    console.error("DELETE /api/shortlist/[id] error:", err);
    return Response.json(
      { error: "Failed to remove shortlist item" },
      { status: 500 }
    );
  }
}
