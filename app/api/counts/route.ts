import { NextRequest, NextResponse } from "next/server";
import { ENDPOINTS, fetchCount, type CountResult } from "@/lib/odata";
import { getEnvironment } from "@/lib/env";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export type CountsResponse = {
  fetchedAt: string;
  environmentId: string;
  individual: CountResult;
  corporate: CountResult;
  contact: CountResult;
  businessAgreement: CountResult;
  installationPoint: CountResult;
  businessPartnerRelationship: CountResult;
  total: number | null;
};

export async function GET(req: NextRequest) {
  try {
    const envId = req.nextUrl.searchParams.get("env") ?? undefined;
    const environment = getEnvironment(envId);
    const baseUrl = environment.baseUrl;

    const [
      individual,
      corporate,
      contact,
      businessAgreement,
      installationPoint,
      businessPartnerRelationship,
    ] = await Promise.all([
      fetchCount(baseUrl, ENDPOINTS.individual),
      fetchCount(baseUrl, ENDPOINTS.corporate),
      fetchCount(baseUrl, ENDPOINTS.contact),
      fetchCount(baseUrl, ENDPOINTS.businessAgreement),
      fetchCount(baseUrl, ENDPOINTS.installationPoint),
      fetchCount(baseUrl, ENDPOINTS.businessPartnerRelationship),
    ]);

    const total =
      individual.ok && corporate.ok && contact.ok
        ? individual.value + corporate.value + contact.value
        : null;

    const body: CountsResponse = {
      fetchedAt: new Date().toISOString(),
      environmentId: environment.id,
      individual,
      corporate,
      contact,
      businessAgreement,
      installationPoint,
      businessPartnerRelationship,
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
