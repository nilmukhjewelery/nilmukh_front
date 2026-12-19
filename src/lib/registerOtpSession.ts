import { getSafeRedirectPath } from "@/lib/authRedirect";

const REGISTER_OTP_SESSION_KEY = "celestia-register-otp";

export type RegisterOtpSession = {
  mobile: string;
  verificationToken: string;
  redirect?: string;
};

export function saveRegisterOtpSession(session: RegisterOtpSession) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(REGISTER_OTP_SESSION_KEY, JSON.stringify(session));
}

export function readRegisterOtpSession(mobile?: string): RegisterOtpSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(REGISTER_OTP_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RegisterOtpSession;
    if (!parsed?.mobile || !parsed?.verificationToken) return null;
    if (mobile && parsed.mobile !== mobile) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearRegisterOtpSession() {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(REGISTER_OTP_SESSION_KEY);
}

export function buildRegisterUrl(mobile: string, redirectTo?: string): string {
  const params = new URLSearchParams({ mobile, step: "otp" });
  const safeRedirect = getSafeRedirectPath(redirectTo, "/checkout");
  if (safeRedirect) {
    params.set("redirect", safeRedirect);
  }
  return `/account/register?${params.toString()}`;
}
