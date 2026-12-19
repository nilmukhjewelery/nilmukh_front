const DTDC_TRACKING_API_BASE =
  process.env.NEXT_PUBLIC_DTDC_TRACKING_API_URL?.trim() ||
  "https://swytch-api.dtdc.com/api/v1/tracking/public/";

export function normalizeDtdcAwb(dtdcNo?: string | null): string | null {
  const awb = dtdcNo?.trim();
  return awb || null;
}

/** In-app tracking page (same tab). Pass orderId for Back → order detail. */
export function buildDtdcTrackUrl(
  dtdcNo?: string | null,
  options?: { orderId?: string | null },
): string | null {
  const awb = normalizeDtdcAwb(dtdcNo);
  if (!awb) return null;

  const path = `/track/${encodeURIComponent(awb)}`;
  const orderId = options?.orderId?.trim();
  if (!orderId) return path;

  const params = new URLSearchParams({ orderId });
  return `${path}?${params.toString()}`;
}

export function buildDtdcTrackingApiUrl(dtdcNo: string): string {
  const base = DTDC_TRACKING_API_BASE.replace(/\/?$/, "/");
  return `${base}${encodeURIComponent(dtdcNo.trim())}`;
}

export type DtdcMilestone = {
  mileName: string;
  mileLocationCode?: string;
  mileLocationName?: string;
  mileStatusDateTime?: string;
  mileStatus?: string;
  branchCode?: string;
  branchName?: string;
  prefix?: string;
};

export type DtdcHistoryItem = {
  actBranchCode?: string;
  actBranchName?: string;
  actCityCode?: string;
  actCityName?: string;
  statusCode?: string;
  remarks?: string;
  statusDescription?: string;
  statusTimestamp?: string;
};

export type DtdcTrackingData = {
  awb: string;
  bookingDate?: string;
  currentStatus?: string;
  consignee?: string;
  destination?: string;
  destinationPincode?: string;
  milestones: DtdcMilestone[];
  history: DtdcHistoryItem[];
};

export type DtdcTrackingResponse = {
  success: boolean;
  data?: DtdcTrackingData;
  message?: string;
};

export function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

export function stripHtml(value?: string | null): string {
  if (!value) return "";
  return decodeHtmlEntities(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export type DtdcRemarkPart =
  | { type: "text"; value: string }
  | { type: "link"; href: string; label: string };

/** Keep real href links; drop tag markup without useful URLs. */
export function parseDtdcRemarks(remarks?: string | null): DtdcRemarkPart[] {
  if (!remarks?.trim()) return [];

  const source = remarks
    .replace(/\|\s*/g, " · ")
    .replace(/\s*·\s*·+/g, " · ");

  const parts: DtdcRemarkPart[] = [];
  const tagPattern = /<a\b([^>]*)>([\s\S]*?)<\/a>|<[^>]+>/gi;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tagPattern.exec(source)) !== null) {
    if (match.index > lastIndex) {
      const text = decodeHtmlEntities(source.slice(lastIndex, match.index));
      if (text) parts.push({ type: "text", value: text });
    }

    const full = match[0];
    if (/^<a\b/i.test(full)) {
      const attrs = match[1] || "";
      const label = stripHtml(match[2] || "");
      const hrefMatch = attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const href = (hrefMatch?.[1] || hrefMatch?.[2] || hrefMatch?.[3] || "").trim();

      if (href && /^https?:\/\//i.test(href) && label) {
        parts.push({ type: "link", href, label });
      } else if (label) {
        parts.push({ type: "text", value: label });
      }
    }

    lastIndex = match.index + full.length;
  }

  if (lastIndex < source.length) {
    const text = decodeHtmlEntities(source.slice(lastIndex));
    if (text) parts.push({ type: "text", value: text });
  }

  return parts
    .map((part) =>
      part.type === "text"
        ? { ...part, value: part.value.replace(/\s+/g, " ") }
        : part,
    )
    .filter((part) => (part.type === "text" ? part.value.trim() : true));
}

export function formatDtdcDateTime(value?: string | null): string {
  if (!value?.trim()) return "—";
  const cleaned = value.trim().replace(/\.0$/, "").replace(" ", "T");
  const date = new Date(cleaned);
  if (Number.isNaN(date.getTime())) return value.trim();
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export async function fetchDtdcTracking(
  dtdcNo: string,
): Promise<DtdcTrackingResponse> {
  const awb = normalizeDtdcAwb(dtdcNo);
  if (!awb) {
    return { success: false, message: "Tracking number is required." };
  }

  const response = await fetch(buildDtdcTrackingApiUrl(awb), {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store",
  });

  if (!response.ok) {
    return {
      success: false,
      message: "Unable to fetch tracking details right now.",
    };
  }

  const json = (await response.json()) as DtdcTrackingResponse;
  if (!json?.success || !json.data) {
    return {
      success: false,
      message: json?.message || "Tracking details not found.",
    };
  }

  return {
    success: true,
    data: {
      ...json.data,
      milestones: Array.isArray(json.data.milestones) ? json.data.milestones : [],
      history: Array.isArray(json.data.history) ? json.data.history : [],
    },
  };
}
