"use client";

import Link from "next/link";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { MapPin, Plus } from "lucide-react";
import { AccountPageLayout } from "@/components/account/AccountPageLayout";
import { CustomerAddressList } from "@/components/account/CustomerAddressList";
import {
  PRODUCT_JEWEL_SHAPE,
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
} from "@/components/products/productJewelShape";
import { useGetCustomerAddresses } from "@/hooks/useCustomerAddress";
import { sortCustomerAddresses } from "@/lib/formatCustomerAddress";
import { useAuth } from "@/provider/AuthProvider";
import { cn } from "@/lib/utils";
import { useMemo } from "react";
import { useRouter } from "next/navigation";

export function CustomerAddressesPageContent() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: addresses = [], isLoading } = useGetCustomerAddresses(user?.id);
  const sortedAddresses = useMemo(
    () => sortCustomerAddresses(addresses),
    [addresses],
  );

  return (
    <AccountPageLayout
      title="My"
      accent="Addresses"
      subtitle="Manage your saved delivery addresses."
      hideHeading
      headerAction={
        <Link 
prefetch={false} 
          href="/account/addresses/new"
          className={cn(
            "group inline-flex shrink-0 p-px transition-all duration-300",
            PRODUCT_JEWEL_SHAPE_MD,
            "bg-eyoliz-gold/55 hover:bg-eyoliz-gold-dark",
          )}
        >
          <span
            className={cn(
              "inline-flex h-10 items-center gap-2 bg-eyoliz-pink-deep px-4 text-[11px] font-semibold tracking-[0.12em] text-white uppercase transition-colors group-hover:bg-eyoliz-gold-dark sm:px-5 sm:text-xs",
              PRODUCT_JEWEL_SHAPE_MD,
            )}
          >
            <Plus className="size-3.5" strokeWidth={1.5} />
            Add Address
          </span>
        </Link>
      }
    >
      <div className="mx-auto max-w-3xl space-y-4">
        {isLoading ? (
          <div className={cn("bg-eyoliz-gold/40 p-px", PRODUCT_JEWEL_SHAPE)}>
            <div
              className={cn(
                "flex w-full flex-col items-center justify-center bg-eyoliz-white px-4 py-16",
                PRODUCT_JEWEL_SHAPE,
              )}
            >
              <NilmukhLoader className="size-7 text-eyoliz-gold-dark"/>
              <p className="mt-3 text-sm text-eyoliz-black/45">Loading addresses…</p>
            </div>
          </div>
        ) : sortedAddresses.length > 0 ? (
          <>
            <div
              className={cn(
                "overflow-hidden bg-linear-to-br from-eyoliz-pink/40 via-eyoliz-cream to-white px-4 py-4 sm:px-5 sm:py-5",
                PRODUCT_JEWEL_SHAPE_SM,
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-medium tracking-[0.16em] text-eyoliz-gold-dark uppercase">
                    Saved addresses
                  </p>
                  <p className="mt-1 font-serif text-lg text-eyoliz-black sm:text-xl">
                    {sortedAddresses.length}{" "}
                    {sortedAddresses.length === 1 ? "address" : "addresses"}
                  </p>
                </div>
                <div
                  className={cn(
                    "flex size-11 items-center justify-center bg-eyoliz-white text-eyoliz-gold-dark sm:size-12",
                    PRODUCT_JEWEL_SHAPE_SM,
                  )}
                >
                  <MapPin className="size-5" strokeWidth={1.5} />
                </div>
              </div>
            </div>

            <CustomerAddressList
              addresses={sortedAddresses}
              onEdit={(address) =>
                router.push(`/account/addresses/${address.id}/edit`)
              }
            />
          </>
        ) : (
          <div
            className={cn(
              "bg-eyoliz-gold/45 p-px drop-shadow-[0_16px_40px_rgba(22,22,22,0.12)]",
              PRODUCT_JEWEL_SHAPE,
            )}
          >
            <div className={cn("overflow-hidden bg-eyoliz-white", PRODUCT_JEWEL_SHAPE)}>
              <div className="relative bg-linear-to-br from-eyoliz-pink/45 via-eyoliz-cream to-white px-4 py-8 sm:px-8 sm:py-10">
                <div className="relative flex flex-col items-center text-center">
                  <div
                    className={cn(
                      "flex size-16 items-center justify-center bg-eyoliz-pink/80 text-eyoliz-gold-dark sm:size-18",
                      PRODUCT_JEWEL_SHAPE_SM,
                    )}
                  >
                    <MapPin className="size-7 sm:size-8" strokeWidth={1.5} />
                  </div>
                  <p className="mt-4 text-[10px] font-medium tracking-[0.18em] text-eyoliz-gold-dark uppercase">
                    Delivery addresses
                  </p>
                  <h2 className="mt-1 font-serif text-2xl text-eyoliz-black sm:text-3xl">
                    No addresses yet
                  </h2>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-eyoliz-black/50">
                    Save a delivery address for faster checkout next time.
                  </p>
                  <Link 
prefetch={false} 
                    href="/account/addresses/new"
                    className={cn(
                      "group mt-6 inline-flex p-px transition-all duration-300",
                      PRODUCT_JEWEL_SHAPE_MD,
                      "bg-eyoliz-gold/55 hover:bg-eyoliz-gold-dark",
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex h-11 items-center justify-center gap-2 bg-eyoliz-pink-deep px-6 text-[11px] font-semibold tracking-[0.14em] text-white uppercase transition-colors group-hover:bg-eyoliz-gold-dark sm:text-xs",
                        PRODUCT_JEWEL_SHAPE_MD,
                      )}
                    >
                      <Plus className="size-3.5" strokeWidth={1.5} />
                      Add New Address
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AccountPageLayout>
  );
}
