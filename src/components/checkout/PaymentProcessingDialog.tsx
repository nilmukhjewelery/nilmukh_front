"use client";

import { useEffect } from "react";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { cn } from "@/lib/utils";
import { PRODUCT_JEWEL_SHAPE } from "@/components/products/productJewelShape";

type PaymentProcessingDialogProps = {
  open: boolean;
};

function blockEvent(event: React.SyntheticEvent) {
  event.preventDefault();
  event.stopPropagation();
}

export function PaymentProcessingDialog({ open }: PaymentProcessingDialogProps) {
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", onBeforeUnload);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-[#1a1214]/55 backdrop-blur-[2px]"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="payment-processing-title"
      onClick={blockEvent}
      onPointerDown={blockEvent}
      onMouseDown={blockEvent}
    >
      <div
        className={cn(
          "relative mx-4 w-full max-w-md bg-eyoliz-gold/55 p-px shadow-[0_20px_56px_rgba(22,22,22,0.18)]",
          PRODUCT_JEWEL_SHAPE,
        )}
        onClick={blockEvent}
        onPointerDown={blockEvent}
      >
        <div
          className={cn(
            "relative overflow-hidden bg-eyoliz-cream px-6 py-7 text-center",
            PRODUCT_JEWEL_SHAPE,
          )}
        >
          <div className="relative">
            <NilmukhLoader className="mx-auto mb-3 size-8 text-eyoliz-gold-dark"/>
            <h2
              id="payment-processing-title"
              className="font-mono text-xl text-eyoliz-black"
            >
              Payment…
            </h2>
            <p className="mt-2 text-sm text-eyoliz-black/55">
              Please do not close this window.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
