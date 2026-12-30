"use client";

// import Link from "next/link";
// import Image from "next/image";
// import { ArrowRight, ShoppingBag } from "lucide-react";
import { NilmukhBagIcon as ShoppingBag } from "@/components/shared/NilmukhIcons";
import { usePathname } from "next/navigation";
import { openDesktopCartDrawer } from "@/components/cart/CartDesktopDrawer";
// import { cartItemToProduct } from "@/lib/mapProduct";
// import { formatPrice } from "@/lib/formatPrice";
// import { getProductHref } from "@/lib/productSlug";
import { useCart } from "@/provider/CartProvider";
// import { useAuth } from "@/provider/AuthProvider";
// import { HeaderDropdownPanel } from "@/components/shared/HeaderDropdownPanel";
import { PRODUCT_JEWEL_SHAPE_SM } from "@/components/products/productJewelShape";
// import { useHeaderDropdown } from "@/hooks/useHeaderDropdown";
import { cn } from "@/lib/utils";

/** ~4 compact cart rows visible; additional items scroll inside the panel */
// const CART_ITEM_ROW_HEIGHT_PX = 60;
// const CART_ITEM_GAP_PX = 6;
// const CART_LIST_VISIBLE_ROWS = 4;
// const CART_LIST_MAX_HEIGHT_PX =
//   CART_ITEM_ROW_HEIGHT_PX * CART_LIST_VISIBLE_ROWS +
//   CART_ITEM_GAP_PX * (CART_LIST_VISIBLE_ROWS - 1);

type CartNavLinkProps = {
  className?: string;
  showLabel?: boolean;
  onClick?: () => void;
};

export function CartNavLink({
  className,
  showLabel = false,
  onClick,
}: CartNavLinkProps) {
  // const router = useRouter();
  const pathname = usePathname() ?? "/";
  // const { items, totalQuantity, subtotal, hydrated: cartHydrated } = useCart();
  const { totalQuantity } = useCart();
  // const { containerRef, panelRef, open, panelTop, panelRight, overlayTop, toggle, close } =
  //   useHeaderDropdown();
  const isActive = pathname === "/cart" || pathname.startsWith("/cart/");

  const handleClick = () => {
    onClick?.();
    /* if (window.matchMedia("(min-width: 1024px)").matches) {
      openDesktopCartDrawer();
      return;
    }
    router.push("/cart"); */
    openDesktopCartDrawer();
  };

  // const cartProducts = items.map((item) => ({
  //   id: item.id,
  //   product: cartItemToProduct(item),
  //   quantity: item.quantity,
  //   boxQuantity: item.boxQuantity,
  // }));

  return (
    <div /* ref={containerRef} */ className={cn("relative overflow-visible", className)}>
      <button
        type="button"
        onClick={handleClick}
        aria-label={`Cart${totalQuantity > 0 ? `, ${totalQuantity} items` : ""}`}
        aria-current={isActive ? "page" : undefined}
        // aria-expanded={open}
        // aria-haspopup="menu"
        className={cn(
          "group relative flex shrink-0 p-px transition-all duration-300",
          PRODUCT_JEWEL_SHAPE_SM,
          showLabel ? "h-9 items-center gap-2 px-3" : "size-9",
          isActive
            ? "bg-eyoliz-gold-dark"
            : "bg-eyoliz-beige/90 hover:bg-eyoliz-gold/60",
        )}
      >
        <span
          className={cn(
            "relative flex size-full items-center justify-center gap-2 transition-colors",
            PRODUCT_JEWEL_SHAPE_SM,
            isActive
              ? "bg-eyoliz-champagne text-eyoliz-gold-dark"
              : "bg-eyoliz-white text-eyoliz-black/70 group-hover:bg-eyoliz-champagne group-hover:text-eyoliz-black",
          )}
        >
          <ShoppingBag className="size-[18px]" strokeWidth={1.5} />
          {showLabel ? (
            <span className="text-xs font-medium tracking-[0.12em] uppercase">
              Cart
              {totalQuantity > 0 ? ` (${totalQuantity})` : ""}
            </span>
          ) : null}
        </span>
      </button>
      {/* Outside clip-path so the count badge is not cut off */}
      {totalQuantity > 0 && !showLabel ? (
        <span className="pointer-events-none absolute -top-1 -right-1 z-10 flex size-[18px] items-center justify-center rounded-full bg-eyoliz-gold text-[10px] leading-none font-semibold text-eyoliz-white">
          {totalQuantity > 9 ? "9+" : totalQuantity}
        </span>
      ) : null}

      {/* Cart dropdown modal — commented: navigate to /cart instead
      {isAuthenticated ? (
        <HeaderDropdownPanel
          open={open}
          panelTop={panelTop}
          panelRight={panelRight}
          overlayTop={overlayTop}
          panelRef={panelRef}
          onClose={close}
        >
          <CartDropdownContent
            cartHydrated={cartHydrated}
            cartProducts={cartProducts}
            totalQuantity={totalQuantity}
            subtotal={subtotal}
            onNavigate={close}
          />
        </HeaderDropdownPanel>
      ) : null}
      */}
    </div>
  );
}

/*
function CartDropdownContent({
  cartHydrated,
  cartProducts,
  totalQuantity,
  subtotal,
  onNavigate,
}: {
  cartHydrated: boolean;
  cartProducts: {
    id: string;
    product: ReturnType<typeof cartItemToProduct>;
    quantity: number;
    boxQuantity: number;
  }[];
  totalQuantity: number;
  subtotal: number;
  onNavigate: () => void;
}) {
  const hasScrollableItems = cartProducts.length > CART_LIST_VISIBLE_ROWS;

  return (
    <div role="none" className="flex flex-col">
      <div className="shrink-0 border-b border-eyoliz-beige/60 bg-eyoliz-champagne/30 px-3 py-2.5 sm:px-4 sm:py-3">
        <p className="text-[13px] font-medium text-eyoliz-black sm:text-sm">Your Cart</p>
        <p className="mt-0.5 text-[10px] text-eyoliz-black/45 sm:text-xs">
          {totalQuantity > 0
            ? `${totalQuantity} ${totalQuantity === 1 ? "item" : "items"}`
            : "No items yet"}
          {hasScrollableItems ? (
            <span className="text-eyoliz-black/35"> · scroll for more</span>
          ) : null}
        </p>
      </div>

      <div className="relative shrink-0">
        <div
          className="overflow-y-auto overscroll-y-contain px-2 py-2 eyoliz-scrollbar-hide [-webkit-overflow-scrolling:touch] sm:px-3"
          style={{ maxHeight: `${CART_LIST_MAX_HEIGHT_PX}px` }}
        >
          {!cartHydrated ? (
            <p className="px-2 py-5 text-center text-xs text-eyoliz-black/45 sm:py-6 sm:text-sm">
              Loading…
            </p>
          ) : cartProducts.length === 0 ? (
            <div className="px-2 py-5 text-center sm:py-6">
              <ShoppingBag className="mx-auto size-7 text-eyoliz-gold/50 sm:size-8" strokeWidth={1.5} />
              <p className="mt-2 text-xs text-eyoliz-black/55 sm:text-sm">Your cart is empty</p>
            </div>
          ) : (
            <ul className="space-y-1.5">
              {cartProducts.map(({ id, product, quantity, boxQuantity }) => (
                <li key={id} className="shrink-0">
                  <Link 
prefetch={false} 
                    href={getProductHref(product)}
                    onClick={onNavigate}
                    className="flex h-[60px] items-center gap-2.5 rounded-lg px-1.5 transition-colors hover:bg-eyoliz-ivory sm:gap-3 sm:px-2"
                  >
                    <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-eyoliz-ivory sm:size-11">
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        sizes="44px"
                        className="object-cover object-center"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-[11px] font-medium text-eyoliz-black sm:text-xs">
                        {product.name}
                      </p>
                      <p className="mt-0.5 text-[10px] text-eyoliz-black/45">
                        {boxQuantity > 0
                          ? `${quantity} × ${boxQuantity} = ${quantity * boxQuantity} Qty`
                          : `Qty ${quantity}`}
                        {" · "}
                        {formatPrice(product.price * quantity)}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {hasScrollableItems ? (
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-linear-to-t from-eyoliz-white to-transparent"
            aria-hidden="true"
          />
        ) : null}
      </div>

      <div className="shrink-0 border-t border-eyoliz-beige/60 p-2.5 sm:p-3">
        {totalQuantity > 0 ? (
          <div className="mb-2 flex items-center justify-between px-1 text-[12px] sm:mb-2.5 sm:text-sm">
            <span className="text-eyoliz-black/55">Subtotal</span>
            <span className="font-semibold text-eyoliz-black">{formatPrice(subtotal)}</span>
          </div>
        ) : null}
        <Link 
prefetch={false} 
          href="/cart"
          onClick={onNavigate}
          className={cn(
            "group inline-flex w-full p-px transition-all duration-300",
            PRODUCT_JEWEL_SHAPE_MD,
            "bg-eyoliz-gold/55 hover:bg-eyoliz-gold-dark",
          )}
        >
          <span
            className={cn(
              "inline-flex h-9 w-full items-center justify-center gap-1.5 bg-eyoliz-pink-deep text-[10px] font-semibold tracking-[0.12em] text-white uppercase transition-colors duration-300 group-hover:bg-eyoliz-gold-dark sm:h-10 sm:text-xs sm:tracking-[0.14em]",
              PRODUCT_JEWEL_SHAPE_MD,
            )}
          >
            View Cart
            <ArrowRight className="size-3.5" strokeWidth={1.5} />
          </span>
        </Link>
      </div>
    </div>
  );
}
*/
