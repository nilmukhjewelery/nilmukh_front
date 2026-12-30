"use client";

import Link from "next/link";
import Image from "next/image";
import { Trash2 } from "lucide-react";
import {
  NilmukhHeartIcon as Heart,
  NilmukhBagIcon as ShoppingBag,
  NilmukhCloseIcon as X,
} from "@/components/shared/NilmukhIcons";
import { useWishlist } from "@/provider/WishlistProvider";
import { useCart } from "@/provider/CartProvider";
import { resolveProductImageSrc } from "@/lib/productImage";
import { formatPrice } from "@/lib/formatPrice";
import { getProductHref } from "@/lib/productSlug";

export function WishlistDrawer() {
  const { items, count, isDrawerOpen, closeDrawer, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (!isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex justify-end" role="dialog" aria-modal="true" aria-label="Wishlist">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FDFBF7] shadow-2xl transition-transform duration-300">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EFE9DF] px-5 py-4">
          <div className="flex items-center gap-2">
            <Heart className="size-4 text-[#8C6830]" fill="#8C6830" />
            <h2 className="font-serif text-lg tracking-wide text-[#161616]">
              My Wishlist <span className="font-sans text-xs text-[#78726A]">({count})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="flex size-8 items-center justify-center rounded-full text-[#78726A] transition-colors hover:bg-[#F2ECE1] hover:text-[#161616]"
            aria-label="Close wishlist"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 eyoliz-scrollbar-hide">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-[#F7F2EA] text-[#8C6830]">
                <Heart className="size-6 stroke-[1.5]" />
              </div>
              <h3 className="mt-4 font-serif text-lg text-[#161616]">Your wishlist is empty</h3>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#78726A]">
                Explore our fine jewellery collections and save your favourite timeless pieces.
              </p>
              <Link
                href="/shop"
                onClick={closeDrawer}
                className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-[#161616] px-6 text-xs font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#8C6830]"
              >
                Discover Collection
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((product) => {
                const imageSrc = resolveProductImageSrc(product.images[0]);
                const href = getProductHref(product);

                return (
                  <div
                    key={product.id}
                    className="flex gap-3.5 border-b border-[#EFE9DF] pb-4 last:border-none"
                  >
                    <Link
                      href={href}
                      onClick={closeDrawer}
                      className="relative size-20 shrink-0 overflow-hidden rounded-md bg-[#F7F2EA]"
                    >
                      <Image
                        src={imageSrc}
                        alt={product.name}
                        fill
                        sizes="80px"
                        className="object-cover object-center"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <Link
                          href={href}
                          onClick={closeDrawer}
                          className="line-clamp-2 text-xs font-medium text-[#161616] transition-colors hover:text-[#8C6830]"
                        >
                          {product.name}
                        </Link>
                        <div className="mt-1 flex items-baseline gap-2">
                          <span className="text-sm font-semibold text-[#161616]">
                            {formatPrice(product.price)}
                          </span>
                          {product.originalPrice > product.price && (
                            <span className="text-xs text-[#78726A] line-through">
                              {formatPrice(product.originalPrice)}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await addToCart(product, 1);
                            removeFromWishlist(product.id);
                          }}
                          className="flex h-7 items-center gap-1.5 rounded-full bg-[#161616] px-3 text-[10px] font-semibold tracking-wider text-white uppercase transition-colors hover:bg-[#8C6830]"
                        >
                          <ShoppingBag className="size-3" />
                          Move to Bag
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromWishlist(product.id)}
                          className="flex size-7 items-center justify-center text-[#78726A] transition-colors hover:text-red-500"
                          aria-label={`Remove ${product.name} from wishlist`}
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-[#EFE9DF] p-4">
            <Link
              href="/shop"
              onClick={closeDrawer}
              className="flex h-11 w-full items-center justify-center rounded-full bg-[#161616] text-xs font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#8C6830]"
            >
              Continue Shopping
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
