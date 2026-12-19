"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { AuthFormField } from "@/components/account/AuthFormField";
import { PRODUCT_JEWEL_SHAPE_MD } from "@/components/products/productJewelShape";
import {
  getCustomerAddressErrorMessage,
  useCreateCustomerAddress,
  useUpdateCustomerAddress,
} from "@/hooks/useCustomerAddress";
import { useGetCountries, useGetStates } from "@/hooks/useLocation";
import { normalizeMobile } from "@/lib/phoneUtils";
import {
  lookupPostalPincode,
  matchLocationName,
} from "@/lib/postalPincode";
import { createCustomerAddressSchema } from "@/schema/validation/customerAddress";
import type { CustomerAddress } from "@/types/CustomerAddress";
import { useAuth } from "@/provider/AuthProvider";
import { SearchableComboboxField } from "@/components/shared/SearchableComboboxField";
import { cn } from "@/lib/utils";

function findIdByName(items: { id: string; name: string }[], name: string) {
  const needle = name.trim().toLowerCase();
  if (!needle) return "";
  return items.find((item) => item.name.trim().toLowerCase() === needle)?.id ?? "";
}

const EMPTY_FORM = {
  full_name: "",
  mobile: "",
  house_no: "",
  office_name: "",
  landmark: "",
  address_line_1: "",
  address_line_2: "",
  city: "",
  state: "",
  country: "",
  pincode: "",
  is_default: false,
};

function mapAddressToForm(address: CustomerAddress) {
  return {
    full_name: address.full_name ?? "",
    mobile: address.mobile ?? "",
    house_no: address.house_no ?? "",
    office_name: address.office_name ?? "",
    landmark: address.landmark ?? "",
    address_line_1: address.address_line_1 ?? "",
    address_line_2: address.address_line_2 ?? "",
    city: address.city ?? "",
    state: address.state ?? "",
    country: address.country ?? "",
    pincode: String(address.pincode ?? "").replace(/\D/g, ""),
    is_default: address.is_default,
  };
}

type CustomerAddressFormProps = {
  addressCount: number;
  address?: CustomerAddress;
  onSuccess?: () => void;
  onCancel?: () => void;
  className?: string;
};

export function CustomerAddressForm({
  addressCount,
  address,
  onSuccess,
  onCancel,
  className,
}: CustomerAddressFormProps) {
  const isEdit = !!address;
  const { user } = useAuth();
  const createAddressMutation = useCreateCustomerAddress(user?.id);
  const updateAddressMutation = useUpdateCustomerAddress(user?.id);
  const { data: countries = [], isLoading: countriesLoading } = useGetCountries();
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [pincodeStatus, setPincodeStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [pendingPostalState, setPendingPostalState] = useState<string | null>(null);
  const pincodeLookupRef = useRef(0);
  const pincodeAbortRef = useRef<AbortController | null>(null);
  const skipInitialPincodeLookupRef = useRef(false);
  const lastFetchedPincodeRef = useRef<string | null>(null);
  const countriesRef = useRef(countries);
  countriesRef.current = countries;

  const selectedCountryId = useMemo(
    () => findIdByName(countries, form.country),
    [countries, form.country],
  );

  const { data: states = [], isLoading: statesLoading } = useGetStates(
    selectedCountryId || undefined,
  );

  const countryOptions = useMemo(
    () =>
      countries.map((country) => ({
        value: country.name,
        label: country.name,
      })),
    [countries],
  );

  const stateOptions = useMemo(
    () =>
      states.map((state) => ({
        value: state.name,
        label: state.name,
      })),
    [states],
  );

  useEffect(() => {
    if (address) {
      skipInitialPincodeLookupRef.current = true;
      setForm(mapAddressToForm(address));
      setPendingPostalState(null);
      setPincodeStatus("idle");
      return;
    }

    if (!user) return;

    skipInitialPincodeLookupRef.current = false;
    setForm({
      ...EMPTY_FORM,
      full_name: user.name,
      mobile: user.mobile,
      is_default: addressCount === 0,
    });
    setPendingPostalState(null);
    setPincodeStatus("idle");
  }, [address, user, addressCount]);

  useEffect(() => {
    if (!pendingPostalState || !states.length) return;
    const matchedState = matchLocationName(states, pendingPostalState);
    setForm((prev) => ({
      ...prev,
      state: matchedState || pendingPostalState,
    }));
    setPendingPostalState(null);
  }, [pendingPostalState, states]);

  useEffect(() => {
    const pincode = form.pincode.replace(/\D/g, "");

    if (pincode.length !== 6) {
      pincodeAbortRef.current?.abort();
      pincodeAbortRef.current = null;
      lastFetchedPincodeRef.current = null;
      setPincodeStatus("idle");
      return;
    }

    if (skipInitialPincodeLookupRef.current) {
      skipInitialPincodeLookupRef.current = false;
      lastFetchedPincodeRef.current = pincode;
      return;
    }

    if (lastFetchedPincodeRef.current === pincode) return;

    const requestId = ++pincodeLookupRef.current;
    pincodeAbortRef.current?.abort();
    const controller = new AbortController();
    pincodeAbortRef.current = controller;
    lastFetchedPincodeRef.current = pincode;
    setPincodeStatus("loading");

    void lookupPostalPincode(pincode, controller.signal)
      .then((location) => {
        if (requestId !== pincodeLookupRef.current) return;
        if (!location) {
          setPincodeStatus("error");
          setPendingPostalState(null);
          return;
        }

        const matchedCountry = matchLocationName(
          countriesRef.current,
          location.country,
        );
        setForm((prev) => ({
          ...prev,
          country: matchedCountry || location.country,
          state: "",
          city: location.city,
          pincode: location.pincode || pincode,
        }));
        setPendingPostalState(location.state || null);
        setPincodeStatus("success");
      })
      .catch((err: unknown) => {
        if (requestId !== pincodeLookupRef.current) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        setPincodeStatus("error");
        setPendingPostalState(null);
      });

    return () => {
      controller.abort();
    };
  }, [form.pincode]);

  const isPending = createAddressMutation.isPending || updateAddressMutation.isPending;
  const forceDefault = !isEdit && addressCount === 0;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    const parsed = createCustomerAddressSchema.safeParse({
      ...form,
      mobile: normalizeMobile(form.mobile),
      is_default: form.is_default || forceDefault,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check the address details.");
      return;
    }

    try {
      if (isEdit && address) {
        await updateAddressMutation.mutateAsync({
          addressId: address.id,
          payload: parsed.data,
        });
      } else {
        await createAddressMutation.mutateAsync(parsed.data);
        setForm({
          ...EMPTY_FORM,
          full_name: user?.name ?? "",
          mobile: user?.mobile ?? "",
        });
      }

      onSuccess?.();
    } catch (requestError) {
      setError(
        getCustomerAddressErrorMessage(
          requestError,
          isEdit ? "Unable to update address." : "Unable to save address.",
        ),
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className={cn("space-y-4 sm:space-y-5", className)}>
      <div className="grid gap-4 sm:grid-cols-2 lg:gap-5">
        <AuthFormField
          label="Full Name"
          value={form.full_name}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, full_name: event.target.value }))
          }
        />
        <AuthFormField
          label="Mobile"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          value={form.mobile}
          onChange={(event) =>
            setForm((prev) => ({
              ...prev,
              mobile: normalizeMobile(event.target.value),
            }))
          }
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:gap-5">
        <AuthFormField
          label="House / Flat No."
          value={form.house_no}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, house_no: event.target.value }))
          }
        />
        <AuthFormField
          label="Office / Building"
          value={form.office_name}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, office_name: event.target.value }))
          }
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        <AuthFormField
          label="Address Line 1"
          value={form.address_line_1}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, address_line_1: event.target.value }))
          }
        />

        <AuthFormField
          label="Address Line 2"
          value={form.address_line_2}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, address_line_2: event.target.value }))
          }
        />
      </div>

      <AuthFormField
        label="Landmark"
        value={form.landmark}
        onChange={(event) =>
          setForm((prev) => ({ ...prev, landmark: event.target.value }))
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:max-w-sm lg:gap-5">
        <div className="space-y-1.5">
          <AuthFormField
            label="Pincode"
            type="tel"
            inputMode="numeric"
            maxLength={6}
            value={form.pincode}
            onChange={(event) => {
              skipInitialPincodeLookupRef.current = false;
              setForm((prev) => ({
                ...prev,
                pincode: event.target.value.replace(/\D/g, "").slice(0, 6),
              }));
            }}
          />
          {pincodeStatus === "loading" ? (
            <p className="text-[11px] text-eyoliz-black/50">Looking up pincode…</p>
          ) : null}
          {pincodeStatus === "success" ? (
            <p className="text-[11px] text-emerald-700">Location filled from pincode.</p>
          ) : null}
          {pincodeStatus === "error" ? (
            <p className="text-[11px] text-red-600">
              Invalid pincode. Enter country, state and city manually.
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        <SearchableComboboxField
          label="Country"
          value={form.country}
          placeholder={countriesLoading ? "Loading countries…" : "Select country"}
          disabled={countriesLoading || pincodeStatus === "loading"}
          options={countryOptions}
          emptyMessage="No countries found."
          onChange={(nextCountry) =>
            setForm((prev) => ({
              ...prev,
              country: nextCountry,
              state: "",
              city: "",
            }))
          }
        />
        <SearchableComboboxField
          label="State"
          value={form.state}
          placeholder={
            !selectedCountryId
              ? "Select country first"
              : statesLoading || pendingPostalState
                ? "Loading states…"
                : "Select state"
          }
          disabled={
            !selectedCountryId
            || statesLoading
            || pincodeStatus === "loading"
            || !!pendingPostalState
          }
          options={stateOptions}
          emptyMessage="No states found."
          onChange={(nextState) =>
            setForm((prev) => ({
              ...prev,
              state: nextState,
              city: "",
            }))
          }
        />
        <AuthFormField
          label="City"
          placeholder="Enter city"
          value={form.city}
          disabled={pincodeStatus === "loading"}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, city: event.target.value }))
          }
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-eyoliz-black/70">
        <Input
          type="checkbox"
          checked={form.is_default || forceDefault}
          disabled={forceDefault || (isEdit && addressCount === 1)}
          onChange={(event) =>
            setForm((prev) => ({ ...prev, is_default: event.target.checked }))
          }
          className="size-4"
        />
        Set as default address
      </label>

      {error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className={cn(
              "group inline-flex w-full p-px transition-all duration-300 sm:w-auto sm:min-w-[140px]",
              PRODUCT_JEWEL_SHAPE_MD,
              "bg-eyoliz-gold/55 hover:bg-eyoliz-gold-dark",
            )}
          >
            <span
              className={cn(
                "inline-flex h-10 w-full items-center justify-center bg-eyoliz-white px-6 text-xs font-semibold tracking-[0.1em] text-eyoliz-black/75 uppercase transition-colors group-hover:bg-eyoliz-champagne",
                PRODUCT_JEWEL_SHAPE_MD,
              )}
            >
              Cancel
            </span>
          </button>
        ) : null}
        <button
          type="submit"
          disabled={isPending}
          className={cn(
            "inline-flex w-full p-px transition-all duration-300 sm:w-auto sm:min-w-[180px]",
            PRODUCT_JEWEL_SHAPE_MD,
            isPending
              ? "cursor-not-allowed bg-eyoliz-beige/80 opacity-55"
              : "bg-eyoliz-gold/55 hover:bg-eyoliz-gold-dark",
          )}
        >
          <span
            className={cn(
              "inline-flex h-10 w-full items-center justify-center px-6 text-xs font-semibold tracking-[0.1em] text-white uppercase transition-colors",
              PRODUCT_JEWEL_SHAPE_MD,
              isPending
                ? "bg-eyoliz-pink-deep/70"
                : "bg-eyoliz-pink-deep hover:bg-eyoliz-gold-dark",
            )}
          >
            {isPending ? "Saving…" : isEdit ? "Update Address" : "Save Address"}
          </span>
        </button>
      </div>
    </form>
  );
}
