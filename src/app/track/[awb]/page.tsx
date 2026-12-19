import type { Metadata } from "next";
import { TrackShipmentPageContent } from "@/components/tracking/TrackShipmentPageContent";

type TrackPageProps = {
  params: Promise<{ awb: string }>;
  searchParams: Promise<{ orderId?: string }>;
};

export async function generateMetadata({
  params,
}: TrackPageProps): Promise<Metadata> {
  const { awb } = await params;
  const trackingNo = decodeURIComponent(awb || "").trim();

  return {
    title: trackingNo
      ? `Track ${trackingNo} | nilmukh`
      : "Track Shipment | nilmukh",
    description: "Track your nilmukh shipment with DTDC.",
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function TrackShipmentPage({
  params,
  searchParams,
}: TrackPageProps) {
  const { awb } = await params;
  const { orderId } = await searchParams;

  return (
    <TrackShipmentPageContent
      awb={decodeURIComponent(awb || "")}
      orderId={orderId ?? null}
    />
  );
}
