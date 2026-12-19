import type { CustomerAddress } from "@/types/CustomerAddress";
import { formatMobileDisplay } from "@/lib/phoneUtils";

export function formatCustomerAddressLines(address: CustomerAddress): string[] {
  return [
    address.full_name,
    address.mobile ? formatMobileDisplay(address.mobile) : null,
    [address.house_no, address.office_name].filter(Boolean).join(", ") || null,
    address.address_line_1,
    address.address_line_2,
    address.landmark,
    [address.city, address.state, address.pincode].filter(Boolean).join(", "),
    address.country,
  ].filter((line): line is string => Boolean(line));
}

export function sortCustomerAddresses(addresses: CustomerAddress[]): CustomerAddress[] {
  return [...addresses].sort((a, b) => {
    if (a.is_default === b.is_default) return 0;
    return a.is_default ? -1 : 1;
  });
}

export function getDefaultCustomerAddressId(addresses: CustomerAddress[]): string | undefined {
  const sorted = sortCustomerAddresses(addresses);
  return sorted[0]?.id;
}

export function getDefaultCustomerAddress(
  addresses: CustomerAddress[],
): CustomerAddress | undefined {
  return sortCustomerAddresses(addresses)[0];
}

export function formatDefaultAddressSummary(address: CustomerAddress): string {
  const line = [address.address_line_1, address.city, address.pincode]
    .filter(Boolean)
    .join(", ");

  return line || address.full_name || "Address saved";
}
