import axios from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  checkMobileAPI,
  completeRegistrationAPI,
  getCustomerProfileAPI,
  loginWithPasswordAPI,
  logoutCustomerAPI,
  quickContinueAPI,
  resetPasswordAPI,
  sendLoginOtpAPI,
  sendRegisterOtpAPI,
  sendResetOtpAPI,
  updateCustomerProfileAPI,
  verifyLoginOtpAPI,
  verifyRegisterOtpAPI,
  verifyResetOtpAPI,
} from "@/services/api/ecommerceAuthAPI";
import { requireStoreId } from "@/lib/storeConfig";

export const authKeys = {
  all: ["ecommerce-auth"] as const,
  profile: () => [...authKeys.all, "profile"] as const,
};

function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string" && message) return message;
    if (error.message) return error.message;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function useCheckMobile() {
  const storeId = requireStoreId();

  return useMutation({
    mutationFn: (phoneNumber: string) => checkMobileAPI(storeId, phoneNumber),
  });
}

export function useLoginWithPassword() {
  const storeId = requireStoreId();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      phoneNumber,
      password,
    }: {
      phoneNumber: string;
      password: string;
    }) => loginWithPasswordAPI(storeId, phoneNumber, password),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.profile() });
    },
  });
}

export function useQuickContinue() {
  const storeId = requireStoreId();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      phoneNumber,
      name,
    }: {
      phoneNumber: string;
      name: string;
    }) => quickContinueAPI(storeId, phoneNumber, name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.profile() });
    },
  });
}

export function useSendLoginOtp() {
  const storeId = requireStoreId();

  return useMutation({
    mutationFn: (phoneNumber: string) => sendLoginOtpAPI(storeId, phoneNumber),
  });
}

export function useSendRegisterOtp() {
  const storeId = requireStoreId();

  return useMutation({
    mutationFn: (phoneNumber: string) => sendRegisterOtpAPI(storeId, phoneNumber),
  });
}

export function useVerifyLoginOtp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      verificationToken,
      code,
    }: {
      verificationToken: string;
      code: string;
    }) => verifyLoginOtpAPI(verificationToken, code),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.profile() });
    },
  });
}

export function useVerifyRegisterOtp() {
  return useMutation({
    mutationFn: ({
      verificationToken,
      code,
    }: {
      verificationToken: string;
      code: string;
    }) => verifyRegisterOtpAPI(verificationToken, code),
  });
}

export function useCompleteRegistration() {
  const storeId = requireStoreId();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      phoneNumber,
      name,
      address = "",
      password,
    }: {
      phoneNumber: string;
      name: string;
      address?: string;
      password?: string;
    }) =>
      completeRegistrationAPI(storeId, phoneNumber, name, address, password),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.profile() });
    },
  });
}

export function useSendResetOtp() {
  const storeId = requireStoreId();

  return useMutation({
    mutationFn: (phoneNumber: string) => sendResetOtpAPI(storeId, phoneNumber),
  });
}

export function useVerifyResetOtp() {
  return useMutation({
    mutationFn: ({
      verificationToken,
      code,
    }: {
      verificationToken: string;
      code: string;
    }) => verifyResetOtpAPI(verificationToken, code),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: ({
      resetToken,
      password,
    }: {
      resetToken: string;
      password: string;
    }) => resetPasswordAPI(resetToken, password),
  });
}

export function useGetCustomerProfile(enabled = true) {
  return useQuery({
    queryKey: authKeys.profile(),
    queryFn: getCustomerProfileAPI,
    enabled,
    retry: false,
  });
}

export function useUpdateCustomerProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ name, address }: { name: string; address: string }) =>
      updateCustomerProfileAPI(name, address),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.profile() });
    },
  });
}

export function useLogoutCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutCustomerAPI,
    onSettled: () => {
      queryClient.removeQueries({ queryKey: authKeys.profile() });
    },
  });
}

export { getApiErrorMessage };
