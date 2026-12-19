"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { formatCustomerAddressLines } from "@/lib/formatCustomerAddress";
import type { CustomerAddress } from "@/types/CustomerAddress";
import { cn } from "@/lib/utils";
import {
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
  PRODUCT_JEWEL_SHAPE_XS,
} from "@/components/products/productJewelShape";

type CheckoutAddressSelectorProps = {
  addresses: CustomerAddress[];
  selectedAddressId?: string;
  onSelect: (addressId: string) => void;
  addAddressHref?: string;
  onAddNew?: () => void;
};

export function CheckoutAddressSelector({
  addresses,
  selectedAddressId,
  onSelect,
  addAddressHref = "/account/addresses/new?redirect=/checkout",
  onAddNew,
}: CheckoutAddressSelectorProps) {
  const defaultAddress = addresses.find((address) => address.is_default);
  const otherAddresses = addresses.filter((address) => !address.is_default);

  const renderAddressCard = (address: CustomerAddress, isDefault: boolean) => {
    const lines = formatCustomerAddressLines(address);
    const isSelected = selectedAddressId === address.id;

    return (
      <button
        key={address.id}
        type="button"
        onClick={() => onSelect(address.id)}
        className={cn(
          "w-full p-px text-left transition-colors",
          PRODUCT_JEWEL_SHAPE_MD,
          isSelected
            ? "bg-eyoliz-gold/70"
            : "bg-eyoliz-gold/35 hover:bg-eyoliz-gold/55",
        )}
      >
        <div
          className={cn(
            "flex items-start justify-between gap-2.5 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3",
            PRODUCT_JEWEL_SHAPE_MD,
            isSelected ? "bg-eyoliz-champagne/40" : "bg-eyoliz-white",
          )}
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <p className="text-sm font-medium text-eyoliz-black sm:text-base">
                {address.full_name || "Delivery address"}
              </p>
              {isDefault ? (
                <span
                  className={cn(
                    "bg-eyoliz-champagne px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] text-eyoliz-gold-dark uppercase",
                    PRODUCT_JEWEL_SHAPE_XS,
                  )}
                >
                  Default
                </span>
              ) : null}
            </div>
            <div className="mt-1.5 space-y-0.5 text-[13px] leading-snug wrap-break-word text-eyoliz-black/60 sm:text-sm">
              {lines.slice(1, 4).map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>
          <span
            className={cn(
              "mt-1 size-4 shrink-0 border",
              PRODUCT_JEWEL_SHAPE_XS,
              isSelected ? "border-eyoliz-black bg-eyoliz-black" : "border-eyoliz-beige",
            )}
          />
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <h2 className="font-mono text-base text-eyoliz-black sm:text-lg">Delivery Address</h2>
        {onAddNew ? (
          <button
            type="button"
            onClick={onAddNew}
            className={cn(
              "inline-flex h-8 w-full items-center justify-center gap-1.5 border border-eyoliz-gold/50 bg-eyoliz-white px-3 text-[11px] font-semibold tracking-widest text-eyoliz-black uppercase transition-colors hover:bg-eyoliz-champagne sm:h-9 sm:w-auto sm:text-xs",
              PRODUCT_JEWEL_SHAPE_SM,
            )}
          >
            <Plus className="size-3.5" strokeWidth={1.5} />
            Add New
          </button>
        ) : (
          <Link
            prefetch={false}
            href={addAddressHref}
            className={cn(
              "inline-flex h-8 w-full items-center justify-center gap-1.5 border border-eyoliz-gold/50 bg-eyoliz-white px-3 text-[11px] font-semibold tracking-widest text-eyoliz-black uppercase transition-colors hover:bg-eyoliz-champagne sm:h-9 sm:w-auto sm:text-xs",
              PRODUCT_JEWEL_SHAPE_SM,
            )}
          >
            <Plus className="size-3.5" strokeWidth={1.5} />
            Add New
          </Link>
        )}
      </div>

      {addresses.length === 0 ? (
        <div
          className={cn(
            "border border-dashed border-eyoliz-beige px-3 py-6 text-center text-[13px] text-eyoliz-black/50 sm:px-4 sm:py-6 sm:text-sm",
            PRODUCT_JEWEL_SHAPE_MD,
          )}
        >
          <p>No saved addresses. Add one to continue checkout.</p>
          {onAddNew ? (
            <button
              type="button"
              onClick={onAddNew}
              className="mt-3 inline-flex text-xs font-semibold tracking-wide text-eyoliz-gold-dark uppercase underline-offset-2 hover:underline"
            >
              Add address
            </button>
          ) : (
            <Link
              prefetch={false}
              href={addAddressHref}
              className="mt-3 inline-flex text-xs font-semibold tracking-wide text-eyoliz-gold-dark uppercase underline-offset-2 hover:underline"
            >
              Add address
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {defaultAddress ? (
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.12em] text-eyoliz-black/45 uppercase">
                Default Address
              </p>
              {renderAddressCard(defaultAddress, true)}
            </div>
          ) : null}

          {otherAddresses.length > 0 ? (
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.12em] text-eyoliz-black/45 uppercase">
                Other Addresses
              </p>
              <div className="space-y-2">
                {otherAddresses.map((address) => renderAddressCard(address, false))}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
