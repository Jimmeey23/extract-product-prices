import { NextRequest } from "next/server";
import { getProductByIdOrHandle } from "@/lib/catalog-queries";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = await getProductByIdOrHandle(id);
    if (!product) {
      return Response.json({ error: "Product not found" }, { status: 404 });
    }
    return Response.json({ product });
  } catch (err) {
    console.error("GET /api/products/[id] error:", err);
    return Response.json(
      { error: "Failed to load product details" },
      { status: 500 }
    );
  }
}
