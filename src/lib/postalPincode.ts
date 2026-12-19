export type PostalPincodeLocation = {
  country: string;
  state: string;
  city: string;
  pincode: string;
};

type PostalOffice = {
  Country?: string | null;
  State?: string | null;
  District?: string | null;
  Block?: string | null;
  Name?: string | null;
  Pincode?: string | null;
};

type PostalPincodeApiRow = {
  Status?: string;
  Message?: string;
  PostOffice?: PostalOffice[] | null;
};

export function matchLocationName(
  items: { name: string }[],
  rawName: string,
): string {
  const needle = rawName.trim().toLowerCase();
  if (!needle) return "";

  const exact = items.find((item) => item.name.trim().toLowerCase() === needle);
  if (exact) return exact.name;

  const includes = items.find((item) => {
    const name = item.name.trim().toLowerCase();
    return name.includes(needle) || needle.includes(name);
  });
  return includes?.name ?? rawName.trim();
}

export async function lookupPostalPincode(
  pincode: string,
  signal?: AbortSignal,
): Promise<PostalPincodeLocation | null> {
  const code = String(pincode || "").replace(/\D/g, "");
  if (code.length !== 6) return null;

  const response = await fetch(
    `https://api.postalpincode.in/pincode/${code}`,
    { signal },
  );

  if (!response.ok) {
    throw new Error("Unable to look up pincode.");
  }

  const payload = (await response.json()) as PostalPincodeApiRow[];
  const row = Array.isArray(payload) ? payload[0] : null;
  if (!row || row.Status !== "Success" || !row.PostOffice?.length) {
    return null;
  }

  const office = row.PostOffice[0];
  const country = String(office.Country || "").trim();
  const state = String(office.State || "").trim();
  const city = String(office.District || office.Block || office.Name || "").trim();

  if (!country && !state && !city) return null;

  return {
    country: country || "India",
    state,
    city,
    pincode: String(office.Pincode || code).trim(),
  };
}
