"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";

export type PinchPan = { x: number; y: number };

const ZOOM_MIN = 1;
const ZOOM_MAX = 3.5;

function distanceBetween(
  a: { x: number; y: number },
  b: { x: number; y: number },
) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function midpointBetween(
  a: { x: number; y: number },
  b: { x: number; y: number },
): PinchPan {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function clampZoom(scale: number) {
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, scale));
}

function clampPan(
  pan: PinchPan,
  scale: number,
  width: number,
  height: number,
): PinchPan {
  if (scale <= ZOOM_MIN + 0.001) return { x: 0, y: 0 };
  const maxX = ((scale - 1) * width) / 2;
  const maxY = ((scale - 1) * height) / 2;
  return {
    x: Math.min(maxX, Math.max(-maxX, pan.x)),
    y: Math.min(maxY, Math.max(-maxY, pan.y)),
  };
}

type UseMobilePinchZoomOptions = {
  enabled?: boolean;
};

/**
 * Two-finger pinch zoom only.
 * One finger = page/gallery scroll (no zoom). Pan only after zoomed.
 */
export function useMobilePinchZoom({
  enabled = true,
}: UseMobilePinchZoomOptions = {}) {
  const stageRef = useRef<HTMLElement | null>(null);
  const setStageRef = useCallback((el: HTMLElement | null) => {
    stageRef.current = el;
  }, []);
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const modeRef = useRef<"none" | "pan" | "pinch">("none");
  const panStartRef = useRef<PinchPan>({ x: 0, y: 0 });
  const pointerOriginRef = useRef<{ x: number; y: number } | null>(null);
  const pinchStartDistanceRef = useRef(0);
  const pinchStartScaleRef = useRef(1);
  const pinchOriginRef = useRef<PinchPan>({ x: 0, y: 0 });
  const scaleRef = useRef(ZOOM_MIN);
  const panRef = useRef<PinchPan>({ x: 0, y: 0 });
  const suppressClickRef = useRef(false);

  const [scale, setScale] = useState(ZOOM_MIN);
  const [pan, setPan] = useState<PinchPan>({ x: 0, y: 0 });
  const [locksScroll, setLocksScroll] = useState(false);

  scaleRef.current = scale;
  panRef.current = pan;
  const isZoomed = scale > ZOOM_MIN + 0.01;
  const blockNativeTouch = locksScroll || isZoomed;

  const resetZoom = useCallback(() => {
    setScale(ZOOM_MIN);
    setPan({ x: 0, y: 0 });
    setLocksScroll(false);
    scaleRef.current = ZOOM_MIN;
    panRef.current = { x: 0, y: 0 };
    modeRef.current = "none";
    pointersRef.current.clear();
    pointerOriginRef.current = null;
  }, []);

  useEffect(() => {
    if (!enabled) resetZoom();
  }, [enabled, resetZoom]);

  const getStageSize = useCallback(() => {
    const el = stageRef.current;
    return {
      width: el?.clientWidth ?? 1,
      height: el?.clientHeight ?? 1,
    };
  }, []);

  const capturePointer = (event: ReactPointerEvent<HTMLElement>) => {
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* ignore */
    }
  };

  const releasePointer = (event: ReactPointerEvent<HTMLElement>) => {
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* ignore */
    }
  };

  const applyZoomAtPoint = useCallback(
    (nextScale: number, clientX: number, clientY: number) => {
      const el = stageRef.current;
      const clamped = clampZoom(nextScale);
      if (!el || clamped <= ZOOM_MIN) {
        resetZoom();
        return;
      }

      const rect = el.getBoundingClientRect();
      const { width, height } = getStageSize();
      const prevScale = scaleRef.current;
      const prevPan = panRef.current;
      const ratio = clamped / Math.max(prevScale, 0.001);
      const offsetX = clientX - rect.left - width / 2;
      const offsetY = clientY - rect.top - height / 2;
      const nextPan = clampPan(
        {
          x: offsetX - (offsetX - prevPan.x) * ratio,
          y: offsetY - (offsetY - prevPan.y) * ratio,
        },
        clamped,
        width,
        height,
      );

      scaleRef.current = clamped;
      panRef.current = nextPan;
      setScale(clamped);
      setPan(nextPan);
    },
    [getStageSize, resetZoom],
  );

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (!enabled) return;

      pointersRef.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });

      // Two fingers → pinch zoom (capture so scroll doesn't steal the gesture)
      if (pointersRef.current.size >= 2) {
        suppressClickRef.current = true;
        setLocksScroll(true);
        capturePointer(event);
        const pts = Array.from(pointersRef.current.values());
        modeRef.current = "pinch";
        pinchStartDistanceRef.current = distanceBetween(pts[0], pts[1]);
        pinchStartScaleRef.current = scaleRef.current;
        pinchOriginRef.current = midpointBetween(pts[0], pts[1]);
        panStartRef.current = panRef.current;
        pointerOriginRef.current = null;
        event.preventDefault();
        return;
      }

      // One finger while zoomed → pan only
      if (scaleRef.current > ZOOM_MIN + 0.01) {
        setLocksScroll(true);
        capturePointer(event);
        pointerOriginRef.current = { x: event.clientX, y: event.clientY };
        panStartRef.current = panRef.current;
        modeRef.current = "pan";
        return;
      }

      // One finger at 1x → native scroll only (do not capture / preventDefault)
      setLocksScroll(false);
      modeRef.current = "none";
      pointerOriginRef.current = null;
    },
    [enabled],
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (!enabled) return;
      if (!pointersRef.current.has(event.pointerId)) return;

      pointersRef.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });

      if (modeRef.current === "pinch" && pointersRef.current.size >= 2) {
        event.preventDefault();
        const pts = Array.from(pointersRef.current.values());
        const dist = distanceBetween(pts[0], pts[1]);
        if (pinchStartDistanceRef.current <= 0) return;
        const nextScale =
          pinchStartScaleRef.current * (dist / pinchStartDistanceRef.current);
        applyZoomAtPoint(
          nextScale,
          pinchOriginRef.current.x,
          pinchOriginRef.current.y,
        );
        return;
      }

      if (modeRef.current === "pan" && pointerOriginRef.current) {
        event.preventDefault();
        const { width, height } = getStageSize();
        const nextPan = clampPan(
          {
            x: panStartRef.current.x + (event.clientX - pointerOriginRef.current.x),
            y: panStartRef.current.y + (event.clientY - pointerOriginRef.current.y),
          },
          scaleRef.current,
          width,
          height,
        );
        panRef.current = nextPan;
        setPan(nextPan);
      }
      // mode === "none": let the browser scroll
    },
    [applyZoomAtPoint, enabled, getStageSize],
  );

  const endPointer = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (!enabled) return;
      pointersRef.current.delete(event.pointerId);
      releasePointer(event);

      if (pointersRef.current.size < 2 && modeRef.current === "pinch") {
        modeRef.current =
          scaleRef.current > ZOOM_MIN + 0.01 ? "pan" : "none";
        if (scaleRef.current <= ZOOM_MIN + 0.05) resetZoom();
      }

      if (pointersRef.current.size === 0) {
        modeRef.current = "none";
        pointerOriginRef.current = null;
        if (scaleRef.current <= ZOOM_MIN + 0.05) {
          resetZoom();
        } else {
          setLocksScroll(false);
        }
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 80);
      }
    },
    [enabled, resetZoom],
  );

  const shouldSuppressClick = useCallback(() => {
    if (suppressClickRef.current) return true;
    if (scaleRef.current > ZOOM_MIN + 0.01) return true;
    return false;
  }, []);

  const imageStyle: CSSProperties = {
    transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${scale})`,
    transformOrigin: "center center",
    transition: undefined,
    willChange: isZoomed ? "transform" : undefined,
  };

  const stageProps = {
    ref: setStageRef,
    onPointerDown,
    onPointerMove,
    onPointerUp: endPointer,
    onPointerCancel: endPointer,
  };

  return {
    stageRef,
    stageProps,
    imageStyle,
    scale,
    pan,
    isZoomed,
    blockNativeTouch,
    resetZoom,
    shouldSuppressClick,
  };
}
