import { NextResponse } from "next/server";
import { getCatalog } from "@/lib/queries";
import { parseCatalogParams } from "@/lib/catalogParams";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const data = await getCatalog(parseCatalogParams(searchParams));
  return NextResponse.json(data);
}
