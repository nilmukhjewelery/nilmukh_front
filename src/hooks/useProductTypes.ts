import { useQuery } from "@tanstack/react-query";
import { listEcommerceProductTypesAPI } from "@/services/api/productTypeAPI";
import { requireStoreId } from "@/lib/storeConfig";

export const productTypesKeys = {
  all: ["product-types"] as const,
  byStore: (storeId: string) => [...productTypesKeys.all, storeId] as const,
};

export function useGetProductTypes(options?: { enabled?: boolean }) {
  const storeId = requireStoreId();

  return useQuery({
    queryKey: productTypesKeys.byStore(storeId),
    queryFn: async () => {
      const res = await listEcommerceProductTypesAPI(storeId);
      return res.types ?? [];
    },
    enabled: !!storeId && (options?.enabled ?? true),
    staleTime: 5 * 60 * 1000,
  });
}
