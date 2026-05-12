import { env } from "./env";

export type CountResult =
  | { ok: true; value: number; ms: number }
  | { ok: false; error: string; status?: number; ms: number };

export const ENDPOINTS = {
  individual: "/sap/c4c/odata/v1/customer/IndividualCustomerCollection/$count",
  corporate: "/sap/c4c/odata/v1/customer/CorporateAccountCollection/$count",
  contact: "/sap/c4c/odata/v1/contact/ContactCollection/$count",
  businessAgreement:
    "/sap/c4c/odata/v1/contactaccount/UtilitiesBusinessAgreementCollection/$count",
  installationPoint:
    "/sap/c4c/odata/v1/installationpoint/InstallationPointCollection/$count",
  businessPartnerRelationship:
    "/sap/c4c/odata/v1/businesspartnerrelationship/BusinessPartnerRelationshipCollection/$count",
} as const;

export type EndpointKey = keyof typeof ENDPOINTS;

function basicAuthHeader(): string {
  const token = Buffer.from(`${env.SAP_USERNAME}:${env.SAP_PASSWORD}`).toString("base64");
  return `Basic ${token}`;
}

export async function fetchCount(
  baseUrl: string,
  path: string,
): Promise<CountResult> {
  const start = Date.now();
  const url = `${baseUrl}${path}`;
  try {
    const res = await fetch(url, {
      headers: {
        Authorization: basicAuthHeader(),
        Accept: "text/plain",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    const ms = Date.now() - start;
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: `${res.status} ${res.statusText || "request failed"}`,
        ms,
      };
    }
    const text = (await res.text()).trim();
    const n = Number(text);
    if (!Number.isFinite(n)) {
      return { ok: false, error: `non-numeric response: ${text.slice(0, 80)}`, ms };
    }
    return { ok: true, value: n, ms };
  } catch (e) {
    const ms = Date.now() - start;
    const error =
      e instanceof Error
        ? e.name === "TimeoutError"
          ? "request timed out after 20s"
          : e.message
        : "fetch failed";
    return { ok: false, error, ms };
  }
}
