"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AccountHubContent } from "@/components/account/AccountHubContent";
import { AuthLoginModal } from "@/components/account/AuthLoginModal";
import { getSafeRedirectPath } from "@/lib/authRedirect";
import { useAuth } from "@/provider/AuthProvider";

function AccountEntryInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { hydrated, isAuthenticated } = useAuth();

  const redirectParam =
    searchParams?.get("redirect") ?? searchParams?.get("next");

  useEffect(() => {
    if (!hydrated || !isAuthenticated || !redirectParam) return;
    router.replace(getSafeRedirectPath(redirectParam));
  }, [hydrated, isAuthenticated, redirectParam, router]);

  if (!hydrated) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-eyoliz-ivory">
        <p className="text-sm text-eyoliz-black/50">Loading…</p>
      </div>
    );
  }

  if (isAuthenticated) {
    if (redirectParam) {
      return (
        <div className="flex min-h-[50vh] items-center justify-center bg-eyoliz-ivory">
          <p className="text-sm text-eyoliz-black/50">Redirecting…</p>
        </div>
      );
    }
    return <AccountHubContent />;
  }

  return (
    <div className="min-h-[50vh] bg-eyoliz-ivory">
      <AuthLoginModal open onClose={() => router.push("/")} />
    </div>
  );
}

export function AccountEntryContent() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center bg-eyoliz-ivory">
          <p className="text-sm text-eyoliz-black/50">Loading…</p>
        </div>
      }
    >
      <AccountEntryInner />
    </Suspense>
  );
}
