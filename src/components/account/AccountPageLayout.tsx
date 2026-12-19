"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { HeadingHighlight } from "@/components/shared/HeadingHighlight";
import { buildLoginUrl } from "@/lib/authRedirect";
import { useAuth } from "@/provider/AuthProvider";
import { cn } from "@/lib/utils";

type AccountPageLayoutProps = {
  title: string;
  accent?: string;
  subtitle?: string;
  headerAction?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Hide MY ACCOUNT / title block (e.g. profile & addresses). */
  hideHeading?: boolean;
};

export function AccountPageLayout({
  title,
  accent,
  subtitle,
  headerAction,
  children,
  className,
  hideHeading = false,
}: AccountPageLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { hydrated, isAuthenticated } = useAuth();

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace(buildLoginUrl(pathname));
    }
  }, [hydrated, isAuthenticated, pathname, router]);

  if (!hydrated || !isAuthenticated) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-eyoliz-ivory">
        <p className="text-sm text-eyoliz-black/50">Loading…</p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-white py-2 lg:py-3",
        className,
      )}
    >

      <div className="relative mx-auto max-w-[1440px] px-2 lg:px-4">
        {hideHeading ? (
          <>
            <h1 className="sr-only">
              {title}
              {accent ? ` ${accent}` : ""}
            </h1>
            {headerAction ? (
              <div className="mb-3 flex justify-end sm:mb-4">{headerAction}</div>
            ) : null}
          </>
        ) : (
          <div className="mb-2 flex flex-col gap-4 sm:mb-3 sm:flex-row sm:items-end sm:justify-between">
            <HeadingHighlight
              className="mb-0 min-w-0 flex-1"
              eyebrow="My Account"
              title={title}
              accent={accent}
              description={subtitle}
              align="left"
              as="h1"
              animated={false}
            />

            {headerAction ? (
              <div className="flex shrink-0 items-center sm:pb-2">{headerAction}</div>
            ) : null}
          </div>
        )}

        <div className="overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
}
