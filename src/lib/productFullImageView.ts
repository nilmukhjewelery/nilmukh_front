export const FULL_IMAGE_ZOOM_MIN = 1;
export const FULL_IMAGE_ZOOM_MAX = 4;
export const FULL_IMAGE_ZOOM_STEP = 0.5;
export const FULL_IMAGE_ZOOM_DEFAULT = 1;
/** Double-tap / click zoom level */
export const FULL_IMAGE_ZOOM_TAP = 2.5;

export function getProductFullImageViewHref(slug: string, index = 0): string {
  const safeIndex = Math.max(0, Math.floor(index));
  return `/products/${encodeURIComponent(slug)}/full-img-view?i=${safeIndex}`;
}

export function parseFullImageViewIndex(
  value: string | null | undefined,
  maxIndex: number,
): number {
  const parsed = Number.parseInt(value ?? "0", 10);
  if (Number.isNaN(parsed) || parsed < 0) return 0;
  if (maxIndex < 0) return 0;
  return Math.min(parsed, maxIndex);
}

export function clampFullImageZoom(scale: number): number {
  return Math.min(
    FULL_IMAGE_ZOOM_MAX,
    Math.max(FULL_IMAGE_ZOOM_MIN, Number.isFinite(scale) ? scale : FULL_IMAGE_ZOOM_DEFAULT),
  );
}

export function stepFullImageZoom(scale: number, direction: 1 | -1): number {
  return clampFullImageZoom(scale + direction * FULL_IMAGE_ZOOM_STEP);
}

export type FullImagePan = { x: number; y: number };

export function clampFullImagePan(
  pan: FullImagePan,
  scale: number,
  containerWidth: number,
  containerHeight: number,
): FullImagePan {
  if (scale <= FULL_IMAGE_ZOOM_MIN + 0.001) {
    return { x: 0, y: 0 };
  }
  const maxX = ((scale - 1) * containerWidth) / 2;
  const maxY = ((scale - 1) * containerHeight) / 2;
  return {
    x: Math.min(maxX, Math.max(-maxX, pan.x)),
    y: Math.min(maxY, Math.max(-maxY, pan.y)),
  };
}
