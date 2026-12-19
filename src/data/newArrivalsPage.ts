export const NEW_ARRIVALS_PAGE = {
  eyebrow: "Fresh Drops",
  title: "New",
  accent: "Arrivals",
  description:
    "Be the first to discover our latest jewellery — freshly crafted designs for men, women, and kids.",
  highlights: [
    { label: "New Arrivals", value: "—" },
    // { label: "Launch Offer", value: "Up to 30% Off" },
    { label: "Shipping", value: "Free Above ₹5000" },
  ],
} as const;

export const NEW_ARRIVAL_FILTERS = [
  "All",
  "Women",
  "Men",
  "Kids",
] as const;

export type NewArrivalFilter = (typeof NEW_ARRIVAL_FILTERS)[number];
