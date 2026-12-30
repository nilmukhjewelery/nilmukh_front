import type { SVGProps } from "react";

export type NilmukhIconProps = SVGProps<SVGSVGElement> & {
  strokeWidth?: number;
};

/** Signature Nilmukh tote/pouch with delicate arched clasp handle */
export function NilmukhBagIcon({
  strokeWidth = 1.5,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M5.5 8.5h13l1.1 11.2a1.8 1.8 0 0 1-1.79 1.98H6.19a1.8 1.8 0 0 1-1.79-1.98L5.5 8.5Z" />
      <path d="M8.75 8.5V6.75a3.25 3.25 0 0 1 6.5 0V8.5" />
      <path d="M12 12.25 13.4 14 12 15.75 10.6 14 12 12.25Z" />
    </svg>
  );
}

/** Refined jewelry-inspired heart with subtle sculpted notch */
export function NilmukhHeartIcon({
  strokeWidth = 1.5,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M12 20.25s-7.5-4.7-9.1-9.35C1.78 7.62 3.9 4.5 7.2 4.5c1.92 0 3.63.98 4.8 2.55C13.17 5.48 14.88 4.5 16.8 4.5c3.3 0 5.42 3.12 4.3 6.4-1.6 4.65-9.1 9.35-9.1 9.35Z" />
    </svg>
  );
}

/** Minimalist jeweller's loupe / search icon */
export function NilmukhSearchIcon({
  strokeWidth = 1.5,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <circle cx="10.75" cy="10.75" r="6.75" />
      <path d="M15.6 15.6 20.5 20.5" />
      <path d="M8.5 8.5a3.2 3.2 0 0 1 3.8-.5" />
    </svg>
  );
}

/** Clean editorial account silhouette */
export function NilmukhUserIcon({
  strokeWidth = 1.5,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.75 19.75c.85-3.45 3.75-5.25 7.25-5.25s6.4 1.8 7.25 5.25" />
    </svg>
  );
}

/** Faceted diamond-cut gem motif (replaces generic Sparkles) */
export function NilmukhGemIcon({
  strokeWidth = 1.5,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M6.5 4.5h11l3.5 5-9 10.5-9-10.5 3.5-5Z" />
      <path d="M3 9.5h18" />
      <path d="M9.5 4.5 8 9.5l4 10.5 4-10.5-1.5-5" />
    </svg>
  );
}

/** Minimalist storefront home icon */
export function NilmukhHomeIcon({
  strokeWidth = 1.5,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M3.5 10.75 12 3.75l8.5 7" />
      <path d="M6 8.75V19.5a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V8.75" />
      <path d="M10 20.5v-5.75a2 2 0 0 1 4 0v5.75" />
    </svg>
  );
}

/** Quick-view eye with iris facet */
export function NilmukhEyeIcon({
  strokeWidth = 1.5,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
      <circle cx="12" cy="12" r="2.75" />
    </svg>
  );
}

/** Bespoke four-point star rating icon */
export function NilmukhStarIcon({
  strokeWidth = 1.5,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="m12 3.25 2.55 5.45 5.95.75-4.38 4.12 1.13 5.93L12 16.55 6.75 19.5l1.13-5.93L3.5 9.45l5.95-.75L12 3.25Z" />
    </svg>
  );
}

/** Shield with subtle facet check for skin-safe & anti-tarnish trust */
export function NilmukhShieldIcon({
  strokeWidth = 1.5,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M12 3.25 4.75 6.1v5.65c0 4.65 3.1 8.4 7.25 9.5 4.15-1.1 7.25-4.85 7.25-9.5V6.1L12 3.25Z" />
      <path d="m8.75 12.1 2.25 2.25 4.5-4.6" />
    </svg>
  );
}

/** Insured parcel & express delivery icon */
export function NilmukhDeliveryIcon({
  strokeWidth = 1.5,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M3 7.5h11.5v9H3z" />
      <path d="M14.5 10h4l2.5 3v3.5h-6.5V10Z" />
      <circle cx="7.25" cy="17.75" r="1.75" />
      <circle cx="17.25" cy="17.75" r="1.75" />
    </svg>
  );
}

/** Same-day unboxing video camera icon */
export function NilmukhVideoIcon({
  strokeWidth = 1.5,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="6.5" width="13" height="11" rx="2" />
      <path d="m16 10.25 5-2.75v9l-5-2.75" />
    </svg>
  );
}

/** Prepaid checkout card icon */
export function NilmukhCardIcon({
  strokeWidth = 1.5,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="2.75" y="5.5" width="18.5" height="13" rx="2.25" />
      <path d="M2.75 10h18.5" />
      <path d="M6.5 14.75h4" />
    </svg>
  );
}

/** Clean two-line editorial menu icon */
export function NilmukhMenuIcon({
  strokeWidth = 1.6,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M4 7.5h16" />
      <path d="M4 12h12" />
      <path d="M4 16.5h16" />
    </svg>
  );
}

/** Minimalist close (X) icon */
export function NilmukhCloseIcon({
  strokeWidth = 1.6,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M6.5 6.5 17.5 17.5" />
      <path d="M17.5 6.5 6.5 17.5" />
    </svg>
  );
}

/** Delicate collection grid icon */
export function NilmukhGridIcon({
  strokeWidth = 1.5,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="4" y="4" width="6.75" height="6.75" rx="1.5" />
      <rect x="13.25" y="4" width="6.75" height="6.75" rx="1.5" />
      <rect x="4" y="13.25" width="6.75" height="6.75" rx="1.5" />
      <rect x="13.25" y="13.25" width="6.75" height="6.75" rx="1.5" />
    </svg>
  );
}

/** Editorial arrow right */
export function NilmukhArrowRightIcon({
  strokeWidth = 1.5,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M4.5 12h15" />
      <path d="m13.5 6.5 6 5.5-6 5.5" />
    </svg>
  );
}

/** Editorial chevron icons */
export function NilmukhChevronRightIcon({
  strokeWidth = 1.6,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="m9.5 6.5 5.5 5.5-5.5 5.5" />
    </svg>
  );
}

export function NilmukhChevronLeftIcon({
  strokeWidth = 1.6,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="m14.5 6.5-5.5 5.5 5.5 5.5" />
    </svg>
  );
}

export function NilmukhChevronUpIcon({
  strokeWidth = 1.6,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="m6.5 14.5 5.5-5.5 5.5 5.5" />
    </svg>
  );
}

export function NilmukhChevronDownIcon({
  strokeWidth = 1.6,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="m6.5 9.5 5.5 5.5 5.5-5.5" />
    </svg>
  );
}

/** Delicate check mark */
export function NilmukhCheckIcon({
  strokeWidth = 1.75,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="m5.5 12.5 4.25 4.25L18.5 7.5" />
    </svg>
  );
}

/** Minimalist map pin */
export function NilmukhPinIcon({
  strokeWidth = 1.5,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M12 20.5s6-5.2 6-10.25a6 6 0 1 0-12 0C6 15.3 12 20.5 12 20.5Z" />
      <circle cx="12" cy="10.25" r="2" />
    </svg>
  );
}

/** Minimalist phone icon */
export function NilmukhPhoneIcon({
  strokeWidth = 1.5,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M6.5 4.5h3.2l1.4 3.6-2.1 1.6a12.5 12.5 0 0 0 5.3 5.3l1.6-2.1 3.6 1.4v3.2a1.75 1.75 0 0 1-1.9 1.75C10.35 18.75 5.25 13.65 4.75 6.4A1.75 1.75 0 0 1 6.5 4.5Z" />
    </svg>
  );
}

/** Minimalist mail envelope */
export function NilmukhMailIcon({
  strokeWidth = 1.5,
  ...props
}: NilmukhIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="m4 7 8 5.75L20 7" />
    </svg>
  );
}
