import httpRequest from "@/services/httpRequest";
import { clearInfluencerCode, readInfluencerCode } from "@/lib/influencerCode";
import type {
  CheckMobileResponse,
  CompleteRegistrationResponse,
  CustomerProfileResponse,
  QuickContinueResponse,
  LoginWithPasswordResponse,
  ResetPasswordResponse,
  SendOtpResponse,
  VerifyLoginOtpResponse,
  VerifyRegisterOtpResponse,
  VerifyResetOtpResponse,
} from "@/types/Auth";

const API_BASE = "/ecommerce/auth";

function withInfluencerCode<T extends Record<string, unknown>>(data: T) {
  const influencerCode = readInfluencerCode();
  if (!influencerCode) return data;
  return { ...data, influencer_code: influencerCode };
}

function clearInfluencerCodeIfLinked(response?: {
  influencer?: { attached?: boolean; already_linked?: boolean } | null;
} | null) {
  if (response?.influencer?.attached || response?.influencer?.already_linked) {
    clearInfluencerCode();
  }
}

export const checkMobileAPI = (storeId: string, phoneNumber: string) =>
  httpRequest<CheckMobileResponse>({
    method: "POST",
    url: `${API_BASE}/check-mobile`,
    data: {
      store_id: storeId,
      phone_number: phoneNumber,
    },
  });

export const loginWithPasswordAPI = (
  storeId: string,
  phoneNumber: string,
  password: string,
) =>
  httpRequest<LoginWithPasswordResponse>({
    method: "POST",
    url: `${API_BASE}/login`,
    data: withInfluencerCode({
      store_id: storeId,
      phone_number: phoneNumber,
      password,
    }),
  }).then((response) => {
    clearInfluencerCodeIfLinked(response);
    return response;
  });

export const completeRegistrationAPI = (
  storeId: string,
  phoneNumber: string,
  name: string,
  address = "",
  password?: string,
) =>
  httpRequest<CompleteRegistrationResponse>({
    method: "POST",
    url: `${API_BASE}/register`,
    data: withInfluencerCode({
      store_id: storeId,
      phone_number: phoneNumber,
      name,
      address,
      ...(password ? { password } : {}),
    }),
  }).then((response) => {
    clearInfluencerCodeIfLinked(response);
    return response;
  });

export const quickContinueAPI = (
  storeId: string,
  phoneNumber: string,
  name: string,
) =>
  httpRequest<QuickContinueResponse>({
    method: "POST",
    url: `${API_BASE}/quick-continue`,
    data: withInfluencerCode({
      store_id: storeId,
      phone_number: phoneNumber,
      name,
    }),
  }).then((response) => {
    clearInfluencerCodeIfLinked(response);
    return response;
  });

export const sendLoginOtpAPI = (storeId: string, phoneNumber: string) =>
  httpRequest<SendOtpResponse>({
    method: "POST",
    url: `${API_BASE}/send-otp`,
    data: {
      store_id: storeId,
      phone_number: phoneNumber,
      purpose: "login",
    },
  });

export const sendRegisterOtpAPI = (storeId: string, phoneNumber: string) =>
  httpRequest<SendOtpResponse>({
    method: "POST",
    url: `${API_BASE}/send-otp`,
    data: {
      store_id: storeId,
      phone_number: phoneNumber,
      purpose: "register",
    },
  });

export const verifyLoginOtpAPI = (verificationToken: string, code: string) =>
  httpRequest<VerifyLoginOtpResponse>({
    method: "POST",
    url: `${API_BASE}/verify-otp`,
    data: withInfluencerCode({
      verification_token: verificationToken,
      code,
    }),
  }).then((response) => {
    clearInfluencerCodeIfLinked(response);
    return response;
  });

export const verifyRegisterOtpAPI = (verificationToken: string, code: string) =>
  httpRequest<VerifyRegisterOtpResponse>({
    method: "POST",
    url: `${API_BASE}/verify-otp`,
    data: {
      verification_token: verificationToken,
      code,
    },
  });

export const sendResetOtpAPI = (storeId: string, phoneNumber: string) =>
  httpRequest<SendOtpResponse>({
    method: "POST",
    url: `${API_BASE}/send-otp`,
    data: {
      store_id: storeId,
      phone_number: phoneNumber,
      purpose: "reset_password",
    },
  });

export const verifyResetOtpAPI = (verificationToken: string, code: string) =>
  httpRequest<VerifyResetOtpResponse>({
    method: "POST",
    url: `${API_BASE}/verify-otp`,
    data: {
      verification_token: verificationToken,
      code,
    },
  });

export const resetPasswordAPI = (resetToken: string, password: string) =>
  httpRequest<ResetPasswordResponse>({
    method: "POST",
    url: `${API_BASE}/reset-password`,
    data: {
      reset_token: resetToken,
      password,
    },
  });

export const getCustomerProfileAPI = () =>
  httpRequest<CustomerProfileResponse>({
    method: "GET",
    url: `${API_BASE}/me`,
  });

export const updateCustomerProfileAPI = (name: string, address: string) =>
  httpRequest<CustomerProfileResponse>({
    method: "PATCH",
    url: `${API_BASE}/profile`,
    data: {
      name,
      address,
    },
  });

export const logoutCustomerAPI = () =>
  httpRequest<void>({
    method: "POST",
    url: `${API_BASE}/logout`,
  });
