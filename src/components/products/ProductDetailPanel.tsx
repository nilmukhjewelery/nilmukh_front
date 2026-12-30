"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { FileText, Minus, Plus, Tag } from "lucide-react";
import {
  NilmukhChevronRightIcon as ChevronRight,
  NilmukhStarIcon as Star,
  NilmukhVideoIcon as Video,
} from "@/components/shared/NilmukhIcons";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
// import { ProductBoxOptionPicker } from "@/components/products/ProductBoxOptionPicker";
import { ProductLongDescription } from "@/components/products/ProductLongDescription";
import { formatPrice } from "@/lib/formatPrice";
import { getProductHref } from "@/lib/productSlug";
import { getDefaultBoxQty, resolveSelectedBox } from "@/lib/productBoxSelection";
import { markPreserveProductOrder } from "@/lib/productShuffleSeed";
import { useCartAddBurst } from "@/hooks/useCartAddBurst";
import { useCart } from "@/provider/CartProvider";
import type { ProductDetail } from "@/types/ProductDetail";
import { cn } from "@/lib/utils";
import { PRODUCT_JEWEL_SHAPE_MD } from "@/components/products/productJewelShape";

type ProductDetailPanelProps = {
  product: ProductDetail;
  variant?: "modal" | "page";
  showViewDetailsLink?: boolean;
  onViewDetailsClick?: () => void;
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            "size-3.5",
            i < Math.round(rating)
              ? "fill-eyoliz-gold text-eyoliz-gold"
              : "fill-eyoliz-beige text-eyoliz-beige",
          )}
          strokeWidth={0}
        />
      ))}
    </div>
  );
}

export function ProductDetailPanel({
  product,
  variant = "modal",
  showViewDetailsLink = false,
  onViewDetailsClick,
}: ProductDetailPanelProps) {
  const [quantity, setQuantity] = useState(1);
  const [qtyDraft, setQtyDraft] = useState("1");
  const { addToCart, getQuantity } = useCart();
  const { buttonRef, buttonPulseKey, spawnCartBurst, burstPortal, easeOut } =
    useCartAddBurst();
  const defaultSize =
    product.sizes.find((s) => s.inStock)?.label ?? product.sizes[0]?.label ?? "";
  const [selectedSize, setSelectedSize] = useState(defaultSize);
  const [selectedBoxQty, setSelectedBoxQty] = useState(() =>
    getDefaultBoxQty(product.boxOptions),
  );

  const isPage = variant === "page";

  const selectedBox = useMemo(
    () => resolveSelectedBox(product.boxOptions, selectedBoxQty),
    [product.boxOptions, selectedBoxQty],
  );

  const displayPrice = selectedBox?.price ?? product.price;
  const discount =
    product.originalPrice > displayPrice
      ? Math.round(((product.originalPrice - displayPrice) / product.originalPrice) * 100)
      : 0;
  const canPurchase = Boolean(selectedBox?.inStock);
  const maxBoxes = selectedBox?.boxCount ?? 0;
  const totalPieces =
    selectedBoxQty > 0 ? quantity * selectedBoxQty : quantity;

  const cartQuantity = getQuantity(
    product.id,
    selectedBoxQty > 0 ? selectedBoxQty : undefined,
  );

  useEffect(() => {
    setSelectedSize(
      product.sizes.find((s) => s.inStock)?.label ?? product.sizes[0]?.label ?? "",
    );
    setSelectedBoxQty(getDefaultBoxQty(product.boxOptions));
  }, [product.id, product.boxOptions, product.sizes]);

  useEffect(() => {
    const next = cartQuantity > 0 ? cartQuantity : 1;
    const capped = maxBoxes > 0 ? Math.min(next, maxBoxes) : next;
    setQuantity(capped);
    setQtyDraft(String(capped));
  }, [product.id, selectedBoxQty, cartQuantity, maxBoxes]);

  const commitQuantity = useCallback(
    (raw: string) => {
      const parsed = Number.parseInt(raw.replace(/\D/g, ""), 10);
      let next = Number.isNaN(parsed) || parsed < 1 ? 1 : parsed;
      if (maxBoxes > 0) next = Math.min(maxBoxes, next);
      setQuantity(next);
      setQtyDraft(String(next));
    },
    [maxBoxes],
  );

  /* const handleBoxSelect = useCallback((qtyPerBox: number) => {
    setSelectedBoxQty(qtyPerBox);
  }, []); */

  const handleAddToCart = useCallback(() => {
    if (!canPurchase || !selectedBox) return;
    const previousPieces =
      selectedBoxQty > 0 ? cartQuantity * selectedBoxQty : cartQuantity;
    const burstQty = Math.max(1, Math.abs(totalPieces - previousPieces) || totalPieces);
    spawnCartBurst(burstQty);
    addToCart(
      { ...product, price: displayPrice },
      quantity,
      { boxQuantity: selectedBox.qtyPerBox, mode: "replace" },
    );
  }, [
    addToCart,
    canPurchase,
    cartQuantity,
    displayPrice,
    product,
    quantity,
    selectedBox,
    selectedBoxQty,
    spawnCartBurst,
    totalPieces,
  ]);

  return (
    <div className="relative flex h-full flex-col">
      {burstPortal}
      <div className="eyoliz-scrollbar-hide flex-1 overflow-y-auto pr-1">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-medium tracking-[0.2em] text-eyoliz-gold-dark uppercase">
              {product.category}
            </p>
            <h2
              className={cn(
                "mt-1 font-mono text-eyoliz-black",
                isPage ? "text-3xl lg:text-4xl" : "text-xl sm:text-2xl",
              )}
            >
              {product.name}
            </h2>
          </div>
          <div className="shrink-0 text-right">
            <p
              className={cn(
                "font-mono font-semibold text-eyoliz-black",
                isPage ? "text-2xl lg:text-3xl" : "text-xl",
              )}
            >
              {formatPrice(displayPrice)}
            </p>
            {discount > 0 ? (
              <div className="mt-0.5 flex items-center justify-end gap-1.5 text-xs">
                <span className="text-[#9A9288] line-through">
                  {formatPrice(product.originalPrice)}
                </span>
                <span className="font-semibold text-[#8C6830]">{discount}% off</span>
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-2 flex items-center gap-2">
          <StarRating rating={product.rating} />
          <span className="text-sm text-eyoliz-black/50">
            {product.rating} | {product.reviews} {product.reviews === 1 ? "review" : "reviews"}
          </span>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-eyoliz-black/65">
          {product.shortDescription}
        </p>

        {/* Wholesale box picker commented out for retail-first storefront
        <ProductBoxOptionPicker
          options={product.boxOptions}
          selectedQty={selectedBoxQty}
          onSelect={handleBoxSelect}
        />
        */}

        {/* Minimal Free-Size & Material Highlights commented out per user request
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EFE9DF] bg-[#FAF7F2] px-3 py-1 text-[11px] font-medium text-[#161616]">
            <Sparkles className="size-3 text-[#8C6830]" strokeWidth={1.75} />
            Free Size / Adjustable
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EFE9DF] bg-[#FAF7F2] px-3 py-1 text-[11px] font-medium text-[#161616]">
            <Droplets className="size-3 text-[#8C6830]" strokeWidth={1.75} />
            Waterproof &amp; Anti-Tarnish
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EFE9DF] bg-[#FAF7F2] px-3 py-1 text-[11px] font-medium text-[#161616]">
            <ShieldCheck className="size-3 text-[#8C6830]" strokeWidth={1.75} />
            Skin-Safe Stainless Steel
          </span>
        </div>
        */}

        {product.sizes.length > 0 ? (
          <div className="mt-4">
            <p className="text-sm font-medium text-eyoliz-black">
              Size — <span className="font-normal text-eyoliz-black/60">{selectedSize}</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size.label}
                  type="button"
                  disabled={!size.inStock}
                  onClick={() => setSelectedSize(size.label)}
                  className={cn(
                    "relative min-w-11 rounded-lg border-2 px-3 py-2 text-sm font-medium transition-all duration-300",
                    !size.inStock && "cursor-not-allowed opacity-40 line-through",
                    selectedSize === size.label && size.inStock
                      ? "border-eyoliz-black bg-eyoliz-champagne/50"
                      : size.inStock
                        ? "border-eyoliz-beige hover:border-eyoliz-gold/50"
                        : "border-eyoliz-beige bg-eyoliz-champagne/30",
                  )}
                >
                  {size.label}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-2 flex items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium",
              product.inStock && canPurchase
                ? "bg-emerald-50 text-emerald-700"
                : "bg-red-50 text-red-600",
            )}
          >
            <span
              className={cn(
                "size-2 rounded-full",
                product.inStock && canPurchase ? "bg-emerald-500" : "bg-red-500",
              )}
            />
            {product.inStock && canPurchase
              ? "In stock, ready to ship"
              : "Out of stock"}
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-3">
          <div className={cn("bg-eyoliz-beige p-px", PRODUCT_JEWEL_SHAPE_MD)}>
            <div
              className={cn(
                "flex h-11 items-center bg-eyoliz-white",
                PRODUCT_JEWEL_SHAPE_MD,
              )}
            >
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => {
                  setQuantity((q) => {
                    const next = Math.max(1, q - 1);
                    setQtyDraft(String(next));
                    return next;
                  });
                }}
                className="flex size-11 items-center justify-center text-eyoliz-black/60 transition-colors hover:text-eyoliz-black"
              >
                <Minus className="size-4" strokeWidth={1.5} />
              </button>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                aria-label="Quantity"
                value={qtyDraft}
                onChange={(e) => setQtyDraft(e.target.value.replace(/\D/g, ""))}
                onBlur={() => commitQuantity(qtyDraft)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                }}
                className="w-10 min-w-8 bg-transparent text-center text-sm font-medium text-eyoliz-black outline-none"
              />
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => {
                  setQuantity((q) => {
                    const next = maxBoxes > 0 ? Math.min(maxBoxes, q + 1) : q + 1;
                    setQtyDraft(String(next));
                    return next;
                  });
                }}
                disabled={maxBoxes > 0 && quantity >= maxBoxes}
                className="flex size-11 items-center justify-center text-eyoliz-black/60 transition-colors hover:text-eyoliz-black disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus className="size-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <div className="relative min-w-0 flex-1 overflow-hidden">
            <AnimatePresence>
              {buttonPulseKey > 0 ? (
                <>
                  <motion.span
                    key={`qv-ring-a-${buttonPulseKey}`}
                    initial={{ scale: 0.96, opacity: 0.65 }}
                    animate={{ scale: 1.08, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.05, ease: easeOut }}
                    className={cn(
                      "pointer-events-none absolute inset-0 border-2 border-eyoliz-gold",
                      PRODUCT_JEWEL_SHAPE_MD,
                    )}
                    aria-hidden="true"
                  />
                  <motion.span
                    key={`qv-ring-b-${buttonPulseKey}`}
                    initial={{ scale: 0.96, opacity: 0.4 }}
                    animate={{ scale: 1.14, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.25, ease: easeOut, delay: 0.08 }}
                    className={cn(
                      "pointer-events-none absolute inset-0 border border-eyoliz-pink",
                      PRODUCT_JEWEL_SHAPE_MD,
                    )}
                    aria-hidden="true"
                  />
                </>
              ) : null}
            </AnimatePresence>

            <motion.button
              ref={buttonRef}
              type="button"
              disabled={!canPurchase}
              onClick={handleAddToCart}
              animate={
                buttonPulseKey > 0
                  ? { scale: [1, 1.02, 0.99, 1.01, 1] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.85, ease: easeOut }}
              className={cn(
                "relative z-10 inline-flex h-11 w-full items-center justify-center border-0 px-8 text-xs font-semibold tracking-[0.16em] uppercase shadow-[0_6px_18px_rgba(22,22,22,0.25)] transition-colors",
                PRODUCT_JEWEL_SHAPE_MD,
                canPurchase
                  ? "bg-eyoliz-black text-eyoliz-white hover:bg-eyoliz-gold-dark"
                  : "cursor-not-allowed bg-eyoliz-black/25 text-eyoliz-white/70",
              )}
            >
              {canPurchase ? "Add to Cart" : "Out of Stock"}
            </motion.button>
          </div>
        </div>

        {/* Wholesale piece multiplier commented out for retail-first storefront
        {selectedBoxQty > 0 && product.boxOptions.length > 0 ? (
          <p className="mt-2.5 text-sm font-medium text-eyoliz-black/60">
            <span className="text-eyoliz-black">{quantity}</span>
            {" × "}
            <span className="text-eyoliz-black">{selectedBoxQty}</span>
            {" = "}
            <span className="font-semibold text-eyoliz-gold-dark">
              {totalPieces}
            </span>
            {" Qty"}
          </p>
        ) : null}
        */}

        <Accordion type="multiple" className="mt-2 w-full" defaultValue={isPage ? ["about", "specs", "shipping-returns"] : []}>
          <AccordionItem value="about" className="border-eyoliz-beige/80">
            <AccordionTrigger className="py-4 text-xs font-semibold tracking-[0.14em] text-eyoliz-black uppercase hover:no-underline">
              <span className="flex items-center gap-2">
                <FileText className="size-4 text-eyoliz-gold-dark" strokeWidth={1.5} />
                About the Product
              </span>
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <ProductLongDescription
                content={product.longDescription}
                className="space-y-3"
                itemClassName="text-sm leading-relaxed text-eyoliz-black/65"
              />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="specs" className="border-eyoliz-beige/80">
            <AccordionTrigger className="py-4 text-xs font-semibold tracking-[0.14em] text-eyoliz-black uppercase hover:no-underline">
              <span className="flex items-center gap-2">
                <ChevronRight className="size-4 text-eyoliz-gold-dark" strokeWidth={1.5} />
                Specifications
              </span>
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <dl className="space-y-2.5">
                {product.specifications.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex justify-between gap-4 border-b border-eyoliz-beige/60 py-2 text-sm last:border-0"
                  >
                    <dt className="text-eyoliz-black/50">{spec.label}</dt>
                    <dd className="text-right font-medium text-eyoliz-black">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="offers" className="border-eyoliz-beige/80">
            <AccordionTrigger className="py-4 text-xs font-semibold tracking-[0.14em] text-eyoliz-black uppercase hover:no-underline">
              <span className="flex items-center gap-2">
                <Tag className="size-4 text-eyoliz-gold-dark" strokeWidth={1.5} />
                Offers
              </span>
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <ul className="space-y-1 text-sm text-eyoliz-black/65">
                {product.offers.map((offer) => (
                  <li key={offer} className="flex items-start gap-2">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-eyoliz-gold" />
                    {offer}
                  </li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="shipping-returns" className="border-eyoliz-beige/80">
            <AccordionTrigger className="py-4 text-xs font-semibold tracking-[0.14em] text-eyoliz-black uppercase hover:no-underline">
              <span className="flex items-center gap-2">
                <Video className="size-4 text-eyoliz-gold-dark" strokeWidth={1.5} />
                Shipping &amp; Return Policy
              </span>
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <ul className="space-y-2 text-sm leading-relaxed text-eyoliz-black/70">
                <li className="flex items-start gap-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-eyoliz-gold" />
                  <span>
                    <strong className="font-medium text-eyoliz-black">Free Shipping:</strong>{" "}
                    Complimentary insured delivery on orders ₹1,000 and above across India.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-eyoliz-gold" />
                  <span>
                    <strong className="font-medium text-eyoliz-black">Prepaid Only:</strong>{" "}
                    100% secure checkout via UPI, Cards &amp; Net Banking.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-eyoliz-gold" />
                  <span>
                    <strong className="font-medium text-eyoliz-black">Damaged Item Return:</strong>{" "}
                    Accepted only for damaged products reported on the{" "}
                    <strong className="font-medium text-eyoliz-black">same day of delivery</strong>,
                    strictly with a continuous, uncut parcel-opening video from the sealed package
                    showing the damage.
                  </span>
                </li>
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      {showViewDetailsLink ? (
        <div className="mt-2 border-t border-eyoliz-beige/80 pt-4">
          <Link 
prefetch={false} 
            href={getProductHref(product)}
            onClick={() => {
              markPreserveProductOrder();
              onViewDetailsClick?.();
            }}
            className="inline-flex items-center gap-1 text-sm font-medium text-eyoliz-black transition-colors hover:text-eyoliz-gold-dark"
          >
            View full details
            <ChevronRight className="size-4" strokeWidth={1.5} />
          </Link>
        </div>
      ) : null}
    </div>
  );
}
