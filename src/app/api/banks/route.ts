import { NextResponse } from "next/server";
import { INDIAN_BANKS } from "@/lib/constants";

export async function GET() {
  return NextResponse.json({
    success: true,
    data: INDIAN_BANKS.map((b) => ({
      name: b.name,
      slug: b.slug,
      domain: b.domain,
    })),
  });
}
