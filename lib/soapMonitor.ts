import { env } from "./env";

export type MessageCounts = {
  applicationError: number;
  systemError: number;
  success: number;
  waiting: number;
  cancelled: number;
};

export type MessageMonitorResult =
  | { ok: true; counts: MessageCounts; date: string; ms: number }
  | { ok: false; error: string; ms: number };

const PATH = "/sap/bc/srt/scs/sap/codquerywebservicemonitorforso";

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function buildBody(date: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:glob="http://sap.com/xi/SAPGlobal20/Global">
  <soapenv:Header/>
  <soapenv:Body>
    <glob:CODSolutionManagerMessageRequestMessageType>
      <CODWSMQueryRequest>
        <SelectionByExecutionDate>
          <InclusionExclusionCode>I</InclusionExclusionCode>
          <IntervalBoundaryDate>7</IntervalBoundaryDate>
          <FromDate>${date}</FromDate>
          <ToDate>${date}</ToDate>
        </SelectionByExecutionDate>
      </CODWSMQueryRequest>
    </glob:CODSolutionManagerMessageRequestMessageType>
  </soapenv:Body>
</soapenv:Envelope>`;
}

function extractInt(xml: string, tag: string): number | null {
  const re = new RegExp(`<(?:[\\w-]+:)?${tag}>([^<]+)<\\/(?:[\\w-]+:)?${tag}>`);
  const m = xml.match(re);
  if (!m) return null;
  const n = Number(m[1].trim());
  return Number.isFinite(n) ? n : null;
}

export async function fetchMessageMonitor(
  baseUrl: string,
  dateOverride?: string,
): Promise<MessageMonitorResult> {
  const start = Date.now();
  const date =
    dateOverride && /^\d{4}-\d{2}-\d{2}$/.test(dateOverride)
      ? dateOverride
      : todayISO();
  const url = `${baseUrl}${PATH}`;
  const auth = Buffer.from(`${env.WSM_USERNAME}:${env.WSM_PASSWORD}`).toString(
    "base64",
  );
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "text/xml; charset=UTF-8",
        SOAPAction: "",
        Accept: "text/xml",
      },
      body: buildBody(date),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    const ms = Date.now() - start;
    const text = await res.text();
    if (!res.ok) {
      const fault = text.match(/<faultstring[^>]*>([^<]+)<\/faultstring>/i)?.[1];
      return {
        ok: false,
        error: fault ?? `${res.status} ${res.statusText || "request failed"}`,
        ms,
      };
    }
    if (!/<(?:[\w-]+:)?CODWSMSummaryResponse>/i.test(text)) {
      const fault = text.match(/<faultstring[^>]*>([^<]+)<\/faultstring>/i)?.[1];
      return { ok: false, error: fault ?? "no summary in response", ms };
    }
    const counts: MessageCounts = {
      applicationError: extractInt(text, "ApplicationErrorCount") ?? 0,
      systemError: extractInt(text, "SystemErrorCount") ?? 0,
      success: extractInt(text, "SuccessMessageCount") ?? 0,
      waiting: extractInt(text, "WaitingMessageCount") ?? 0,
      cancelled: extractInt(text, "CancelledMessageCount") ?? 0,
    };
    return { ok: true, counts, date, ms };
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
