"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { AuthCardLayout } from "@/components/account/AuthCardLayout";
import { AuthFormField } from "@/components/account/AuthFormField";
import { OtpInput } from "@/components/account/OtpInput";
import { Button } from "@/components/ui/button";
import {
  getApiErrorMessage,
  useCheckMobile,
  useLoginWithPassword,
  useSendLoginOtp,
  useVerifyLoginOtp,
} from "@/hooks/useEcommerceAuth";
import { loginSchema, registerMobileSchema } from "@/schema/validation/auth";
import { useAuth } from "@/provider/AuthProvider";
import { formatMobileDisplay, normalizeMobile } from "@/lib/phoneUtils";
import { getSafeRedirectPath } from "@/lib/authRedirect";
import { trackLogin } from "@/lib/analytics";

const NO_ACCOUNT_MESSAGE =
  "Don’t have an account, Create one to get started.";

type LoginMode = "password" | "otp";
type OtpStep = "mobile" | "verify";

function LoginPageContentInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setSession, isAuthenticated, hydrated } = useAuth();
  const checkMobileMutation = useCheckMobile();
  const loginMutation = useLoginWithPassword();
  const sendOtpMutation = useSendLoginOtp();
  const verifyOtpMutation = useVerifyLoginOtp();

  const [mode, setMode] = useState<LoginMode>("password");
  const [otpStep, setOtpStep] = useState<OtpStep>("mobile");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [verificationToken, setVerificationToken] = useState("");
  const [resendIn, setResendIn] = useState(0);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const redirectTo = getSafeRedirectPath(
    searchParams?.get("redirect") ?? searchParams?.get("next"),
  );

  useEffect(() => {
    if (searchParams?.get("reset") === "1") {
      setSuccessMessage(
        "Password reset successfully. Please login with your new password.",
      );
    }
  }, [searchParams]);

  useEffect(() => {
    if (hydrated && isAuthenticated) {
      router.replace(redirectTo);
    }
  }, [hydrated, isAuthenticated, redirectTo, router]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = window.setTimeout(() => setResendIn((v) => v - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendIn]);

  if (hydrated && isAuthenticated) {
    return null;
  }

  const switchMode = (next: LoginMode) => {
    setMode(next);
    setOtpStep("mobile");
    setOtp("");
    setVerificationToken("");
    setPassword("");
    setError("");
    setSuccessMessage("");
    setResendIn(0);
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    const parsed = loginSchema.safeParse({ mobile, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please fill all fields.");
      return;
    }

    const normalizedMobile = parsed.data.mobile;

    try {
      const checkResult = await checkMobileMutation.mutateAsync(normalizedMobile);

      if (!checkResult.is_registered) {
        setError(NO_ACCOUNT_MESSAGE);
        toast.error(NO_ACCOUNT_MESSAGE);
        return;
      }

      const result = await loginMutation.mutateAsync({
        phoneNumber: normalizedMobile,
        password: parsed.data.password,
      });

      await setSession(result.token, result.customer);
      trackLogin("password");
      router.push(redirectTo);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to login."));
    }
  };

  const sendLoginOtp = async (phoneNumber: string) => {
    const result = await sendOtpMutation.mutateAsync(phoneNumber);
    setVerificationToken(result.verification_token);
    setResendIn(30);
    return result;
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    const parsed = registerMobileSchema.safeParse({ mobile });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid mobile number.");
      return;
    }

    try {
      const checkResult = await checkMobileMutation.mutateAsync(parsed.data.mobile);
      if (!checkResult.is_registered) {
        setError(NO_ACCOUNT_MESSAGE);
        toast.error(NO_ACCOUNT_MESSAGE);
        return;
      }

      await sendLoginOtp(parsed.data.mobile);
      setMobile(parsed.data.mobile);
      setOtpStep("verify");
      setSuccessMessage(`OTP sent to ${formatMobileDisplay(parsed.data.mobile)}.`);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to send OTP."));
    }
  };

  const handleResendOtp = async () => {
    if (resendIn > 0 || sendOtpMutation.isPending) return;
    setError("");
    try {
      await sendLoginOtp(mobile);
      setSuccessMessage(`OTP re-sent to ${formatMobileDisplay(mobile)}.`);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to resend OTP."));
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (otp.length !== 6) {
      setError("Please enter the 6-digit OTP.");
      return;
    }

    try {
      const result = await verifyOtpMutation.mutateAsync({
        verificationToken,
        code: otp,
      });
      await setSession(result.token, result.customer);
      trackLogin("otp");
      router.push(redirectTo);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Invalid OTP. Please try again."));
    }
  };

  const isPasswordLoading =
    checkMobileMutation.isPending || loginMutation.isPending;
  const isOtpLoading =
    checkMobileMutation.isPending
    || sendOtpMutation.isPending
    || verifyOtpMutation.isPending;

  return (
    <AuthCardLayout
      title="Welcome Back"
      subtitle={
        mode === "password"
          ? "Login with your mobile number and password."
          : otpStep === "mobile"
            ? "Enter your registered mobile number to receive an OTP."
            : `Enter the 6-digit OTP sent to ${formatMobileDisplay(mobile)}.`
      }
      footer={
        <p>
          New to Celestia?{" "}
          <Link 
prefetch={false} 
            href={
              redirectTo !== "/account/profile"
                ? `/account/register?redirect=${encodeURIComponent(redirectTo)}`
                : "/account/register"
            }
            className="font-medium text-eyoliz-gold-dark underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </p>
      }
    >
      {successMessage ? (
        <p className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {successMessage}
        </p>
      ) : null}

      {mode === "password" ? (
        <form onSubmit={handlePasswordLogin} className="space-y-5">
          <div className="space-y-4">
            <AuthFormField
              label="Mobile Number"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="10-digit mobile number"
              value={mobile}
              onChange={(e) => setMobile(normalizeMobile(e.target.value))}
              maxLength={10}
            />

            <div className="space-y-1.5">
              <AuthFormField
                label="Password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <div className="flex justify-end">
                <Link 
prefetch={false} 
                  href="/account/forgot-password"
                  className="text-xs font-medium text-eyoliz-gold-dark underline-offset-4 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
            </div>
          </div>

          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <Button
            type="submit"
            disabled={isPasswordLoading}
            className="eyoliz-btn-gold h-12 w-full rounded-full text-xs font-medium tracking-[0.18em] uppercase"
          >
            {isPasswordLoading ? "Signing in…" : "Login"}
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-eyoliz-beige/80" />
            </div>
            <div className="relative flex justify-center text-[10px] tracking-[0.16em] text-eyoliz-black/40 uppercase">
              <span className="bg-eyoliz-white px-3">or</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => switchMode("otp")}
            className="h-12 w-full rounded-full border-eyoliz-gold/45 text-xs font-medium tracking-[0.18em] uppercase hover:bg-eyoliz-champagne/50"
          >
            Login with OTP
          </Button>
        </form>
      ) : null}

      {mode === "otp" && otpStep === "mobile" ? (
        <form onSubmit={handleSendOtp} className="space-y-5">
          <AuthFormField
            label="Mobile Number"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="10-digit mobile number"
            value={mobile}
            onChange={(e) => setMobile(normalizeMobile(e.target.value))}
            maxLength={10}
            hint="We will send a 6-digit OTP to this number"
          />

          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <Button
            type="submit"
            disabled={isOtpLoading}
            className="eyoliz-btn-gold h-12 w-full rounded-full text-xs font-medium tracking-[0.18em] uppercase"
          >
            {sendOtpMutation.isPending || checkMobileMutation.isPending
              ? "Sending OTP…"
              : "Send OTP"}
          </Button>

          <button
            type="button"
            onClick={() => switchMode("password")}
            className="w-full text-center text-xs font-medium text-eyoliz-gold-dark underline-offset-4 hover:underline"
          >
            Login with password instead
          </button>
        </form>
      ) : null}

      {mode === "otp" && otpStep === "verify" ? (
        <form onSubmit={handleVerifyOtp} className="space-y-5">
          <OtpInput
            value={otp}
            onChange={setOtp}
            autoFocus
            disabled={isOtpLoading}
            hint={
              <div className="flex items-center justify-between text-xs text-eyoliz-black/50">
                <button
                  type="button"
                  onClick={() => {
                    setOtpStep("mobile");
                    setOtp("");
                    setVerificationToken("");
                    setError("");
                    setSuccessMessage("");
                  }}
                  className="font-medium text-eyoliz-gold-dark underline-offset-4 hover:underline"
                >
                  Change number
                </button>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendIn > 0 || sendOtpMutation.isPending}
                  className="font-medium text-eyoliz-gold-dark underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:opacity-50 disabled:no-underline"
                >
                  {resendIn > 0 ? `Resend OTP in ${resendIn}s` : "Resend OTP"}
                </button>
              </div>
            }
          />

          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <Button
            type="submit"
            disabled={isOtpLoading || otp.length !== 6}
            className="eyoliz-btn-gold h-12 w-full rounded-full text-xs font-medium tracking-[0.18em] uppercase"
          >
            {verifyOtpMutation.isPending ? "Verifying…" : "Verify & Login"}
          </Button>

          <button
            type="button"
            onClick={() => switchMode("password")}
            className="w-full text-center text-xs font-medium text-eyoliz-gold-dark underline-offset-4 hover:underline"
          >
            Login with password instead
          </button>
        </form>
      ) : null}
    </AuthCardLayout>
  );
}

export function LoginPageContent() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center bg-eyoliz-ivory">
          <p className="text-sm text-eyoliz-black/50">Loading…</p>
        </div>
      }
    >
      <LoginPageContentInner />
    </Suspense>
  );
}
