export const STORE_PHONE_DISPLAY = "+91 63564 96735";
export const STORE_PHONE_E164 = "916356496735";

export const STORE_PHONE_2_DISPLAY = "+91 70961 06918";
export const STORE_PHONE_2_E164 = "917096106918";

export function buildWhatsAppSendUrl(options?: { text?: string }): string {
  const params = new URLSearchParams({ phone: STORE_PHONE_2_E164 });
  const text = options?.text?.trim();
  if (text) params.set("text", text);
  return `https://api.whatsapp.com/send?${params.toString()}`;
}

export function buildTelHref(): string {
  return `tel:+${STORE_PHONE_E164}`;
}

export function buildTel2Href(): string {
  return `tel:+${STORE_PHONE_2_E164}`;
}
