"use client";

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import { useMobilePinchZoom } from "@/hooks/useMobilePinchZoom";
import { cn } from "@/lib/utils";

type MobilePinchZoomFrameProps = {
  children: (ctx: {
    imageStyle: CSSProperties;
    isZoomed: boolean;
    shouldSuppressClick: () => boolean;
  }) => ReactNode;
  className?: string;
  mediaQuery?: string;
 idleTouchAction?: "pan-y" | "pan-x" | "pan" | "manipulation";
  onZoomChange?: (zoomed: boolean) => void;
  onSafeClick?: () => void;
  resetKey?: string | number;
  asButton?: boolean;
  "aria-label"?: string;
};

export function MobilePinchZoomFrame({
  children,
  className,
  mediaQuery = "(max-width: 1023px)",
  idleTouchAction = "pan-y",
  onZoomChange,
  onSafeClick,
  resetKey,
  asButton = false,
  "aria-label": ariaLabel,
}: MobilePinchZoomFrameProps) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(mediaQuery);
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [mediaQuery]);

  const {
    stageProps,
    imageStyle,
    isZoomed,
    blockNativeTouch,
    shouldSuppressClick,
    resetZoom,
  } = useMobilePinchZoom({ enabled });

  useEffect(() => {
    onZoomChange?.(isZoomed);
  }, [isZoomed, onZoomChange]);

  // Reset when leaving mobile breakpoint
  useEffect(() => {
    if (!enabled) resetZoom();
  }, [enabled, resetZoom]);

  useEffect(() => {
    resetZoom();
  }, [resetKey, resetZoom]);

  const handleClick = (event: React.MouseEvent) => {
    if (!onSafeClick) return;
    if (shouldSuppressClick()) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    onSafeClick();
  };

  const touchClass =
    !enabled
      ? undefined
      : blockNativeTouch
        ? "touch-none [&_*]:touch-none"
        : idleTouchAction === "pan-x"
          ? "touch-pan-x [&_*]:touch-pan-x"
          : idleTouchAction === "pan"
            ? "[touch-action:pan-x_pan-y] [&_*]:[touch-action:pan-x_pan-y]"
            : idleTouchAction === "manipulation"
              ? "touch-manipulation [&_*]:touch-manipulation"
              : "touch-pan-y [&_*]:touch-pan-y";

  const sharedClassName = cn("relative overflow-hidden", touchClass, className);

  const renderKids = children({
    imageStyle: enabled ? imageStyle : {},
    isZoomed,
    shouldSuppressClick,
  });

  if (asButton) {
    return (
      <button
        type="button"
        aria-label={ariaLabel}
        className={sharedClassName}
        {...stageProps}
        onClick={handleClick}
      >
        {renderKids}
      </button>
    );
  }

  return (
    <div className={sharedClassName} {...stageProps}>
      {renderKids}
    </div>
  );
}
