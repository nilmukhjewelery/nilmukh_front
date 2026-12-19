"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { openDesktopCartDrawer } from "@/components/cart/CartDesktopDrawer";

/** Desktop visits to /cart open the side panel and leave the page. Mobile keeps the cart page. */
export function CartDesktopRoute() {
  const router = useRouter();
  const leftRef = useRef(false);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const leavePage = () => {
      if (!desktop.matches || leftRef.current) return;
      leftRef.current = true;
      openDesktopCartDrawer();
      if (window.history.length > 1) router.back();
      else router.replace("/");
    };

    leavePage();
    desktop.addEventListener("change", leavePage);
    return () => desktop.removeEventListener("change", leavePage);
  }, [router]);

  return null;
}
