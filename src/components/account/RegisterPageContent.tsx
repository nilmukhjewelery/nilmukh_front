'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect } from 'react';
import { AuthLoginModal } from '@/components/account/AuthLoginModal';
import { useAuth } from '@/provider/AuthProvider';
import { getSafeRedirectPath } from '@/lib/authRedirect';
import { readRegisterOtpSession } from '@/lib/registerOtpSession';

function RegisterPageContentInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, hydrated } = useAuth();

  const redirectParam = searchParams?.get('redirect');
  const sessionRedirect = readRegisterOtpSession()?.redirect;
  const redirectTo = getSafeRedirectPath(
    redirectParam || sessionRedirect,
    '/account',
  );

  useEffect(() => {
    if (hydrated && isAuthenticated) {
      router.replace(redirectTo);
    }
  }, [hydrated, isAuthenticated, redirectTo, router]);

  if (!hydrated || isAuthenticated) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-eyoliz-ivory">
        <p className="text-sm text-eyoliz-black/50">Loading…</p>
      </div>
    );
  }

  return (
    <div className="min-h-[50vh] bg-eyoliz-ivory">
      <AuthLoginModal
        open
        initialMode="register"
        onClose={() => router.push('/')}
      />
    </div>
  );
}

export function RegisterPageContent() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center bg-eyoliz-ivory">
          <p className="text-sm text-eyoliz-black/50">Loading…</p>
        </div>
      }
    >
      <RegisterPageContentInner />
    </Suspense>
  );
}
