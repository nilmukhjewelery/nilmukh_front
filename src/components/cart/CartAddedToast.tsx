"use client";

import Image from "next/image";
// import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { openDesktopCartDrawer } from "@/components/cart/CartDesktopDrawer";
import {
  NilmukhCheckIcon as Check,
  NilmukhBagIcon as ShoppingBag,
  NilmukhCloseIcon as X,
} from "@/components/shared/NilmukhIcons";
// import { CartMinOrderProgress } from "@/components/cart/CartMinOrderProgress";
// import { useCart } from "@/provider/CartProvider";
import type { Product } from "@/types/Product";

export type CartAddedToastData = {
  product: Product;
  quantity: number;
};

type CartAddedToastProps = {
  toast: CartAddedToastData | null;
  onDismiss: () => void;
};

export function CartAddedToast({ toast, onDismiss }: CartAddedToastProps) {
  // const router = useRouter();
  // const { subtotal } = useCart();

  const viewCart = () => {
    onDismiss();
    /* if (window.matchMedia("(min-width: 1024px)").matches) {
      openDesktopCartDrawer();
      return;
    }
    router.push("/cart"); */
    openDesktopCartDrawer();
  };

  return (
    <AnimatePresence>
      {toast ? (
        <motion.div
          key={toast.product.id}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.96 }}
          transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
          className="pointer-events-auto fixed top-24 right-4 z-[160] w-[min(calc(100vw-2rem),380px)] sm:top-28 sm:right-6"
        >
          <div className="overflow-hidden rounded-2xl border border-eyoliz-gold/35 bg-eyoliz-white shadow-[0_16px_48px_rgba(17,17,17,0.12),0_0_0_1px_rgba(140,104,48,0.15)]">
            <div className="absolute inset-x-0 top-0 h-0.5 bg-linear-to-r from-eyoliz-gold/20 via-eyoliz-gold to-eyoliz-gold/20" />

            <div className="flex items-start gap-3 p-4">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-xl border border-eyoliz-beige/80 bg-eyoliz-ivory">
                <Image
                  src={toast.product.images[0]}
                  alt={toast.product.name}
                  fill
                  sizes="56px"
                  className="object-cover object-center"
                />
              </div>

              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="flex size-5 items-center justify-center rounded-full bg-eyoliz-gold text-white">
                      <Check className="size-3" strokeWidth={2.5} />
                    </span>
                    <p className="text-[10px] font-semibold tracking-[0.16em] text-eyoliz-gold-dark uppercase">
                      Added to cart
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onDismiss}
                    aria-label="Dismiss notification"
                    className="flex size-7 shrink-0 items-center justify-center rounded-full text-eyoliz-black/35 transition-colors hover:bg-eyoliz-champagne hover:text-eyoliz-black"
                  >
                    <X className="size-3.5" strokeWidth={1.5} />
                  </button>
                </div>

                <p className="mt-1 line-clamp-1 font-mono text-base text-eyoliz-black">
                  {toast.product.name}
                </p>
                <p className="mt-0.5 text-xs text-eyoliz-black/50">
                  {toast.quantity} {toast.quantity === 1 ? "item" : "items"} added to your bag
                </p>

                {/* Min order progress hidden on add-to-cart toast
                <div className="mt-3 rounded-xl border border-eyoliz-beige/80 bg-eyoliz-ivory/60 px-3 py-2.5">
                  <CartMinOrderProgress subtotal={subtotal} variant="compact" />
                </div>
                */}

                <button
                  type="button"
                  onClick={viewCart}
                  className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-full bg-eyoliz-black px-4 text-[10px] font-semibold tracking-[0.14em] text-eyoliz-white uppercase transition-colors hover:bg-eyoliz-charcoal"
                >
                  <ShoppingBag className="size-3" strokeWidth={1.5} />
                  View cart
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
