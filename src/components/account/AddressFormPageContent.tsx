"use client";

import Link from "next/link";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { ArrowLeft } from "lucide-react";
import { AccountPageLayout } from "@/components/account/AccountPageLayout";
import { CustomerAddressForm } from "@/components/account/CustomerAddressForm";
import { useGetCustomerAddresses } from "@/hooks/useCustomerAddress";
import { useAuth } from "@/provider/AuthProvider";
import { cn } from "@/lib/utils";
import { PRODUCT_JEWEL_SHAPE_SM } from "@/components/products/productJewelShape";

function safeRedirectPath(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/account/addresses";
  }
  return value;
}

type AddressFormPageContentProps = {
  mode: "add" | "edit";
  addressId?: string;
};

export function AddressFormPageContent({
  mode,
  addressId,
}: AddressFormPageContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = safeRedirectPath(searchParams.get("redirect"));
  const { user } = useAuth();
  const { data: addresses = [], isLoading } = useGetCustomerAddresses(user?.id);

  const editing =
    mode === "edit"
      ? addresses.find((item) => item.id === addressId)
      : undefined;

  const navigateBack = useCallback(() => {
    router.replace(safeRedirectPath(searchParams.get("redirect")));
  }, [router, searchParams]);

  return (
    <AccountPageLayout
      title={mode === "edit" ? "Edit" : "Add"}
      accent="Address"
      subtitle={
        mode === "edit"
          ? "Update your delivery address details."
          : "Save a delivery address for faster checkout."
      }
      hideHeading
      headerAction={
        <Link 
prefetch={false} 
          href={redirectTo}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-eyoliz-black/55 transition-colors hover:text-eyoliz-gold-dark"
        >
          <ArrowLeft className="size-3.5" strokeWidth={1.5} />
          Back
        </Link>
      }
    >
      <div className="mx-auto w-full max-w-3xl lg:max-w-4xl">
        <div
          className={cn(
            "border border-eyoliz-beige/80 bg-eyoliz-white p-4 sm:p-6 lg:p-8",
            PRODUCT_JEWEL_SHAPE_SM,
          )}
        >
          {isLoading ? (
            <div className="flex justify-center py-12">
              <NilmukhLoader className="size-6 text-eyoliz-gold-dark"/>
            </div>
          ) : mode === "edit" && !editing ? (
            <p className="py-8 text-center text-sm text-eyoliz-black/50">
              Address not found.{" "}
              <Link 
prefetch={false} 
                href="/account/addresses"
                className="text-eyoliz-gold-dark underline"
              >
                View addresses
              </Link>
            </p>
          ) : (
            <CustomerAddressForm
              address={editing}
              addressCount={addresses.length}
              onSuccess={navigateBack}
              onCancel={navigateBack}
            />
          )}
        </div>
      </div>
    </AccountPageLayout>
  );
}
