import type { CustomerOrderItem } from "@/types/Order";

export function formatOrderDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatOrderStatusLabel(status: string) {
  const value = status.trim().toLowerCase().replace(/\s+/g, "_");

  if (value === "delivered" || value === "completed") return "Delivered";
  if (value === "out_for_delivery") return "Shipped";
  if (value === "accept" || value === "processing" || value === "pending") return "Processing";
  if (value === "cancelled" || value === "reject") return "Cancelled";

  return status.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

export function isDeliveredOrderStatus(status?: string | null) {
  const value = String(status || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
  return value === "delivered" || value === "completed";
}

export function isInvoiceDownloadOrderStatus(status?: string | null) {
  const value = String(status || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
  return (
    value === "accept" ||
    value === "accepted" ||
    value === "processing" ||
    value === "pending" ||
    value === "in_progress" ||
    value === "in_process" ||
    value === "shipped" ||
    value === "out_for_delivery" ||
    value === "delivered" ||
    value === "completed"
  );
}

export function isCancelledOrderStatus(status?: string | null) {
  const value = String(status || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
  return value === "cancelled" || value === "reject";
}

/** Processing / Accept — before AWB / ship. */
export function canChangeOrderShippingAddress(order?: {
  status?: string | null;
  dtdc_no?: string | null;
  can_change_shipping_address?: boolean;
} | null) {
  if (!order) return false;
  if (typeof order.can_change_shipping_address === "boolean") {
    return order.can_change_shipping_address;
  }
  if (String(order.dtdc_no || "").trim()) return false;
  const value = String(order.status || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
  return (
    value === "accept" ||
    value === "accepted" ||
    value === "processing" ||
    value === "pending" ||
    value === "in_progress" ||
    value === "in_process"
  );
}

export function isPaidOrder(order: {
  status?: string | null;
  payment_method?: string | null;
  payment_status?: string | null;
  payment_verified?: boolean;
}) {
  if (order.payment_verified === true) return true;

  const paymentStatus = String(order.payment_status || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
  if (paymentStatus === "success" || paymentStatus === "paid") return true;

  if (isCancelledOrderStatus(order.status)) return false;

  const method = String(order.payment_method || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
  return method === "online" || method.includes("razorpay");
}

export function getOrderStatusClass(status: string) {
  const value = status.trim().toLowerCase().replace(/\s+/g, "_");

  if (value === "delivered" || value === "completed") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  if (value === "out_for_delivery") {
    return "border-blue-200 bg-blue-50 text-blue-700";
  }
  if (value === "cancelled" || value === "reject") {
    return "border-red-200 bg-red-50 text-red-700";
  }

  return "border-amber-200 bg-amber-50 text-amber-700";
}

export function formatOrderItemQuantity(item: CustomerOrderItem) {
  const boxes = Number(item.box) || 0;
  const boxQty = Number(item.box_quantity) || 0;

  if (boxes > 0 && boxQty > 0) {
    return `${boxes} box${boxes === 1 ? "" : "es"} × ${boxQty}`;
  }

  const quantity = Number(item.quantity) || 0;
  return `${quantity} pc${quantity === 1 ? "" : "s"}`;
}
