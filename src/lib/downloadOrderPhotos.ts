import apiClient from "@/utils/axios";

const ORDERS_BASE = "/ecommerce/orders";

export type OrderPhotoItem = {
  file_name: string;
  content_type: string;
  data_base64: string;
};

type OrderProductPhotoListResponse = {
  order_number: string;
  photos: OrderPhotoItem[];
};

export function isMobilePhotoDownloadClient() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(max-width: 1023px)").matches;
}

function sleep(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function triggerBlobDownload(blob: Blob, fileName: string) {
  const objectUrl = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(objectUrl);
}

function blobFromBase64(base64: string, contentType: string) {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: contentType || "image/jpeg" });
}

function ensureUniqueFileName(fileName: string, used: Set<string>) {
  const raw = String(fileName || "photo.jpg").trim() || "photo.jpg";
  const dot = raw.lastIndexOf(".");
  const base = dot > 0 ? raw.slice(0, dot) : raw;
  const ext = dot > 0 ? raw.slice(dot) : ".jpg";

  let candidate = `${base}${ext}`;
  let n = 2;
  while (used.has(candidate.toLowerCase())) {
    candidate = `${base}_${n}${ext}`;
    n += 1;
  }
  used.add(candidate.toLowerCase());
  return candidate;
}

/** Mobile: load photos then download each (not ZIP). No dialog. */
export async function downloadOrderPhotosIndividually(
  orderId: string,
  onProgress?: (done: number, total: number) => void,
) {
  const { data } = await apiClient.get<OrderProductPhotoListResponse>(
    `${ORDERS_BASE}/${orderId}/product-photos`,
    { params: { format: "list" }, timeout: 180000 },
  );

  const photos = data?.photos ?? [];
  if (!photos.length) {
    throw new Error("No product photos available to download.");
  }

  const usedNames = new Set<string>();
  let saved = 0;

  for (let i = 0; i < photos.length; i += 1) {
    const photo = photos[i];
    if (!photo?.data_base64) {
      onProgress?.(i + 1, photos.length);
      continue;
    }

    try {
      const blob = blobFromBase64(
        photo.data_base64,
        photo.content_type || "image/jpeg",
      );
      if (!blob.size) {
        onProgress?.(i + 1, photos.length);
        continue;
      }

      const fileName = ensureUniqueFileName(
        photo.file_name || `photo_${i + 1}.jpg`,
        usedNames,
      );
      triggerBlobDownload(blob, fileName);
      saved += 1;
    } catch {
      // skip
    }

    onProgress?.(i + 1, photos.length);
    if (i < photos.length - 1) {
      await sleep(i === 0 ? 700 : 450);
    }
  }

  if (!saved) {
    throw new Error("No product photos available to download.");
  }
  return saved;
}

/** Desktop: one ZIP. */
export async function downloadOrderPhotosZip(
  orderId: string,
  orderNumber?: string,
) {
  const safeOrderNumber =
    orderNumber?.trim().replace(/[^\w.-]+/g, "_") || orderId;
  const response = await apiClient.get(
    `${ORDERS_BASE}/${orderId}/product-photos`,
    { responseType: "blob", timeout: 180000 },
  );
  const blob = response.data as Blob;
  if (blob.type.includes("json")) {
    const text = await blob.text();
    const parsed = JSON.parse(text) as { message?: string };
    throw new Error(parsed.message || "Unable to download product photos.");
  }
  const disposition = String(response.headers["content-disposition"] || "");
  const match = disposition.match(/filename="?([^"]+)"?/i);
  triggerBlobDownload(
    blob,
    match?.[1] || `order_${safeOrderNumber}_photos.zip`,
  );
}

/** Mobile → each photo. Desktop → ZIP. */
export async function downloadCustomerOrderPhotos(
  orderId: string,
  orderNumber?: string,
  onProgress?: (done: number, total: number) => void,
) {
  if (isMobilePhotoDownloadClient()) {
    return downloadOrderPhotosIndividually(orderId, onProgress);
  }
  await downloadOrderPhotosZip(orderId, orderNumber);
  return 1;
}
