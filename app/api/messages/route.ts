import { NextRequest, NextResponse } from "next/server";
import {
  fetchMessageMonitor,
  type MessageMonitorResult,
} from "@/lib/soapMonitor";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export type MessagesResponse = {
  fetchedAt: string;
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
  const result = await fetchMessageMonitor(date);
  const body: MessagesResponse = {
    fetchedAt: new Date().toISOString(),
    result,
  };
  return NextResponse.json(body, {
    headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
  });
}
