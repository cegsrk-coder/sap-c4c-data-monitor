import { NextResponse } from "next/server";
import { ENDPOINTS, fetchCount, type CountResult } from "@/lib/odata";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export type CountsResponse = {
  fetchedAt: string;
  individual: CountResult;
  corporate: CountResult;
  contact: CountResult;
  businessAgreement: CountResult;
  total: number | null;
};

export async function GET() {
  try {
    const [individual, corporate, contact, businessAgreement] = await Promise.all([
      fetchCount(ENDPOINTS.individual),
      fetchCount(ENDPOINTS.corporate),
      fetchCount(ENDPOINTS.contact),
      fetchCount(ENDPOINTS.businessAgreement),
    ]);

    const total =
      individual.ok && corporate.ok && contact.ok
        ? individual.value + corporate.value + contact.value
        : null;

    const body: CountsResponse = {
      fetchedAt: new Date().toISOString(),
      individual,
      corporate,
      contact,
      businessAgreement,
      total,
    };

    return NextResponse.json(body, {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
