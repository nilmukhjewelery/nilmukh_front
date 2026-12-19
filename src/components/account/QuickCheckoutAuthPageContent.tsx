"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthCardLayout } from "@/components/account/AuthCardLayout";
import { AuthFormField } from "@/components/account/AuthFormField";
import { Button } from "@/components/ui/button";
import {
  getApiErrorMessage,
  useQuickContinue,
} from "@/hooks/useEcommerceAuth";
import { trackLogin, trackSignUp } from "@/lib/analytics";
import { isValidIndianMobile, normalizeMobile } from "@/lib/phoneUtils";
import { listMyAddressesAPI } from "@/services/api/customerAddressAPI";
import { useAuth } from "@/provider/AuthProvider";
import { z } from "zod";

const CHECKOUT_ADDRESS_PATH = "/account/addresses/new?redirect=/checkout";

const detailsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(200, "Name is too long."),
  mobile: z
    .string()
    .transform(normalizeMobile)
    .refine(isValidIndianMobile, "Enter a valid 10-digit mobile number."),
});

function QuickCheckoutAuthInner() {
  const router = useRouter();
  const { setSession, isAuthenticated, hydrated } = useAuth();
  const quickContinueMutation = useQuickContinue();

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [error, setError] = useState("");
  const continuingRef = useRef(false);

  useEffect(() => {
    if (hydrated && isAuthenticated && !continuingRef.current) {
      router.replace("/checkout");
    }
  }, [hydrated, isAuthenticated, router]);

  if (hydrated && isAuthenticated && !continuingRef.current) return null;

  const handleContinue = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    const parsed = detailsSchema.safeParse({ name, mobile });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your details.");
      return;
    }

    try {
      continuingRef.current = true;
      const result = await quickContinueMutation.mutateAsync({
        phoneNumber: parsed.data.mobile,
        name: parsed.data.name.trim(),
      });

      await setSession(result.token, result.customer);
      if (result.is_new_customer) {
        trackSignUp("mobile");
      } else {
        trackLogin("mobile");
      }

      const addresses = await listMyAddressesAPI().catch(() => null);
      const hasAddress = (addresses?.addresses?.length ?? 0) > 0;
      router.replace(hasAddress ? "/checkout" : CHECKOUT_ADDRESS_PATH);
    } catch (requestError) {
      continuingRef.current = false;
      setError(getApiErrorMessage(requestError, "Unable to continue checkout."));
    }
  };

  return (
    <AuthCardLayout
      title="Continue"
      subtitle="Enter your name and mobile to continue checkout."
    >
      <form onSubmit={handleContinue} className="space-y-4">
        <AuthFormField
          label="Full Name"
          placeholder="Your full name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
        />
        <AuthFormField
          label="Mobile Number"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          placeholder="10-digit mobile number"
          value={mobile}
          onChange={(event) => setMobile(normalizeMobile(event.target.value))}
          autoComplete="tel"
        />

        {error ? (
          <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}

        <Button
          type="submit"
          disabled={quickContinueMutation.isPending}
          className="eyoliz-btn-gold h-11 w-full"
        >
          {quickContinueMutation.isPending ? "Continuing…" : "Continue"}
        </Button>
      </form>
    </AuthCardLayout>
  );
}

export function QuickCheckoutAuthPageContent() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center bg-eyoliz-ivory">
          <p className="text-sm text-eyoliz-black/50">Loading…</p>
        </div>
      }
    >
      <QuickCheckoutAuthInner />
    </Suspense>
  );
}
