import { NextRequest, NextResponse } from "next/server";
import {
  fetchMessageMonitor,
  type MessageMonitorResult,
} from "@/lib/soapMonitor";
import { getEnvironment } from "@/lib/env";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export type MessagesResponse = {
  fetchedAt: string;
  environmentId: string;
  result: MessageMonitorResult;
};

export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get("date") ?? undefined;
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json(
      { error: "invalid date format, expected YYYY-MM-DD" },
      { status: 400 },
    );
  }
  const envId = req.nextUrl.searchParams.get("env") ?? undefined;
  const environment = getEnvironment(envId);
  const result = await fetchMessageMonitor(environment.baseUrl, date);
  const body: MessagesResponse = {
    fetchedAt: new Date().toISOString(),
    environmentId: environment.id,
    result,
  };
  return NextResponse.json(body, {
    headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
  });
}
