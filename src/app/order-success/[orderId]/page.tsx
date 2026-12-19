import type { Metadata } from "next";
import { OrderSuccessPageContent } from "@/components/checkout/OrderSuccessPageContent";

type OrderSuccessPageProps = {
  params: Promise<{ orderId: string }>;
};

export const metadata: Metadata = {
  title: "Order Confirmed | nilmukh",
  description: "Your nilmukh order has been placed successfully.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function OrderSuccessPage({ params }: OrderSuccessPageProps) {
  const { orderId } = await params;

  return <OrderSuccessPageContent orderId={orderId} />;
}
