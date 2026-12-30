"use client";

import Link from "next/link";
import {
  NilmukhEyeIcon as Eye,
  NilmukhGemIcon as Sparkles,
  NilmukhCloseIcon as X,
} from "@/components/shared/NilmukhIcons";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { useState } from "react";
import { createPortal } from "react-dom";
import { Crown, EyeOff, Gift } from "lucide-react";
import { NilmukhLogo } from "@/components/shared/NilmukhLogo";
import { useAuth } from "@/provider/AuthProvider";
import {
  useCompleteRegistration,
  useLoginWithPassword,
  useSendRegisterOtp,
  useVerifyRegisterOtp,
} from "@/hooks/useEcommerceAuth";

type AuthLoginModalProps = {
  open: boolean;
  onClose: () => void;
  initialMode?: "login" | "register";
};

const PERKS = [
  {
    icon: Sparkles,
    title: "Premium Imitation",
    desc: "Fine craftsmanship, anti-tarnish finish, and skin-friendly daily wear.",
  },
  {
    icon: Gift,
    title: "Exclusive Perks",
    desc: "Unlock early access to new drops and member-only offers.",
  },
  {
    icon: Crown,
    title: "VIP Treatment",
    desc: "Priority support and curated styling for every occasion.",
  },
] as const;

export function AuthLoginModal({
  open,
  onClose,
  initialMode = "login",
}: AuthLoginModalProps) {
  const { setSession } = useAuth();
  const loginMutation = useLoginWithPassword();
  const sendRegisterOtp = useSendRegisterOtp();
  const verifyRegisterOtp = useVerifyRegisterOtp();
  const completeRegistration = useCompleteRegistration();
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [registerStep, setRegisterStep] = useState<"mobile" | "otp" | "profile">("mobile");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [fullName, setFullName] = useState("");
  const [verificationToken, setVerificationToken] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open || typeof document === "undefined") return null;

  const handleClose = () => {
    setError(null);
    setMode(initialMode);
    setRegisterStep("mobile");
    setOtp("");
    setPassword("");
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const digits = mobile.replace(/\D/g, "").slice(-10);
    if (digits.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (mode === "register") {
      setSubmitting(true);
      try {
        if (registerStep === "mobile") {
          const res = await sendRegisterOtp.mutateAsync(digits);
          setVerificationToken(res.verification_token);
          setRegisterStep("otp");
        } else if (registerStep === "otp") {
          if (otp.trim().length < 4) {
            setError("Please enter the 6-digit OTP.");
            setSubmitting(false);
            return;
          }
          await verifyRegisterOtp.mutateAsync({
            verificationToken,
            code: otp.trim(),
          });
          setRegisterStep("profile");
        } else {
          if (!fullName.trim() || !password) {
            setError("Please enter your name and password.");
            setSubmitting(false);
            return;
          }
          const res = await completeRegistration.mutateAsync({
            phoneNumber: digits,
            name: fullName.trim(),
            password,
          });
          await setSession(res.token, res.customer);
          handleClose();
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      } finally {
        setSubmitting(false);
      }
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }
    setSubmitting(true);
    try {
      const result = await loginMutation.mutateAsync({ phoneNumber: digits, password });
      await setSession(result.token, result.customer);
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center bg-black/55 p-0 backdrop-blur-xs sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to Nilmukh Fine Jewellery"
    >
      <div
        className="relative grid w-full max-w-[880px] grid-cols-1 overflow-hidden rounded-t-2xl bg-white shadow-[0_24px_64px_rgba(0,0,0,0.22)] sm:rounded-2xl md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close login modal"
          className="absolute top-3.5 right-3.5 z-20 flex size-8 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 transition-colors hover:bg-neutral-200 hover:text-black"
        >
          <X className="size-4" />
        </button>

        {/* Left Side: Editorial Brand Banner */}
        <div className="hidden flex-col justify-between bg-gradient-to-br from-[#FBF0F2] via-[#FDF7F8] to-[#FAF3F0] p-7 md:col-span-7 md:flex">
          <div className="flex items-center justify-between">
            <NilmukhLogo className="h-9 w-auto" />
          </div>

          <div className="my-6 text-center">
            <h2 className="font-serif text-2xl font-light tracking-tight text-[#161616]">
              Welcome to Nilmukh!
            </h2>
            <p className="mt-1 text-xs font-medium tracking-wide text-[#78726A]">
              Affordable Luxury, Made for Every Day
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {PERKS.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="flex flex-col items-center rounded-xl border border-white/80 bg-white/75 p-3 text-center shadow-2xs"
              >
                <div className="mb-2 flex size-7 items-center justify-center rounded-full bg-[#FBF0F2] text-[#8C6830]">
                  <Icon className="size-3.5" />
                </div>
                <p className="text-[11px] font-semibold text-[#161616]">{title}</p>
                <p className="mt-1 text-[10px] leading-snug text-[#78726A]">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="flex flex-col justify-center bg-white p-6 sm:p-8 md:col-span-5">
          <div className="mb-5 text-center md:text-left">
            <div className="mb-3 flex justify-center md:hidden">
              <NilmukhLogo className="h-8 w-auto" />
            </div>
            <h3 className="font-serif text-xl font-normal text-[#161616]">
              {mode === "login" ? "Explore Nilmukh" : "Create Account"}
            </h3>
            <p className="mt-0.5 text-xs text-neutral-500">
              {mode === "login"
                ? "Sign in with your mobile number to continue"
                : "Enter your mobile number to receive a verification OTP"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {(mode === "login" || registerStep === "mobile") ? (
              <div>
                <label className="mb-1 block text-[11px] font-medium text-neutral-600">
                  Mobile Number
                </label>
                <div className="flex items-center overflow-hidden rounded-lg border border-neutral-300 bg-white focus-within:border-[#161616]">
                  <span className="border-r border-neutral-200 bg-neutral-50 px-3 py-2.5 text-xs font-medium text-neutral-700">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    placeholder="Enter Mobile Number"
                    className="w-full bg-transparent px-3 py-2.5 text-sm text-[#161616] outline-none placeholder:text-neutral-400"
                  />
                </div>
              </div>
            ) : null}

            {mode === "register" && registerStep === "otp" ? (
              <div>
                <label className="mb-1 block text-[11px] font-medium text-neutral-600">
                  Enter 6-Digit OTP
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="Enter OTP sent to +91"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm tracking-[0.25em] text-[#161616] outline-none focus:border-[#161616] placeholder:tracking-normal placeholder:text-neutral-400"
                />
              </div>
            ) : null}

            {mode === "register" && registerStep === "profile" ? (
              <div>
                <label className="mb-1 block text-[11px] font-medium text-neutral-600">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-[#161616] outline-none focus:border-[#161616] placeholder:text-neutral-400"
                />
              </div>
            ) : null}

            {(mode === "login" || (mode === "register" && registerStep === "profile")) ? (
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-[11px] font-medium text-neutral-600">
                    Password
                  </label>
                  {mode === "login" ? (
                    <Link
                      href="/account/forgot-password"
                      onClick={onClose}
                      className="text-[11px] font-medium text-[#8C6830] hover:underline"
                    >
                      Forgot password?
                    </Link>
                  ) : null}
                </div>
                <div className="relative flex items-center rounded-lg border border-neutral-300 bg-white focus-within:border-[#161616]">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full bg-transparent px-3 py-2.5 pr-9 text-sm text-[#161616] outline-none placeholder:text-neutral-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 text-neutral-400 hover:text-neutral-700"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>
            ) : null}

            {error ? (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="flex h-10 w-full items-center justify-center rounded-lg bg-[#161616] text-xs font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-[#8C6830] disabled:opacity-60"
            >
              {submitting ? (
                <NilmukhLoader className="size-4"/>
              ) : mode === "login" ? (
                "Sign In"
              ) : (
                "Continue with OTP"
              )}
            </button>
          </form>

          <div className="mt-5 border-t border-neutral-100 pt-4 text-center text-xs text-neutral-500">
            {mode === "login" ? (
              <>
                New to Nilmukh?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setMode("register");
                  }}
                  className="font-semibold text-[#161616] underline-offset-2 hover:underline"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setMode("login");
                  }}
                  className="font-semibold text-[#161616] underline-offset-2 hover:underline"
                >
                  Sign In
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
