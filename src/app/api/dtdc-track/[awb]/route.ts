import { NextResponse } from "next/server";
import { fetchDtdcTracking, normalizeDtdcAwb } from "@/lib/dtdcTracking";

type RouteContext = {
  params: Promise<{ awb: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { awb: rawAwb } = await context.params;
  const awb = normalizeDtdcAwb(decodeURIComponent(rawAwb || ""));

  if (!awb) {
    return NextResponse.json(
      { success: false, message: "Tracking number is required." },
      { status: 400 },
    );
  }

  const result = await fetchDtdcTracking(awb);
  return NextResponse.json(result, {
    status: result.success ? 200 : 404,
  });
}
