"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthCardLayout } from "@/components/account/AuthCardLayout";
import { AuthFormField } from "@/components/account/AuthFormField";
import { OtpInput } from "@/components/account/OtpInput";
import { Button } from "@/components/ui/button";
import {
  getApiErrorMessage,
  useResetPassword,
  useSendResetOtp,
  useVerifyResetOtp,
} from "@/hooks/useEcommerceAuth";
import {
  forgotPasswordMobileSchema,
  resetPasswordSchema,
} from "@/schema/validation/auth";
import { useAuth } from "@/provider/AuthProvider";
import { formatMobileDisplay, normalizeMobile } from "@/lib/phoneUtils";

/** mobile → verify OTP → set password → confirm OTP → reset */
type Step = "mobile" | "otp" | "password" | "confirmOtp";

const RESEND_COOLDOWN_SECONDS = 30;

export function ForgotPasswordPageContent() {
  const router = useRouter();
  const { isAuthenticated, hydrated } = useAuth();
  const sendOtpMutation = useSendResetOtp();
  const verifyOtpMutation = useVerifyResetOtp();
  const resetPasswordMutation = useResetPassword();

  const [step, setStep] = useState<Step>("mobile");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pendingPassword, setPendingPassword] = useState("");
  const [verificationToken, setVerificationToken] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (hydrated && isAuthenticated) {
      router.replace("/account/profile");
    }
  }, [hydrated, isAuthenticated, router]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = window.setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendIn]);

  if (hydrated && isAuthenticated) {
    return null;
  }

  const sendOtp = async (phoneNumber: string) => {
    const result = await sendOtpMutation.mutateAsync(phoneNumber);
    setVerificationToken(result.verification_token);
    setOtp("");
    setResendIn(RESEND_COOLDOWN_SECONDS);
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");

    const parsed = forgotPasswordMobileSchema.safeParse({ mobile });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid mobile number.");
      return;
    }

    try {
      setMobile(parsed.data.mobile);
      await sendOtp(parsed.data.mobile);
      setStep("otp");
      setInfo(`OTP sent to ${formatMobileDisplay(parsed.data.mobile)}.`);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to send OTP."));
    }
  };

  const handleResendOtp = async () => {
    if (resendIn > 0 || sendOtpMutation.isPending) return;
    setError("");
    setInfo("");

    try {
      await sendOtp(mobile);
      setInfo(`OTP re-sent to ${formatMobileDisplay(mobile)}.`);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to resend OTP."));
    }
  };

  /** First OTP — unlocks the new-password form only (does not reset yet). */
  const handleVerifyIdentityOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");

    if (otp.length !== 6) {
      setError("Please enter the 6-digit OTP.");
      return;
    }

    try {
      await verifyOtpMutation.mutateAsync({
        verificationToken,
        code: otp,
      });
      setOtp("");
      setStep("password");
      setInfo("Mobile verified. Set your new password.");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Invalid OTP. Please try again."));
    }
  };

  const handleContinueWithPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");

    const parsed = resetPasswordSchema.safeParse({ password, confirmPassword });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your password.");
      return;
    }

    try {
      setPendingPassword(parsed.data.password);
      await sendOtp(mobile);
      setStep("confirmOtp");
      setInfo(
        `Confirmation OTP sent to ${formatMobileDisplay(mobile)}. Verify to reset your password.`,
      );
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to send confirmation OTP."));
    }
  };

  /** Second OTP — only then call reset-password. */
  const handleConfirmResetOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");

    if (otp.length !== 6) {
      setError("Please enter the 6-digit confirmation OTP.");
      return;
    }

    if (!pendingPassword) {
      setError("Password session expired. Please set your password again.");
      setStep("password");
      return;
    }

    try {
      const verifyResult = await verifyOtpMutation.mutateAsync({
        verificationToken,
        code: otp,
      });

      await resetPasswordMutation.mutateAsync({
        resetToken: verifyResult.reset_token,
        password: pendingPassword,
      });

      router.push("/account?reset=1");
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          "Invalid OTP or unable to reset password. Please try again.",
        ),
      );
    }
  };

  const isLoading =
    sendOtpMutation.isPending ||
    verifyOtpMutation.isPending ||
    resetPasswordMutation.isPending;

  const subtitle =
    step === "mobile"
      ? "Enter your registered mobile number to receive an OTP."
      : step === "otp"
        ? `Enter the 6-digit OTP sent to ${formatMobileDisplay(mobile)}.`
        : step === "password"
          ? "Set a new password. We will send another OTP to confirm the reset."
          : `Enter the confirmation OTP sent to ${formatMobileDisplay(mobile)} to finish resetting.`;

  return (
    <AuthCardLayout
      title="Forgot Password"
      subtitle={subtitle}
      footer={
        <p>
          Remembered your password?{" "}
          <Link 
prefetch={false} 
            href="/account"
            className="font-medium text-eyoliz-gold-dark underline-offset-4 hover:underline"
          >
            Back to Login
          </Link>
        </p>
      }
    >
      {info ? (
        <p className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {info}
        </p>
      ) : null}

      {step === "mobile" ? (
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
            hint="We will send an OTP to this number"
          />

          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <Button
            type="submit"
            disabled={isLoading}
            className="eyoliz-btn-gold h-12 w-full rounded-full text-xs font-medium tracking-[0.18em] uppercase"
          >
            {isLoading ? "Sending OTP…" : "Send OTP"}
          </Button>
        </form>
      ) : null}

      {step === "otp" || step === "confirmOtp" ? (
        <form
          onSubmit={step === "otp" ? handleVerifyIdentityOtp : handleConfirmResetOtp}
          className="space-y-5"
        >
          <OtpInput
            value={otp}
            onChange={setOtp}
            autoFocus
            disabled={isLoading}
            hint={
              <div className="flex items-center justify-between text-xs text-eyoliz-black/50">
                <button
                  type="button"
                  onClick={() => {
                    if (step === "confirmOtp") {
                      setStep("password");
                      setOtp("");
                      setError("");
                      setInfo("");
                      return;
                    }
                    setStep("mobile");
                    setError("");
                    setInfo("");
                    setOtp("");
                  }}
                  className="font-medium text-eyoliz-gold-dark underline-offset-4 hover:underline"
                >
                  {step === "confirmOtp" ? "Back to password" : "Change number"}
                </button>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendIn > 0 || sendOtpMutation.isPending}
                  className="font-medium text-eyoliz-gold-dark underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-eyoliz-black/35 disabled:no-underline"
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
            disabled={isLoading || otp.length !== 6}
            className="eyoliz-btn-gold h-12 w-full rounded-full text-xs font-medium tracking-[0.18em] uppercase"
          >
            {step === "confirmOtp"
              ? resetPasswordMutation.isPending || verifyOtpMutation.isPending
                ? "Resetting…"
                : "Confirm & Reset"
              : verifyOtpMutation.isPending
                ? "Verifying…"
                : "Verify OTP"}
          </Button>
        </form>
      ) : null}

      {step === "password" ? (
        <form onSubmit={handleContinueWithPassword} className="space-y-5">
          <AuthFormField
            label="New Password"
            type="password"
            autoComplete="new-password"
            placeholder="New password (min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <AuthFormField
            label="Confirm New Password"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <p className="text-xs text-eyoliz-black/45">
            After you continue, a confirmation OTP will be sent. Your password
            will change only after that OTP is verified.
          </p>

          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <Button
            type="submit"
            disabled={isLoading}
            className="eyoliz-btn-gold h-12 w-full rounded-full text-xs font-medium tracking-[0.18em] uppercase"
          >
            {sendOtpMutation.isPending ? "Sending OTP…" : "Continue"}
          </Button>
        </form>
      ) : null}
    </AuthCardLayout>
  );
}
