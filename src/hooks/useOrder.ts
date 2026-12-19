import axios from "axios";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getCustomerOrderAPI,
  listCustomerOrderItemsAPI,
  listCustomerOrdersAPI,
  updateCustomerOrderShippingAddressAPI,
} from "@/services/api/orderAPI";

const ORDER_ITEMS_PAGE_LIMIT = 10;

export const orderKeys = {
  all: ["orders"] as const,
  list: () => [...orderKeys.all, "list"] as const,
  detail: (orderId: string) => [...orderKeys.all, "detail", orderId] as const,
  items: (orderId: string) => [...orderKeys.all, "items", orderId] as const,
};

export function getOrderErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string" && message) return message;
    if (error.message) return error.message;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function useGetCustomerOrders(enabled = true) {
  return useQuery({
    queryKey: orderKeys.list(),
    queryFn: async () => {
      const response = await listCustomerOrdersAPI();
      return response.orders;
    },
    enabled,
  });
}

export function useGetCustomerOrder(orderId: string, enabled = true) {
  return useQuery({
    queryKey: orderKeys.detail(orderId),
    queryFn: async () => {
      const response = await getCustomerOrderAPI(orderId);
      return response.order;
    },
    enabled: enabled && !!orderId,
  });
}

export function useGetCustomerOrderItems(orderId: string, enabled = true) {
  return useInfiniteQuery({
    queryKey: orderKeys.items(orderId),
    queryFn: async ({ pageParam }: { pageParam: number }) => {
      const response = await listCustomerOrderItemsAPI(orderId, {
        limit: ORDER_ITEMS_PAGE_LIMIT,
        offset: pageParam,
      });
      return {
        items: response.items,
        offset: pageParam,
        limit: ORDER_ITEMS_PAGE_LIMIT,
      };
    },
    getNextPageParam: (lastPage) => {
      if (lastPage.items.length < lastPage.limit) return undefined;
      return lastPage.offset + lastPage.items.length;
    },
    initialPageParam: 0,
    enabled: enabled && !!orderId,
  });
}

export function useUpdateCustomerOrderShippingAddress(orderId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (addressId: string) =>
      updateCustomerOrderShippingAddressAPI(orderId, addressId),
    onSuccess: (response) => {
      if (response.order) {
        queryClient.setQueryData(orderKeys.detail(orderId), response.order);
      }
      void queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderId) });
      void queryClient.invalidateQueries({ queryKey: orderKeys.list() });
    },
  });
}
