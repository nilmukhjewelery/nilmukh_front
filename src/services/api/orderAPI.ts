import httpRequest from "@/services/httpRequest";
import apiClient from "@/utils/axios";
import axios from "axios";
import { downloadCustomerOrderPhotos } from "@/lib/downloadOrderPhotos";
import type {
  CustomerOrderItemsResponse,
  CustomerOrderListResponse,
  CustomerOrderResponse,
} from "@/types/Order";

const ORDERS_BASE = "/ecommerce/orders";

export const listCustomerOrdersAPI = () =>
  httpRequest<CustomerOrderListResponse>({
    method: "GET",
    url: ORDERS_BASE,
  });

export const getCustomerOrderAPI = (orderId: string) =>
  httpRequest<CustomerOrderResponse>({
    method: "GET",
    url: `${ORDERS_BASE}/${orderId}`,
  });

export const listCustomerOrderItemsAPI = (
  orderId: string,
  params?: { limit?: number; offset?: number },
) =>
  httpRequest<CustomerOrderItemsResponse>({
    method: "GET",
    url: `${ORDERS_BASE}/${orderId}/items`,
    params: {
      limit: params?.limit ?? 10,
      offset: params?.offset ?? 0,
    },
  });

export const updateCustomerOrderShippingAddressAPI = (
  orderId: string,
  addressId: string,
) =>
  httpRequest<CustomerOrderResponse & { message?: string }>({
    method: "PUT",
    url: `${ORDERS_BASE}/${orderId}/shipping-address`,
    data: { address_id: addressId },
  });

async function throwBlobApiError(error: unknown, fallback: string): Promise<never> {
  if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
    try {
      const text = await error.response.data.text();
      const parsed = JSON.parse(text) as { message?: string };
      throw new Error(parsed.message || fallback);
    } catch (inner) {
      if (inner instanceof Error && inner.message !== fallback) throw inner;
      throw new Error(fallback);
    }
  }
  throw error instanceof Error ? error : new Error(fallback);
}

async function downloadOrderBlob(
  path: string,
  fallbackFileName: string,
  fallbackMessage: string,
  timeoutMs = 30000,
) {
  try {
    const response = await apiClient.get(path, {
      responseType: "blob",
      timeout: timeoutMs,
    });
    const blob = response.data as Blob;

    if (blob.type.includes("json")) {
      const text = await blob.text();
      const parsed = JSON.parse(text) as { message?: string };
      throw new Error(parsed.message || fallbackMessage);
    }

    const disposition = String(response.headers["content-disposition"] || "");
    const match = disposition.match(/filename="?([^"]+)"?/i);
    const fileName = match?.[1] || fallbackFileName;

    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    await throwBlobApiError(error, fallbackMessage);
  }
}

/** Download payment receipt PDF. */
export async function openCustomerOrderPaymentReceiptAPI(
  orderId: string,
  orderNumber?: string,
) {
  const safeOrderNumber =
    orderNumber?.trim().replace(/[^\w.-]+/g, "_") || orderId;
  await downloadOrderBlob(
    `${ORDERS_BASE}/${orderId}/payment-receipt`,
    `payment_receipt_${safeOrderNumber}.pdf`,
    "Unable to download payment receipt.",
  );
}

/** Download delivered-order invoice PDF (without bunches + discount). */
export async function downloadCustomerOrderInvoiceAPI(
  orderId: string,
  orderNumber?: string,
) {
  const safeOrderNumber =
    orderNumber?.trim().replace(/[^\w.-]+/g, "_") || orderId;
  await downloadOrderBlob(
    `${ORDERS_BASE}/${orderId}/invoice`,
    `invoice_${safeOrderNumber}.pdf`,
    "Unable to download invoice.",
  );
}

export async function downloadCustomerOrderProductPhotosAPI(
  orderId: string,
  orderNumber?: string,
) {
  try {
    return await downloadCustomerOrderPhotos(orderId, orderNumber);
  } catch (error) {
    await throwBlobApiError(error, "Unable to download product photos.");
  }
}
