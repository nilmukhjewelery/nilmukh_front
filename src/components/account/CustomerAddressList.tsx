"use client";

import { Pencil } from "lucide-react";
import {
  NilmukhPinIcon as MapPin,
} from "@/components/shared/NilmukhIcons";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  formatCustomerAddressLines,
  getDefaultCustomerAddressId,
} from "@/lib/formatCustomerAddress";
import type { CustomerAddress } from "@/types/CustomerAddress";
import {
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
  PRODUCT_JEWEL_SHAPE_XS,
} from "@/components/products/productJewelShape";
import { cn } from "@/lib/utils";

type CustomerAddressListProps = {
  addresses: CustomerAddress[];
  onEdit: (address: CustomerAddress) => void;
};

export function CustomerAddressList({ addresses, onEdit }: CustomerAddressListProps) {
  const defaultValue = getDefaultCustomerAddressId(addresses);

  return (
    <Accordion
      type="single"
      collapsible
      defaultValue={defaultValue}
      className="space-y-2.5 sm:space-y-3"
    >
      {addresses.map((address, index) => {
        const lines = formatCustomerAddressLines(address);

        return (
          <AccordionItem
            key={address.id}
            value={address.id}
            className={cn(
              "overflow-hidden border-0 bg-eyoliz-gold/40 p-px transition-all duration-300",
              "data-[state=open]:bg-eyoliz-gold/70 data-[state=open]:drop-shadow-[0_8px_24px_rgba(22,22,22,0.16)]",
              PRODUCT_JEWEL_SHAPE_MD,
            )}
          >
            <div
              className={cn(
                "overflow-hidden bg-eyoliz-white",
                PRODUCT_JEWEL_SHAPE_MD,
              )}
            >
              <AccordionTrigger className="px-3 py-3.5 hover:no-underline sm:px-4 sm:py-4">
                <div className="flex min-w-0 flex-1 items-start gap-3 text-left">
                  <span
                    className={cn(
                      "mt-0.5 flex size-9 shrink-0 items-center justify-center bg-eyoliz-pink/70 text-eyoliz-gold-dark sm:size-10",
                      PRODUCT_JEWEL_SHAPE_SM,
                    )}
                  >
                    <MapPin className="size-4" strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-eyoliz-black">
                        {address.full_name || `Address ${index + 1}`}
                      </p>
                      {address.is_default ? (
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
                    <p className="mt-1 truncate text-sm text-eyoliz-black/50">
                      {[address.address_line_1, address.city].filter(Boolean).join(", ")}
                    </p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-4 border-t border-eyoliz-beige/60 bg-eyoliz-ivory/30 px-3 pb-4 pt-3 text-sm leading-relaxed text-eyoliz-black/70 sm:px-4">
                {lines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                <button
                  type="button"
                  onClick={() => onEdit(address)}
                  className={cn(
                    "group inline-flex p-px transition-all duration-300",
                    PRODUCT_JEWEL_SHAPE_XS,
                    "bg-eyoliz-gold/55 hover:bg-eyoliz-gold-dark",
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex h-8 items-center gap-1.5 bg-eyoliz-white px-3.5 text-[10px] font-semibold tracking-[0.1em] text-eyoliz-black/75 uppercase transition-colors group-hover:bg-eyoliz-champagne sm:text-[11px]",
                      PRODUCT_JEWEL_SHAPE_XS,
                    )}
                  >
                    <Pencil className="size-3.5" strokeWidth={1.5} />
                    Edit Address
                  </span>
                </button>
              </AccordionContent>
            </div>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
