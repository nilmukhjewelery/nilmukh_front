import type { Metadata } from "next";
import { CartDesktopRoute } from "@/components/cart/CartDesktopRoute";
import { CartPageContent } from "@/components/cart/CartPageContent";

export const metadata: Metadata = {
  title: "Shopping Bag | nilmukh",
  description: "Review your nilmukh jewellery selections and proceed to checkout.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CartPage() {
  return (
    <>
      <div className="lg:hidden">
        <CartPageContent />
      </div>
      <CartDesktopRoute />
    </>
  );
}
