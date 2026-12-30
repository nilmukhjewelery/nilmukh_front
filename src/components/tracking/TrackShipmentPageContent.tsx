"use client";

import { useEffect, useMemo, useState } from "react";
import {
  NilmukhCheckIcon as Check,
  NilmukhChevronDownIcon as ChevronDown,
} from "@/components/shared/NilmukhIcons";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import Link from "next/link";
import { ArrowLeft, Copy } from "lucide-react";
import {
  parseDtdcRemarks,
  type DtdcHistoryItem,
  type DtdcMilestone,
  type DtdcTrackingData,
  type DtdcTrackingResponse,
} from "@/lib/dtdcTracking";
import {
  PRODUCT_JEWEL_SHAPE,
  PRODUCT_JEWEL_SHAPE_MD,
  PRODUCT_JEWEL_SHAPE_SM,
  PRODUCT_JEWEL_SHAPE_XS,
} from "@/components/products/productJewelShape";
import { cn } from "@/lib/utils";

type TrackShipmentPageContentProps = {
  awb: string;
  orderId?: string | null;
};

function hasTimestamp(value?: string | null) {
  return Boolean(value?.trim());
}

function formatTrackTime(value?: string | null): string {
  if (!value?.trim()) return "—";
  const cleaned = value.trim().replace(/\.0$/, "").replace(" ", "T");
  const date = new Date(cleaned);
  if (Number.isNaN(date.getTime())) return value.trim();
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

function isDeliveredStatus(status?: string | null) {
  return (status || "").toLowerCase().includes("deliver");
}

function RemarksText({ remarks }: { remarks?: string | null }) {
  const parts = parseDtdcRemarks(remarks);
  if (!parts.length) return null;

  return (
    <p className="mt-1.5 text-[12px] leading-relaxed text-eyoliz-black/55">
      {parts.map((part, index) => {
        if (part.type === "link") {
          return (
            <a
              key={`link-${index}-${part.href}`}
              href={part.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-eyoliz-gold-dark underline underline-offset-2 hover:text-eyoliz-black"
            >
              {part.label}
            </a>
          );
        }
        return <span key={`text-${index}`}>{part.value}</span>;
      })}
    </p>
  );
}

function DetailRow({
  label,
  value,
  last = false,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-[132px_minmax(0,1fr)] gap-3 py-3 text-sm sm:grid-cols-[150px_minmax(0,1fr)]",
        !last && "border-b border-eyoliz-beige/70",
      )}
    >
      <dt className="text-eyoliz-mauve">{label}</dt>
      <dd className="font-medium break-words text-eyoliz-black">{value || "—"}</dd>
    </div>
  );
}

function CardShell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("bg-eyoliz-gold/35 p-px", PRODUCT_JEWEL_SHAPE, className)}>
      <div className={cn("overflow-hidden bg-eyoliz-white", PRODUCT_JEWEL_SHAPE)}>
        {children}
      </div>
    </div>
  );
}

function MilestonesCard({
  milestones,
  currentStatus,
}: {
  milestones: DtdcMilestone[];
  currentStatus?: string;
}) {
  const chronological = useMemo(
    () => milestones.filter((m) => m.mileName?.trim()),
    [milestones],
  );

  const itemsNewestFirst = useMemo(
    () => [...chronological].reverse(),
    [chronological],
  );

  const clearedCount = useMemo(() => {
    if (isDeliveredStatus(currentStatus)) return chronological.length;
    return chronological.filter((m) => hasTimestamp(m.mileStatusDateTime)).length;
  }, [chronological, currentStatus]);

  const currentName = (currentStatus || "").trim().toLowerCase();

  if (!chronological.length) return null;

  return (
    <CardShell>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-eyoliz-beige/70 bg-eyoliz-cream/50 px-4 py-3 sm:px-5">
        <h2 className="text-[10px] font-semibold tracking-[0.16em] text-eyoliz-mauve uppercase">
          Milestones · {clearedCount}/{chronological.length} cleared
        </h2>
        <div className="flex flex-wrap items-center gap-1">
          {chronological.map((item, index) => {
            const stamped = hasTimestamp(item.mileStatusDateTime);
            const isCurrent =
              item.mileName.trim().toLowerCase() === currentName
              || (
                index === chronological.length - 1
                && isDeliveredStatus(currentStatus)
              );
            const filled = stamped || isDeliveredStatus(currentStatus);

            return (
              <span
                key={`${item.mileName}-bar-${index}`}
                className={cn(
                  "h-2 w-4 sm:w-5",
                  PRODUCT_JEWEL_SHAPE_XS,
                  isCurrent
                    ? "bg-eyoliz-pink-deep"
                    : filled
                      ? "bg-eyoliz-gold-dark"
                      : "bg-eyoliz-beige",
                )}
              />
            );
          })}
        </div>
      </div>

      <div className="px-3 py-2 sm:px-4">
        <div className="mb-1 grid grid-cols-[1fr_auto] gap-3 px-2 py-2 text-[10px] font-semibold tracking-[0.12em] text-eyoliz-mauve uppercase">
          <span>Milestone</span>
          <span>Time</span>
        </div>

        <ul>
          {itemsNewestFirst.map((item, index) => {
            const stamped = hasTimestamp(item.mileStatusDateTime);
            const isCurrent =
              item.mileName.trim().toLowerCase() === currentName
              || (index === 0 && isDeliveredStatus(currentStatus));
            const cleared = stamped || isDeliveredStatus(currentStatus);
            const time = stamped
              ? formatTrackTime(item.mileStatusDateTime)
              : "—";

            return (
              <li
                key={`${item.mileName}-row-${index}`}
                className={cn(
                  "grid grid-cols-[1fr_auto] items-center gap-3 px-2.5 py-2.5",
                  PRODUCT_JEWEL_SHAPE_SM,
                  isCurrent && "bg-eyoliz-pink/40",
                )}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={cn(
                      "size-2.5 shrink-0 rounded-full",
                      isCurrent
                        ? "bg-eyoliz-pink-deep"
                        : cleared
                          ? "bg-eyoliz-gold-dark"
                          : "bg-eyoliz-beige",
                    )}
                  />
                  <span
                    className={cn(
                      "truncate text-sm font-semibold",
                      isCurrent
                        ? "text-eyoliz-pink-deep"
                        : cleared
                          ? "text-eyoliz-black"
                          : "text-eyoliz-black/40",
                    )}
                  >
                    {item.mileName}
                  </span>
                </div>
                <span className="shrink-0 text-[12px] text-eyoliz-black/45">{time}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </CardShell>
  );
}

function HistoryCard({
  history,
  currentStatus,
}: {
  history: DtdcHistoryItem[];
  currentStatus?: string;
}) {
  const [open, setOpen] = useState(true);

  if (!history.length) return null;

  return (
    <CardShell>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 border-b border-eyoliz-beige/70 bg-eyoliz-cream/50 px-4 py-3 text-left sm:px-5"
      >
        <h2 className="text-[10px] font-semibold tracking-[0.16em] text-eyoliz-mauve uppercase">
          Tracking history · {history.length} updates
        </h2>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-eyoliz-black/50">
          {open ? "Hide" : "Show"}
          <ChevronDown
            className={cn("size-4 transition-transform", open && "rotate-180")}
            strokeWidth={1.75}
          />
        </span>
      </button>

      {open ? (
        <ul className="px-4 py-4 sm:px-5">
          {history.map((item, index) => {
            const isLatest = index === 0;
            const isLast = index === history.length - 1;
            const place = [item.actBranchName, item.actCityName]
              .filter(Boolean)
              .join(" - ");
            const title =
              item.statusDescription
              || currentStatus
              || item.statusCode
              || "Update";

            return (
              <li
                key={`${item.statusCode}-${item.statusTimestamp}-${index}`}
                className="grid grid-cols-[20px_minmax(0,1fr)] gap-3"
              >
                {/* Filled dot + attached connector line (like reference) */}
                <div className="relative flex justify-center">
                  {!isLast ? (
                    <span
                      aria-hidden
                      className="absolute top-[18px] bottom-0 w-0.5 bg-eyoliz-gold-dark/55"
                    />
                  ) : null}
                  <span
                    className={cn(
                      "relative z-10 mt-1.5 size-3.5 shrink-0 rounded-full",
                      isLatest
                        ? "bg-eyoliz-pink-deep ring-4 ring-eyoliz-pink/50"
                        : "bg-eyoliz-gold-dark",
                    )}
                  />
                </div>

                <div
                  className={cn(
                    "min-w-0 px-3 py-2",
                    PRODUCT_JEWEL_SHAPE_SM,
                    isLatest && "bg-eyoliz-pink/35",
                    !isLast && "mb-4",
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p
                        className={cn(
                          "text-sm font-semibold",
                          isLatest ? "text-eyoliz-pink-deep" : "text-eyoliz-black",
                        )}
                      >
                        {title}
                      </p>
                      {place ? (
                        <p className="mt-0.5 text-[12px] text-eyoliz-black/50">{place}</p>
                      ) : null}
                    </div>
                    <p className="shrink-0 text-[12px] text-eyoliz-black/45">
                      {formatTrackTime(item.statusTimestamp)}
                    </p>
                  </div>
                  {/* <RemarksText remarks={item.remarks} /> */}
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
    </CardShell>
  );
}

export function TrackShipmentPageContent({
  awb,
  orderId = null,
}: TrackShipmentPageContentProps) {
  const trackingNo = awb.trim();
  const backHref = orderId?.trim()
    ? `/account/orders/${orderId.trim()}`
    : "/account/orders";
  const [data, setData] = useState<DtdcTrackingData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!trackingNo) {
      setLoading(false);
      setError("Tracking number is missing.");
      return;
    }

    let cancelled = false;

    void (async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `/api/dtdc-track/${encodeURIComponent(trackingNo)}`,
          { cache: "no-store" },
        );
        const json = (await response.json()) as DtdcTrackingResponse;
        if (cancelled) return;

        if (!json.success || !json.data) {
          setData(null);
          setError(json.message || "Unable to load tracking details.");
          return;
        }

        setData({
          ...json.data,
          milestones: Array.isArray(json.data.milestones) ? json.data.milestones : [],
          history: Array.isArray(json.data.history) ? json.data.history : [],
        });
      } catch {
        if (!cancelled) {
          setData(null);
          setError("Unable to load tracking details.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [trackingNo]);

  const currentLocation = useMemo(() => {
    if (!data) return "—";
    const fromHistory = data.history[0]?.actBranchName?.trim();
    if (fromHistory) return fromHistory;

    const stamped = [...data.milestones]
      .reverse()
      .find((m) => hasTimestamp(m.mileStatusDateTime));
    return (
      stamped?.branchName?.trim()
      || stamped?.mileLocationName?.trim()
      || "—"
    );
  }, [data]);

  const handleCopyAwb = async () => {
    const value = data?.awb || trackingNo;
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-[70vh] bg-linear-to-b from-eyoliz-cream via-eyoliz-ivory to-eyoliz-champagne/40">
      <div className="mx-auto max-w-2xl px-3 py-5 sm:px-4 sm:py-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <Link
            prefetch={false}
            href={backHref}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 border border-eyoliz-beige bg-eyoliz-white px-3 text-[11px] font-semibold tracking-[0.1em] text-eyoliz-black/70 uppercase transition-colors hover:border-eyoliz-gold hover:bg-eyoliz-champagne",
              PRODUCT_JEWEL_SHAPE_MD,
            )}
          >
            <ArrowLeft className="size-3.5" strokeWidth={1.75} />
            {orderId?.trim() ? "Order Detail" : "Orders"}
          </Link>

          <span
            className={cn(
              "inline-flex items-center gap-2 border border-emerald-200/80 bg-eyoliz-white px-3 py-1 text-[11px] font-medium text-emerald-700",
              PRODUCT_JEWEL_SHAPE_XS,
            )}
          >
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Real-time Updates
          </span>
        </div>

        {loading ? (
          <CardShell>
            <div className="flex flex-col items-center justify-center gap-3 py-20">
              <NilmukhLoader className="size-7 text-eyoliz-gold-dark"/>
              <p className="text-sm text-eyoliz-black/45">Fetching shipment updates…</p>
            </div>
          </CardShell>
        ) : error ? (
          <div
            className={cn(
              "border border-red-200 bg-red-50 px-4 py-10 text-center text-sm text-red-700",
              PRODUCT_JEWEL_SHAPE_SM,
            )}
          >
            {error}
          </div>
        ) : data ? (
          <div className="space-y-3.5 sm:space-y-4">
            {/* AWB bar — brand charcoal */}
            <div
              className={cn(
                "flex flex-wrap items-center justify-between gap-3 bg-eyoliz-black px-4 py-3.5 text-eyoliz-white sm:px-5",
                PRODUCT_JEWEL_SHAPE,
              )}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="text-[10px] font-medium tracking-[0.16em] text-eyoliz-gold-light uppercase">
                  AWB
                </span>
                <p className="truncate font-mono text-lg font-semibold tracking-wide sm:text-xl">
                  {data.awb || trackingNo}
                </p>
                <button
                  type="button"
                  onClick={handleCopyAwb}
                  aria-label={copied ? "Copied" : "Copy AWB"}
                  className="inline-flex size-8 shrink-0 items-center justify-center text-eyoliz-gold-light transition-colors hover:bg-white/10 hover:text-white"
                >
                  {copied ? (
                    <Check className="size-3.5" strokeWidth={2.25} />
                  ) : (
                    <Copy className="size-3.5" strokeWidth={1.75} />
                  )}
                </button>
              </div>

              {data.currentStatus ? (
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold tracking-[0.08em] uppercase",
                    PRODUCT_JEWEL_SHAPE_XS,
                    isDeliveredStatus(data.currentStatus)
                      ? "bg-emerald-500 text-white"
                      : "bg-eyoliz-gold-dark text-white",
                  )}
                >
                  {isDeliveredStatus(data.currentStatus) ? (
                    <Check className="size-3.5" strokeWidth={2.5} />
                  ) : null}
                  {data.currentStatus}
                </span>
              ) : null}
            </div>

            {/* Shipment details — response fields only */}
            <CardShell>
              <div className="border-b border-eyoliz-beige/70 bg-eyoliz-cream/50 px-4 py-3 sm:px-5">
                <h2 className="text-[10px] font-semibold tracking-[0.16em] text-eyoliz-mauve uppercase">
                  Shipment details
                </h2>
              </div>
              <dl className="px-4 sm:px-5">
                <DetailRow label="Status" value={data.currentStatus || "—"} />
                <DetailRow label="Current location" value={currentLocation} />
                <DetailRow
                  label="Booking date"
                  value={formatTrackTime(data.bookingDate)}
                />
                <DetailRow label="Consignee" value={data.consignee || "—"} />
                <DetailRow label="Destination" value={data.destination || "—"} />
                <DetailRow
                  label="Pincode"
                  value={data.destinationPincode || "—"}
                  last
                />
              </dl>
            </CardShell>

            <MilestonesCard
              milestones={data.milestones}
              currentStatus={data.currentStatus}
            />

            <HistoryCard
              history={data.history}
              currentStatus={data.currentStatus}
            />
          </div>
        ) : null}

      </div>
    </div>
  );
}
