export const STORE_ID = process.env.NEXT_PUBLIC_STORE_ID ?? "";

export function requireStoreId(): string {
  if (!STORE_ID) {
    throw new Error("NEXT_PUBLIC_STORE_ID is not configured");
  }
  return STORE_ID;
}
