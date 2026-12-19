"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { createMockOrdersForUser } from "@/data/mockOrders";
import {
  authKeys,
  getApiErrorMessage,
  useGetCustomerProfile,
  useLogoutCustomer,
  useUpdateCustomerProfile,
} from "@/hooks/useEcommerceAuth";
import { cartKeys } from "@/hooks/useCart";
import { checkoutKeys } from "@/hooks/useCheckout";
import { customerAddressKeys } from "@/hooks/useCustomerAddress";
import { syncGuestCartToServer } from "@/lib/guestCart";
import { mergeGuestCartAPI } from "@/services/api/cartAPI";
import type { Customer, Order } from "@/types/Auth";

const TOKEN_KEY = "token";
const ORDERS_KEY = "eyoliz-orders";

type AuthContextValue = {
  user: Customer | null;
  hydrated: boolean;
  isAuthenticated: boolean;
  setSession: (token: string, customer: Customer) => Promise<void>;
  clearSession: () => void;
  logout: () => Promise<void>;
  updateProfile: (data: {
    name: string;
    address: string;
  }) => Promise<{ success: boolean; error?: string }>;
  getOrders: () => Order[];
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function readToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function writeToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (!token) {
    localStorage.removeItem(TOKEN_KEY);
    return;
  }
  localStorage.setItem(TOKEN_KEY, token);
}

function readOrders(): Order[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as Order[];
  } catch {
    return [];
  }
}

function writeOrders(orders: Order[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

function ensureOrdersForUser(mobile: string) {
  const orders = readOrders();
  const hasOrders = orders.some((o) => o.mobile === mobile);
  if (hasOrders) return;
  writeOrders([...orders, ...createMockOrdersForUser(mobile)]);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<Customer | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [hasToken, setHasToken] = useState(false);

  const logoutMutation = useLogoutCustomer();
  const updateProfileMutation = useUpdateCustomerProfile();
  const profileQuery = useGetCustomerProfile(hasToken && hydrated);

  useEffect(() => {
    setHasToken(!!readToken());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hasToken) {
      setUser(null);
      return;
    }

    if (profileQuery.data?.customer) {
      setUser(profileQuery.data.customer);
      ensureOrdersForUser(profileQuery.data.customer.mobile);
    }
  }, [hasToken, profileQuery.data]);

  useEffect(() => {
    if (!hasToken || !profileQuery.isError) return;
    writeToken(null);
    setHasToken(false);
    setUser(null);
  }, [hasToken, profileQuery.isError]);

  const setSession = useCallback(async (token: string, customer: Customer) => {
    writeToken(token);
    setHasToken(true);
    setUser(customer);
    queryClient.setQueryData(authKeys.profile(), { customer });
    queryClient.removeQueries({ queryKey: customerAddressKeys.all });
    ensureOrdersForUser(customer.mobile);

    try {
      await syncGuestCartToServer(async (items) => {
        const response = await mergeGuestCartAPI({ items });
        queryClient.setQueryData(cartKeys.summary(), response.cart);
        queryClient.invalidateQueries({ queryKey: checkoutKeys.all });
      });
      // Refresh only after a successful merge — failed merge must not wipe UI cart
      queryClient.invalidateQueries({ queryKey: cartKeys.summary() });
    } catch {
      // Keep guest cart in localStorage; CartProvider will retry / show until synced
    }
  }, [queryClient]);

  const clearSession = useCallback(() => {
    writeToken(null);
    setHasToken(false);
    setUser(null);
    queryClient.removeQueries({ queryKey: authKeys.profile() });
    queryClient.removeQueries({ queryKey: customerAddressKeys.all });
    queryClient.removeQueries({ queryKey: cartKeys.summary() });
  }, [queryClient]);

  const logout = useCallback(async () => {
    try {
      if (readToken()) {
        await logoutMutation.mutateAsync();
      }
    } catch {
      // Clear local session even if API logout fails
    } finally {
      clearSession();
    }
  }, [clearSession, logoutMutation]);

  const updateProfile = useCallback(
    async (data: { name: string; address: string }) => {
      try {
        const response = await updateProfileMutation.mutateAsync(data);
        setUser(response.customer);
        return { success: true };
      } catch (error) {
        return {
          success: false,
          error: getApiErrorMessage(error, "Unable to update profile."),
        };
      }
    },
    [updateProfileMutation],
  );

  const refreshProfile = useCallback(async () => {
    await profileQuery.refetch();
  }, [profileQuery]);

  const getOrders = useCallback(() => {
    if (!user) return [];
    return readOrders()
      .filter((o) => o.mobile === user.mobile)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [user]);

  const value = useMemo(
    () => ({
      user,
      hydrated: hydrated && (!hasToken || !!user || !profileQuery.isLoading),
      isAuthenticated: !!user,
      setSession,
      clearSession,
      logout,
      updateProfile,
      getOrders,
      refreshProfile,
    }),
    [
      user,
      hydrated,
      hasToken,
      profileQuery.isLoading,
      setSession,
      clearSession,
      logout,
      updateProfile,
      getOrders,
      refreshProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
