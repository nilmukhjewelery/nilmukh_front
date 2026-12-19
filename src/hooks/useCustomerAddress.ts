import axios from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createCustomerAddressAPI,
  listCustomerAddressesAPI,
  listMyAddressesAPI,
  updateCustomerAddressAPI,
} from "@/services/api/customerAddressAPI";
import type {
  CreateCustomerAddressPayload,
  UpdateCustomerAddressPayload,
} from "@/types/CustomerAddress";

export const customerAddressKeys = {
  all: ["customer-addresses"] as const,
  list: (partyId: string) => [...customerAddressKeys.all, "list", partyId] as const,
};

export function getCustomerAddressErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string" && message) return message;
    if (error.message) return error.message;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function useGetMyAddresses(enabled = true) {
  return useQuery({
    queryKey: [...customerAddressKeys.all, "my"] as const,
    queryFn: async () => {
      const response = await listMyAddressesAPI();
      return response.addresses;
    },
    enabled,
  });
}

export function useGetCustomerAddresses(partyId?: string, enabled = true) {
  return useQuery({
    queryKey: customerAddressKeys.list(partyId ?? ""),
    queryFn: async () => {
      const response = await listCustomerAddressesAPI(partyId!);
      return response.addresses;
    },
    enabled: enabled && !!partyId,
  });
}

export function useCreateCustomerAddress(partyId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateCustomerAddressPayload) => {
      if (!partyId) {
        throw new Error("Customer party is required.");
      }
      return createCustomerAddressAPI(partyId, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerAddressKeys.all });
      if (partyId) {
        queryClient.invalidateQueries({ queryKey: customerAddressKeys.list(partyId) });
      }
    },
  });
}

export function useUpdateCustomerAddress(partyId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      addressId,
      payload,
    }: {
      addressId: string;
      payload: UpdateCustomerAddressPayload;
    }) => {
      if (!partyId) {
        throw new Error("Customer party is required.");
      }
      return updateCustomerAddressAPI(partyId, addressId, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerAddressKeys.all });
      if (partyId) {
        queryClient.invalidateQueries({ queryKey: customerAddressKeys.list(partyId) });
      }
    },
  });
}
