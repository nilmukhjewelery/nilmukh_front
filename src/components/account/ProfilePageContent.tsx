"use client";

import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import {
  NilmukhEyeIcon as Eye,
  NilmukhPhoneIcon as Phone,
  NilmukhUserIcon as User,
} from "@/components/shared/NilmukhIcons";
import { CheckCircle2, EyeOff, KeyRound } from "lucide-react";
import { AccountPageLayout } from "@/components/account/AccountPageLayout";
import { OtpInput } from "@/components/account/OtpInput";
import {
  PRODUCT_JEWEL_SHAPE,
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
} from "@/components/products/productJewelShape";
import {
  getApiErrorMessage,
  useResetPassword,
  useSendResetOtp,
  useVerifyResetOtp,
} from "@/hooks/useEcommerceAuth";
import { setPasswordSchema, updateProfileSchema } from "@/schema/validation/auth";
import { useAuth } from "@/provider/AuthProvider";
import { formatMobileDisplay } from "@/lib/phoneUtils";
import { cn } from "@/lib/utils";

function JewelField({
  label,
  hint,
  icon: Icon,
  children,
}: {
  label: string;
  hint?: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-1.5 text-[10px] font-medium tracking-[0.14em] text-eyoliz-black/55 uppercase sm:text-[11px]">
        <Icon className="size-3.5 text-eyoliz-gold-dark" strokeWidth={1.5} />
        {label}
      </label>
      <div
        className={cn(
          "bg-eyoliz-gold/40 p-px transition-colors focus-within:bg-eyoliz-gold/70",
          PRODUCT_JEWEL_SHAPE_MD,
        )}
      >
        <div className={cn("bg-white", PRODUCT_JEWEL_SHAPE_MD)}>{children}</div>
      </div>
      {hint ? <p className="text-[11px] text-eyoliz-black/40">{hint}</p> : null}
    </div>
  );
}

const fieldInputClass =
  "w-full bg-transparent px-4 py-3 text-sm text-eyoliz-black outline-none placeholder:text-eyoliz-black/35 disabled:cursor-not-allowed disabled:opacity-60";

type PasswordStep = "form" | "otp";

export function ProfilePageContent() {
  const { user, updateProfile } = useAuth();
  const sendResetOtpMutation = useSendResetOtp();
  const verifyResetOtpMutation = useVerifyResetOtp();
  const resetPasswordMutation = useResetPassword();

  const [name, setName] = useState(user?.name ?? "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [passwordStep, setPasswordStep] = useState<PasswordStep>("form");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [verificationToken, setVerificationToken] = useState("");
  const [pendingPassword, setPendingPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (user) setName(user.name);
  }, [user]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = window.setTimeout(() => setResendIn((v) => v - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendIn]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");

    const parsed = updateProfileSchema.safeParse({ name });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your details.");
      return;
    }

    setLoading(true);
    const result = await updateProfile({
      name: parsed.data.name,
      address: user?.address ?? "",
    });
    setLoading(false);

    if (!result.success) {
      setError(result.error ?? "Unable to update profile.");
      return;
    }

    setMessage("Profile updated successfully.");
  };

  const sendPasswordOtp = async () => {
    if (!user?.mobile) throw new Error("Mobile number missing.");
    const result = await sendResetOtpMutation.mutateAsync(user.mobile);
    setVerificationToken(result.verification_token);
    setResendIn(30);
    setOtp("");
    setPasswordStep("otp");
  };

  const handlePasswordContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordMessage("");

    const parsed = setPasswordSchema.safeParse({ password, confirmPassword });
    if (!parsed.success) {
      setPasswordError(parsed.error.issues[0]?.message ?? "Please check password.");
      return;
    }

    try {
      setPendingPassword(parsed.data.password);
      await sendPasswordOtp();
      setPasswordMessage(
        `OTP sent to ${formatMobileDisplay(user?.mobile ?? "")}. Verify to set your password.`,
      );
    } catch (requestError) {
      setPasswordError(getApiErrorMessage(requestError, "Unable to send OTP."));
    }
  };

  const handlePasswordVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordMessage("");

    if (otp.length !== 6) {
      setPasswordError("Please enter the 6-digit OTP.");
      return;
    }
    if (!pendingPassword) {
      setPasswordError("Password session expired. Please try again.");
      setPasswordStep("form");
      return;
    }

    try {
      const verified = await verifyResetOtpMutation.mutateAsync({
        verificationToken,
        code: otp,
      });
      await resetPasswordMutation.mutateAsync({
        resetToken: verified.reset_token,
        password: pendingPassword,
      });

      setPassword("");
      setConfirmPassword("");
      setPendingPassword("");
      setOtp("");
      setVerificationToken("");
      setPasswordStep("form");
      setPasswordMessage("Password set successfully. You can use it to login next time.");
    } catch (requestError) {
      setPasswordError(
        getApiErrorMessage(requestError, "Invalid OTP or unable to set password."),
      );
    }
  };

  const passwordBusy =
    sendResetOtpMutation.isPending
    || verifyResetOtpMutation.isPending
    || resetPasswordMutation.isPending;

  const initials = (user?.name || "C")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <AccountPageLayout
      title="My"
      accent="Profile"
      subtitle="Manage your personal details."
      hideHeading
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-5">
        <div
          className={cn(
            "bg-eyoliz-gold/45 p-px drop-shadow-[0_16px_40px_rgba(22,22,22,0.08)]",
            PRODUCT_JEWEL_SHAPE,
          )}
        >
          <div className={cn("overflow-hidden bg-eyoliz-white", PRODUCT_JEWEL_SHAPE)}>
            <div className="relative border-b border-eyoliz-beige/70 bg-linear-to-br from-eyoliz-pink/45 via-eyoliz-cream to-white px-4 py-5 sm:px-6 sm:py-6">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_100%_0%,rgba(140,104,48,0.35)_0%,transparent_55%)]" />

              <div className="relative flex items-center gap-3.5 sm:gap-4">
                <div
                  className={cn(
                    "flex size-14 shrink-0 items-center justify-center bg-eyoliz-pink-deep font-serif text-lg tracking-wide text-white sm:size-16 sm:text-xl",
                    PRODUCT_JEWEL_SHAPE_SM,
                  )}
                >
                  {initials || "C"}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-medium tracking-[0.18em] text-eyoliz-gold-dark uppercase">
                    Account details
                  </p>
                  <p className="mt-1 truncate font-serif text-xl text-eyoliz-black sm:text-2xl">
                    {user?.name || "Your profile"}
                  </p>
                  {user?.mobile ? (
                    <p className="mt-1 text-xs text-eyoliz-black/50 sm:text-sm">
                      {formatMobileDisplay(user.mobile)}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5 bg-eyoliz-ivory/30 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-6"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <JewelField label="Full Name" icon={User}>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className={cn(fieldInputClass, PRODUCT_JEWEL_SHAPE_MD)}
                  />
                </JewelField>

                <JewelField
                  label="Mobile Number"
                  icon={Phone}
                  hint="Mobile number cannot be changed"
                >
                  <input
                    type="text"
                    value={user ? formatMobileDisplay(user.mobile) : ""}
                    readOnly
                    disabled
                    className={cn(fieldInputClass, PRODUCT_JEWEL_SHAPE_MD)}
                  />
                </JewelField>
              </div>

              {error ? (
                <p className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 [clip-path:polygon(0_8px,8px_0,calc(100%-8px)_0,100%_8px,100%_calc(100%-8px),calc(100%-8px)_100%,8px_100%,0_calc(100%-8px))]">
                  {error}
                </p>
              ) : null}

              {message ? (
                <p className="flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 [clip-path:polygon(0_8px,8px_0,calc(100%-8px)_0,100%_8px,100%_calc(100%-8px),calc(100%-8px)_100%,8px_100%,0_calc(100%-8px))]">
                  <CheckCircle2 className="size-4 shrink-0" strokeWidth={1.5} />
                  {message}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className={cn(
                  "group inline-flex p-px transition-all duration-300",
                  PRODUCT_JEWEL_SHAPE_MD,
                  loading
                    ? "cursor-not-allowed bg-eyoliz-beige/80 opacity-55"
                    : "bg-eyoliz-gold/55 hover:bg-eyoliz-gold-dark",
                )}
              >
                <span
                  className={cn(
                    "inline-flex h-11 items-center justify-center px-8 text-[11px] font-semibold tracking-[0.16em] text-white uppercase transition-colors sm:text-xs",
                    PRODUCT_JEWEL_SHAPE_MD,
                    loading
                      ? "bg-eyoliz-pink-deep/70"
                      : "bg-eyoliz-pink-deep group-hover:bg-eyoliz-gold-dark",
                  )}
                >
                  {loading ? "Saving…" : "Save Changes"}
                </span>
              </button>
            </form>
          </div>
        </div>

        <div
          className={cn(
            "bg-eyoliz-gold/45 p-px drop-shadow-[0_16px_40px_rgba(22,22,22,0.08)]",
            PRODUCT_JEWEL_SHAPE,
          )}
        >
          <div className={cn("overflow-hidden bg-eyoliz-white", PRODUCT_JEWEL_SHAPE)}>
            <div className="border-b border-eyoliz-beige/70 px-4 py-4 sm:px-6">
              <p className="flex items-center gap-1.5 text-[10px] font-medium tracking-[0.18em] text-eyoliz-gold-dark uppercase">
                <KeyRound className="size-3.5" strokeWidth={1.5} />
                Set password
              </p>
              <p className="mt-1 text-sm text-eyoliz-black/55">
                Optional. Verify with OTP on your mobile, then set a login password.
              </p>
            </div>

            {passwordStep === "form" ? (
              <form
                onSubmit={handlePasswordContinue}
                className="space-y-4 bg-eyoliz-ivory/30 px-4 py-5 sm:px-6 sm:py-6"
              >
                <JewelField label="New Password" icon={KeyRound}>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className={cn(fieldInputClass, "pr-11", PRODUCT_JEWEL_SHAPE_MD)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-eyoliz-black/45 transition-colors hover:text-eyoliz-gold-dark focus:text-eyoliz-gold-dark focus:outline-none"
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" strokeWidth={1.5} />
                      ) : (
                        <Eye className="size-4" strokeWidth={1.5} />
                      )}
                    </button>
                  </div>
                </JewelField>
                <JewelField label="Confirm Password" icon={KeyRound}>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className={cn(fieldInputClass, "pr-11", PRODUCT_JEWEL_SHAPE_MD)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                      aria-pressed={showConfirmPassword}
                      className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-eyoliz-black/45 transition-colors hover:text-eyoliz-gold-dark focus:text-eyoliz-gold-dark focus:outline-none"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="size-4" strokeWidth={1.5} />
                      ) : (
                        <Eye className="size-4" strokeWidth={1.5} />
                      )}
                    </button>
                  </div>
                </JewelField>

                {passwordError ? (
                  <p className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 [clip-path:polygon(0_8px,8px_0,calc(100%-8px)_0,100%_8px,100%_calc(100%-8px),calc(100%-8px)_100%,8px_100%,0_calc(100%-8px))]">
                    {passwordError}
                  </p>
                ) : null}
                {passwordMessage ? (
                  <p className="flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 [clip-path:polygon(0_8px,8px_0,calc(100%-8px)_0,100%_8px,100%_calc(100%-8px),calc(100%-8px)_100%,8px_100%,0_calc(100%-8px))]">
                    <CheckCircle2 className="size-4 shrink-0" strokeWidth={1.5} />
                    {passwordMessage}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={passwordBusy}
                  className={cn(
                    "group inline-flex p-px transition-all duration-300",
                    PRODUCT_JEWEL_SHAPE_MD,
                    passwordBusy
                      ? "cursor-not-allowed bg-eyoliz-beige/80 opacity-55"
                      : "bg-eyoliz-gold/55 hover:bg-eyoliz-gold-dark",
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex h-11 items-center justify-center px-8 text-[11px] font-semibold tracking-[0.16em] text-white uppercase transition-colors sm:text-xs",
                      PRODUCT_JEWEL_SHAPE_MD,
                      passwordBusy
                        ? "bg-eyoliz-pink-deep/70"
                        : "bg-eyoliz-pink-deep group-hover:bg-eyoliz-gold-dark",
                    )}
                  >
                    {passwordBusy ? "Sending OTP…" : "Send OTP & Continue"}
                  </span>
                </button>
              </form>
            ) : (
              <form
                onSubmit={handlePasswordVerify}
                className="space-y-4 bg-eyoliz-ivory/30 px-4 py-5 sm:px-6 sm:py-6"
              >
                <p className="text-sm text-eyoliz-black/60">
                  Enter OTP sent to {formatMobileDisplay(user?.mobile ?? "")}.
                </p>
                <OtpInput value={otp} onChange={setOtp} disabled={passwordBusy} />

                <div className="flex items-center justify-between gap-2 text-xs text-eyoliz-black/55">
                  <button
                    type="button"
                    className="underline-offset-2 hover:underline"
                    onClick={() => {
                      setPasswordStep("form");
                      setOtp("");
                      setVerificationToken("");
                      setPasswordError("");
                    }}
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={resendIn > 0 || passwordBusy}
                    className="underline-offset-2 hover:underline disabled:opacity-50"
                    onClick={() => {
                      void sendPasswordOtp().catch((requestError) => {
                        setPasswordError(
                          getApiErrorMessage(requestError, "Unable to resend OTP."),
                        );
                      });
                    }}
                  >
                    {resendIn > 0 ? `Resend in ${resendIn}s` : "Resend OTP"}
                  </button>
                </div>

                {passwordError ? (
                  <p className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 [clip-path:polygon(0_8px,8px_0,calc(100%-8px)_0,100%_8px,100%_calc(100%-8px),calc(100%-8px)_100%,8px_100%,0_calc(100%-8px))]">
                    {passwordError}
                  </p>
                ) : null}
                {passwordMessage ? (
                  <p className="flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 [clip-path:polygon(0_8px,8px_0,calc(100%-8px)_0,100%_8px,100%_calc(100%-8px),calc(100%-8px)_100%,8px_100%,0_calc(100%-8px))]">
                    <CheckCircle2 className="size-4 shrink-0" strokeWidth={1.5} />
                    {passwordMessage}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={passwordBusy}
                  className={cn(
                    "group inline-flex p-px transition-all duration-300",
                    PRODUCT_JEWEL_SHAPE_MD,
                    passwordBusy
                      ? "cursor-not-allowed bg-eyoliz-beige/80 opacity-55"
                      : "bg-eyoliz-gold/55 hover:bg-eyoliz-gold-dark",
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex h-11 items-center justify-center px-8 text-[11px] font-semibold tracking-[0.16em] text-white uppercase transition-colors sm:text-xs",
                      PRODUCT_JEWEL_SHAPE_MD,
                      passwordBusy
                        ? "bg-eyoliz-pink-deep/70"
                        : "bg-eyoliz-pink-deep group-hover:bg-eyoliz-gold-dark",
                    )}
                  >
                    {passwordBusy ? "Saving…" : "Verify & Set Password"}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </AccountPageLayout>
  );
}
