"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { formatPrice } from "@/lib/formatPrice";
import { getProductHref } from "@/lib/productSlug";
import { useCart } from "@/provider/CartProvider";
import type { Product } from "@/types/Product";
import { cn } from "@/lib/utils";
import {
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
  PRODUCT_JEWEL_SHAPE_XS,
} from "@/components/products/productJewelShape";

const QTY_DEBOUNCE_MS = 450;

type CartItemRowProps = {
  product: Product;
  quantity: number;
  boxQuantity?: number;
};

export function CartItemRow({ product, quantity, boxQuantity = 0 }: CartItemRowProps) {
  const { updateQuantity, removeFromCart, isLoading } = useCart();
  const [displayQty, setDisplayQty] = useState(quantity);
  const [qtyDraft, setQtyDraft] = useState(String(quantity));
  const [removing, setRemoving] = useState(false);

  const displayQtyRef = useRef(quantity);
  const serverQtyRef = useRef(quantity);
  const debounceRef = useRef<number | null>(null);
  const flushingRef = useRef(false);

  serverQtyRef.current = quantity;

  const hasStockInfo = product.availableStock != null;
  const maxStock = product.availableStock ?? 0;
  const noStockToAdd =
    hasStockInfo && (maxStock <= 0 || displayQty >= maxStock);
  const busy = removing || isLoading;

  const clearDebounce = useCallback(() => {
    if (debounceRef.current != null) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
  }, []);

  const setLocalQty = useCallback((next: number) => {
    displayQtyRef.current = next;
    setDisplayQty(next);
    setQtyDraft(String(next));
  }, []);

  // Sync from server when we are not holding local pending edits.
  useEffect(() => {
    if (debounceRef.current != null || flushingRef.current) return;
    setLocalQty(quantity);
  }, [quantity, setLocalQty]);

  useEffect(() => {
    return () => clearDebounce();
  }, [clearDebounce]);

  const flushQuantity = useCallback(async () => {
    const next = displayQtyRef.current;
    if (next < 1) return;
    if (next === serverQtyRef.current) return;

    flushingRef.current = true;
    try {
      await updateQuantity(product.id, next, boxQuantity || undefined);
    } finally {
      flushingRef.current = false;
      // If user kept clicking during the request, leave the newer local value.
      if (debounceRef.current == null && displayQtyRef.current === next) {
        // Refetch may still be in flight; keep local until `quantity` prop catches up.
      }
    }
  }, [boxQuantity, product.id, updateQuantity]);

  const scheduleFlush = useCallback(() => {
    clearDebounce();
    debounceRef.current = window.setTimeout(() => {
      debounceRef.current = null;
      void flushQuantity();
    }, QTY_DEBOUNCE_MS);
  }, [clearDebounce, flushQuantity]);

  const handleRemove = async () => {
    if (busy) return;
    clearDebounce();
    setRemoving(true);
    try {
      await removeFromCart(product.id, boxQuantity || undefined);
    } finally {
      setRemoving(false);
    }
  };

  const bumpQuantity = (delta: number) => {
    if (removing) return;

    let next = displayQtyRef.current + delta;
    if (next < 1) {
      void handleRemove();
      return;
    }
    if (maxStock > 0) next = Math.min(next, maxStock);
    if (next === displayQtyRef.current) return;

    setLocalQty(next);
    scheduleFlush();
  };

  const commitDraftQuantity = (nextRaw: number) => {
    if (Number.isNaN(nextRaw) || nextRaw < 1) {
      setQtyDraft(String(displayQtyRef.current));
      return;
    }
    let next = nextRaw;
    if (maxStock > 0) next = Math.min(next, maxStock);
    if (next === displayQtyRef.current) {
      setQtyDraft(String(displayQtyRef.current));
      return;
    }
    setLocalQty(next);
    scheduleFlush();
  };

  const lineTotal = product.price * displayQty;
  const totalPieces = boxQuantity > 0 ? displayQty * boxQuantity : displayQty;
  const discount =
    product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) * 100,
        )
      : 0;

  return (
    <article
      className={cn(
        "flex gap-2.5 border border-eyoliz-beige/70 bg-eyoliz-white p-2.5 transition-colors hover:border-eyoliz-gold/40 sm:gap-3 sm:p-3",
        PRODUCT_JEWEL_SHAPE_MD,
      )}
    >
      <Link
        prefetch={false}
        href={getProductHref(product)}
        className={cn(
          "relative size-16 shrink-0 overflow-hidden bg-eyoliz-ivory ring-1 ring-eyoliz-beige/70 sm:size-[72px]",
          PRODUCT_JEWEL_SHAPE_SM,
        )}
      >
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes="72px"
          className="object-cover object-center"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <Link prefetch={false} href={getProductHref(product)}>
              <h3 className="line-clamp-2 text-[12px] leading-snug font-medium text-eyoliz-black transition-colors hover:text-eyoliz-gold-dark sm:text-[13px]">
                {product.name}
              </h3>
            </Link>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] text-eyoliz-black/45 sm:text-[11px]">
              {product.category ? (
                <span className="font-medium tracking-wide text-eyoliz-gold-dark uppercase">
                  {product.category}
                </span>
              ) : null}
              {boxQuantity > 0 ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Pack {boxQuantity}</span>
                </>
              ) : null}
              {discount > 0 ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-emerald-700">{discount}% off</span>
                </>
              ) : null}
            </div>
          </div>

          {displayQty > 1 ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                void handleRemove();
              }}
              aria-label={`Remove ${product.name} from cart`}
              className={cn(
                "flex size-7 shrink-0 items-center justify-center text-red-500/70 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50",
                PRODUCT_JEWEL_SHAPE_SM,
              )}
            >
              <Trash2 className="size-3.5" strokeWidth={1.5} />
            </button>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-2">
          <div
            className={cn(
              "inline-flex h-8 shrink-0 p-px sm:h-9",
              PRODUCT_JEWEL_SHAPE_SM,
              noStockToAdd ? "bg-red-500" : "bg-eyoliz-beige",
            )}
          >
            <div
              className={cn(
                "flex h-full items-stretch overflow-hidden",
                PRODUCT_JEWEL_SHAPE_SM,
                noStockToAdd ? "bg-red-50" : "bg-eyoliz-ivory",
              )}
            >
              {displayQty <= 1 ? (
                <button
                  type="button"
                  aria-label={`Remove ${product.name} from cart`}
                  disabled={busy}
                  onClick={() => {
                    void handleRemove();
                  }}
                  className={cn(
                    "flex size-8 items-center justify-center transition-colors sm:size-9",
                    "text-red-500/80 hover:bg-red-50 hover:text-red-600 disabled:opacity-50",
                  )}
                >
                  <Trash2 className="size-3.5" strokeWidth={1.5} />
                </button>
              ) : (
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={removing}
                  onClick={() => bumpQuantity(-1)}
                  className={cn(
                    "flex size-8 items-center justify-center transition-colors sm:size-9",
                    "text-eyoliz-black/55 hover:text-eyoliz-black disabled:opacity-40",
                  )}
                >
                  <Minus className="size-4" strokeWidth={1.5} />
                </button>
              )}
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                aria-label="Quantity"
                disabled={removing}
                value={qtyDraft}
                onChange={(e) => setQtyDraft(e.target.value.replace(/\D/g, ""))}
                onFocus={(e) => e.currentTarget.select()}
                onBlur={() => {
                  commitDraftQuantity(
                    Number.parseInt(qtyDraft.replace(/\D/g, ""), 10),
                  );
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                }}
                className={cn(
                  "w-8 min-w-7 bg-transparent text-center text-[11px] font-semibold outline-none disabled:opacity-50 sm:w-9 sm:text-xs",
                  noStockToAdd ? "text-red-600" : "text-eyoliz-black",
                )}
              />
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={removing || noStockToAdd}
                onClick={() => bumpQuantity(1)}
                className={cn(
                  "flex size-8 items-center justify-center transition-colors sm:size-9",
                  noStockToAdd
                    ? "cursor-not-allowed text-red-500 opacity-70"
                    : "text-eyoliz-black/55 hover:text-eyoliz-black disabled:opacity-40",
                )}
              >
                <Plus className="size-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <div className="text-right">
            <p
              className={cn(
                "inline-flex items-center bg-eyoliz-pink px-2 py-0.5 text-[13px] font-bold text-eyoliz-black sm:text-sm",
                PRODUCT_JEWEL_SHAPE_XS,
              )}
            >
              {formatPrice(lineTotal)}
            </p>
            {boxQuantity > 0 ? (
              <p className="mt-0.5 text-[10px] font-medium text-eyoliz-black/55">
                <span className="text-eyoliz-black">{displayQty}</span>
                {" × "}
                <span className="text-eyoliz-black">{boxQuantity}</span>
                {" = "}
                <span className="font-semibold text-eyoliz-gold-dark">{totalPieces}</span>
                {" Qty"}
              </p>
            ) : null}

            {displayQty > 1 ? (
              <p className="text-[10px] text-eyoliz-black/40">
                {formatPrice(product.price)} each
              </p>
            ) : product.originalPrice > product.price ? (
              <p className="text-[10px] text-eyoliz-black/35 line-through">
                {formatPrice(product.originalPrice)}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
