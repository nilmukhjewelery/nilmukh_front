import { OrderDetailPageContent } from "@/components/account/OrderDetailPageContent";

type OrderDetailPageProps = {
  params: Promise<{ orderId: string }>;
};

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const { orderId } = await params;

  return <OrderDetailPageContent orderId={orderId} />;
}
