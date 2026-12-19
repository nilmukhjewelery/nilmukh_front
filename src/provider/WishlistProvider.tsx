"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Product } from "@/types/Product";

type WishlistContextType = {
  items: Product[];
  count: number;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (product: Product) => boolean; // returns new isWishlisted state
  removeFromWishlist: (productId: string) => void;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
};

const WishlistContext = createContext<WishlistContextType | null>(null);

const STORAGE_KEY = "celestia_wishlist_items_v1";

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Product[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, []);

  const saveItems = useCallback((newItems: Product[]) => {
    setItems(newItems);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newItems));
    } catch {
      // ignore
    }
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => {
      return items.some((item) => item.id === productId);
    },
    [items],
  );

  const toggleWishlist = useCallback(
    (product: Product) => {
      const exists = items.some((item) => item.id === product.id);
      let updated: Product[];
      if (exists) {
        updated = items.filter((item) => item.id !== product.id);
      } else {
        updated = [product, ...items];
      }
      saveItems(updated);
      return !exists;
    },
    [items, saveItems],
  );

  const removeFromWishlist = useCallback(
    (productId: string) => {
      const updated = items.filter((item) => item.id !== productId);
      saveItems(updated);
    },
    [items, saveItems],
  );

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const value = useMemo(
    () => ({
      items: hydrated ? items : [],
      count: hydrated ? items.length : 0,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
    }),
    [
      hydrated,
      items,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
    ],
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return ctx;
}
