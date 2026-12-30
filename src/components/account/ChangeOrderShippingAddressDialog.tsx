"use client";

import { useEffect, useState } from "react";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import Link from "next/link";
import { toast } from "sonner";
import { CheckoutAddressSelector } from "@/components/checkout/CheckoutAddressSelector";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
} from "@/components/products/productJewelShape";
import {
  getCustomerAddressErrorMessage,
  useGetMyAddresses,
} from "@/hooks/useCustomerAddress";
import {
  getOrderErrorMessage,
  useUpdateCustomerOrderShippingAddress,
} from "@/hooks/useOrder";
import { cn } from "@/lib/utils";

type ChangeOrderShippingAddressDialogProps = {
  orderId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentAddressId?: string | null;
};

export function ChangeOrderShippingAddressDialog({
  orderId,
  open,
  onOpenChange,
  currentAddressId,
}: ChangeOrderShippingAddressDialogProps) {
  const { data: addresses = [], isLoading, isError, error } = useGetMyAddresses(open);
  const updateAddress = useUpdateCustomerOrderShippingAddress(orderId);
  const [selectedAddressId, setSelectedAddressId] = useState<string>();

  useEffect(() => {
    if (!open) return;
    if (currentAddressId && addresses.some((a) => a.id === currentAddressId)) {
      setSelectedAddressId(currentAddressId);
      return;
    }
    const fallback = addresses.find((a) => a.is_default)?.id ?? addresses[0]?.id;
    setSelectedAddressId(fallback);
  }, [open, currentAddressId, addresses]);

  const handleSave = async () => {
    if (!selectedAddressId || updateAddress.isPending) return;
    if (selectedAddressId === currentAddressId) {
      onOpenChange(false);
      return;
    }

    try {
      await updateAddress.mutateAsync(selectedAddressId);
      toast.message("Shipping address updated");
      onOpenChange(false);
    } catch (err) {
      toast.error(
        getOrderErrorMessage(err, "Unable to update shipping address."),
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "flex max-h-[min(92vh,720px)] w-[calc(100%-1.25rem)] flex-col gap-0 overflow-hidden border-eyoliz-beige/80 bg-eyoliz-ivory p-0 sm:max-w-2xl",
          PRODUCT_JEWEL_SHAPE_MD,
        )}
      >
        <DialogHeader className="shrink-0 space-y-1.5 border-b border-eyoliz-beige/70 bg-eyoliz-cream/60 px-5 py-4 pr-12 sm:px-7 sm:py-5">
          <DialogTitle className="font-serif text-lg text-eyoliz-black sm:text-xl">
            Change shipping address
          </DialogTitle>
          <DialogDescription className="text-[13px] leading-relaxed text-eyoliz-black/55 sm:text-sm">
            Choose a saved address for this order. Available in Processing or Accept stage.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
          {isLoading ? (
            <div className="flex min-h-[220px] items-center justify-center gap-2 text-sm text-eyoliz-black/45">
              <NilmukhLoader className="size-4 text-eyoliz-gold-dark"/>
              Loading addresses…
            </div>
          ) : isError ? (
            <p className="py-10 text-center text-sm text-red-600">
              {getCustomerAddressErrorMessage(error, "Unable to load addresses.")}
            </p>
          ) : addresses.length === 0 ? (
            <div
              className={cn(
                "border border-dashed border-eyoliz-beige px-4 py-10 text-center",
                PRODUCT_JEWEL_SHAPE_MD,
              )}
            >
              <p className="text-sm text-eyoliz-black/50">
                No saved addresses yet. Add one to update this order.
              </p>
              <Link
                prefetch={false}
                href={`/account/addresses/new?redirect=/account/orders/${orderId}`}
                className="mt-4 inline-flex text-xs font-semibold tracking-wide text-eyoliz-gold-dark uppercase underline-offset-2 hover:underline"
              >
                Add a new address
              </Link>
            </div>
          ) : (
            <CheckoutAddressSelector
              addresses={addresses}
              selectedAddressId={selectedAddressId}
              onSelect={setSelectedAddressId}
              addAddressHref={`/account/addresses/new?redirect=/account/orders/${orderId}`}
            />
          )}
        </div>

        <DialogFooter
          className={cn(
            "mx-0 mb-0 shrink-0 flex-row justify-end gap-2 rounded-none border-t border-eyoliz-beige/70 bg-eyoliz-white px-5 py-4 sm:px-7",
          )}
        >
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className={cn(
              "h-10 border-eyoliz-beige bg-eyoliz-white px-5 text-[11px] font-semibold tracking-[0.1em] text-eyoliz-black/70 uppercase",
              PRODUCT_JEWEL_SHAPE_SM,
            )}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => void handleSave()}
            disabled={
              !selectedAddressId ||
              updateAddress.isPending ||
              isLoading ||
              addresses.length === 0
            }
            className={cn(
              "h-10 bg-eyoliz-gold-dark px-5 text-[11px] font-semibold tracking-[0.1em] text-white uppercase hover:bg-eyoliz-black",
              PRODUCT_JEWEL_SHAPE_SM,
            )}
          >
            {updateAddress.isPending ? (
              <NilmukhLoader className="size-3.5"/>
            ) : null}
            Save address
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
