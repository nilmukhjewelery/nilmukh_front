"use client";

import Image, { type StaticImageData } from "next/image";
import {
  NilmukhChevronUpIcon as ChevronUp,
  NilmukhHeartIcon as Heart,
  NilmukhCloseIcon as X,
} from "@/components/shared/NilmukhIcons";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronDown, Pause, Play, Share2, Volume2, VolumeX } from "lucide-react";
import { InstagramIcon } from "@/components/shared/SocialIcons";
import { cn } from "@/lib/utils";

const INSTAGRAM_URL = "https://www.instagram.com/nilmukh.jewellery?bqrl=MWNiNjJzdzd1cmE2eA==";
const REEL_DURATION_MS = 5500;

export type ReelViewerItem = {
  id: string;
  title: string;
  tag: string;
  views: string;
  image: StaticImageData;
};

type ReelViewerModalProps = {
  reels: ReelViewerItem[];
  startIndex: number;
  open: boolean;
  onClose: () => void;
};

export function ReelViewerModal({
  reels,
  startIndex,
  open,
  onClose,
}: ReelViewerModalProps) {
  const [portalReady, setPortalReady] = useState(false);
  const [index, setIndex] = useState(startIndex);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const touchStartY = useRef<number | null>(null);
  const frameRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    setIndex(startIndex);
    setProgress(0);
    setPlaying(true);
    lastTsRef.current = null;
  }, [open, startIndex]);

  const goNext = useCallback(() => {
    setIndex((current) => (current + 1) % reels.length);
    setProgress(0);
    lastTsRef.current = null;
  }, [reels.length]);

  const goPrev = useCallback(() => {
    setIndex((current) => (current - 1 + reels.length) % reels.length);
    setProgress(0);
    lastTsRef.current = null;
  }, [reels.length]);

  useEffect(() => {
    if (!open || !playing) {
      if (frameRef.current != null) cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
      lastTsRef.current = null;
      return;
    }

    const tick = (ts: number) => {
      if (lastTsRef.current == null) lastTsRef.current = ts;
      const delta = ts - lastTsRef.current;
      lastTsRef.current = ts;

      setProgress((prev) => {
        const next = prev + delta / REEL_DURATION_MS;
        if (next >= 1) {
          goNext();
          return 0;
        }
        return next;
      });

      frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => {
      if (frameRef.current != null) cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
      lastTsRef.current = null;
    };
  }, [open, playing, index, goNext]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowDown" || event.key === "ArrowRight") goNext();
      if (event.key === "ArrowUp" || event.key === "ArrowLeft") goPrev();
      if (event.key === " ") {
        event.preventDefault();
        setPlaying((p) => !p);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, goNext, goPrev]);

  if (!open || !portalReady) return null;

  const reel = reels[index];
  if (!reel) return null;

  const isLiked = !!liked[reel.id];

  const handleTouchStart = (event: React.TouchEvent) => {
    touchStartY.current = event.touches[0]?.clientY ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    if (touchStartY.current == null) return;
    const endY = event.changedTouches[0]?.clientY ?? touchStartY.current;
    const delta = touchStartY.current - endY;
    touchStartY.current = null;
    if (Math.abs(delta) < 50) return;
    if (delta > 0) goNext();
    else goPrev();
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: reel.title,
          text: `${reel.title} — nilmukh`,
          url: INSTAGRAM_URL,
        });
        return;
      }
    } catch {
      // fall through
    }
    window.open(INSTAGRAM_URL, "_blank", "noopener,noreferrer");
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[220] flex items-center justify-center bg-black/95"
      role="dialog"
      aria-modal="true"
      aria-label={`${reel.title} reel`}
    >
      {/* Desktop side hints */}
      <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-24 items-center justify-center lg:flex">
        <button
          type="button"
          onClick={goPrev}
          className="pointer-events-auto flex size-12 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white transition-colors hover:bg-white hover:text-eyoliz-gold-dark"
          aria-label="Previous reel"
        >
          <ChevronUp className="size-6" strokeWidth={1.75} />
        </button>
      </div>
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-24 items-center justify-center lg:flex">
        <button
          type="button"
          onClick={goNext}
          className="pointer-events-auto flex size-12 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white transition-colors hover:bg-white hover:text-eyoliz-gold-dark"
          aria-label="Next reel"
        >
          <ChevronDown className="size-6" strokeWidth={1.75} />
        </button>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close reels"
        className="absolute top-3 right-3 z-30 flex size-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-eyoliz-gold-dark sm:top-5 sm:right-5"
      >
        <X className="size-5" strokeWidth={2} />
      </button>

      {/* Phone frame */}
      <div
        className="relative h-[min(92dvh,860px)] w-[min(100vw,420px)] overflow-hidden bg-black sm:rounded-[1.75rem] sm:ring-1 sm:ring-white/15 sm:shadow-[0_30px_80px_rgba(0,0,0,0.55)]"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Progress bars */}
        <div className="absolute top-0 inset-x-0 z-30 flex gap-1 px-3 pt-3 sm:px-4 sm:pt-4">
          {reels.map((item, i) => (
            <div
              key={item.id}
              className="h-[2.5px] flex-1 overflow-hidden rounded-full bg-white/25"
            >
              <div
                className="h-full rounded-full bg-white transition-[width] duration-75 ease-linear"
                style={{
                  width:
                    i < index
                      ? "100%"
                      : i === index
                        ? `${Math.min(progress, 1) * 100}%`
                        : "0%",
                }}
              />
            </div>
          ))}
        </div>

        {/* Media */}
        <div className="absolute inset-0">
          <Image
            key={reel.id}
            src={reel.image}
            alt={reel.title}
            fill
            priority
            sizes="420px"
            className={cn(
              "object-cover transition-transform duration-[5500ms] ease-out",
              playing ? "scale-110" : "scale-100",
            )}
          />
          <div className="absolute inset-0 bg-linear-to-b from-black/45 via-transparent to-black/80" />
        </div>

        {/* Tap zones */}
        <button
          type="button"
          aria-label="Previous reel"
          className="absolute inset-y-0 left-0 z-10 w-1/3"
          onClick={goPrev}
        />
        <button
          type="button"
          aria-label={playing ? "Pause reel" : "Play reel"}
          className="absolute inset-y-0 left-1/3 z-10 w-1/3"
          onClick={() => setPlaying((p) => !p)}
        />
        <button
          type="button"
          aria-label="Next reel"
          className="absolute inset-y-0 right-0 z-10 w-1/3"
          onClick={goNext}
        />

        {/* Center pause/play flash */}
        {!playing ? (
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md">
              <Play className="size-8 fill-white" strokeWidth={0} />
            </span>
          </div>
        ) : null}

        {/* Top brand row */}
        <div className="absolute top-8 left-0 right-0 z-30 flex items-center justify-between gap-3 px-4 sm:top-10 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-full bg-eyoliz-gold-dark text-[10px] font-bold tracking-wide text-white ring-2 ring-white/30">
              CJ
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                nilmukh.jewellery
              </p>
              <p className="text-[11px] text-white/65">{reel.views} views</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="relative z-40 flex size-9 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm"
            aria-label={muted ? "Unmute" : "Mute"}
          >
            {muted ? (
              <VolumeX className="size-4" strokeWidth={1.75} />
            ) : (
              <Volume2 className="size-4" strokeWidth={1.75} />
            )}
          </button>
        </div>

        {/* Right actions */}
        <div className="absolute right-3 bottom-28 z-30 flex flex-col items-center gap-4 sm:right-4 sm:bottom-32">
          <button
            type="button"
            onClick={() =>
              setLiked((prev) => ({ ...prev, [reel.id]: !prev[reel.id] }))
            }
            className="flex flex-col items-center gap-1"
            aria-label={isLiked ? "Unlike" : "Like"}
          >
            <span
              className={cn(
                "flex size-11 items-center justify-center rounded-full backdrop-blur-sm transition-colors",
                isLiked ? "bg-white text-rose-500" : "bg-black/35 text-white",
              )}
            >
              <Heart
                className={cn("size-5", isLiked && "fill-current")}
                strokeWidth={1.75}
              />
            </span>
            <span className="text-[10px] font-medium text-white">Like</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="flex flex-col items-center gap-1"
            aria-label="Share reel"
          >
            <span className="flex size-11 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm">
              <Share2 className="size-5" strokeWidth={1.75} />
            </span>
            <span className="text-[10px] font-medium text-white">Share</span>
          </button>

          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-1"
          >
            <span className="flex size-11 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm">
              <InstagramIcon className="size-5" />
            </span>
            <span className="text-[10px] font-medium text-white">IG</span>
          </a>

          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="flex flex-col items-center gap-1"
            aria-label={playing ? "Pause" : "Play"}
          >
            <span className="flex size-11 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm">
              {playing ? (
                <Pause className="size-5" strokeWidth={1.75} />
              ) : (
                <Play className="size-5 fill-white" strokeWidth={0} />
              )}
            </span>
            <span className="text-[10px] font-medium text-white">
              {playing ? "Pause" : "Play"}
            </span>
          </button>
        </div>

        {/* Bottom caption */}
        <div className="absolute inset-x-0 bottom-0 z-20 p-4 pb-6 sm:p-5 sm:pb-7">
          <span className="inline-flex rounded-full bg-eyoliz-gold-dark px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-white uppercase">
            {reel.tag}
          </span>
          <h3 className="mt-2.5 max-w-[78%] text-lg font-semibold leading-snug text-white sm:text-xl">
            {reel.title}
          </h3>
          <p className="mt-1.5 max-w-[78%] text-sm text-white/70">
            nilmukh · Tap sides to switch reels · Swipe up for next
          </p>
          <div className="mt-4 flex items-center gap-2 text-[11px] text-white/55">
            <ChevronUp className="size-3.5 animate-bounce" strokeWidth={2} />
            Swipe for next reel
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
