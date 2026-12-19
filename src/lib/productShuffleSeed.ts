"use client";

/**
 * Backend shuffle uses shuffle_seed. Keep the same seed when returning from
 * product detail; create a new seed on fresh visits / refresh / filter change.
 */

const PRESERVE_KEY = "celestia-preserve-product-order";
const SCROLL_KEY = "celestia-list-scroll";
const PDP_SCROLL_KEY = "celestia-pdp-back-scroll";
const seedStorageKey = (listKey: string) => `celestia-product-shuffle-seed:${listKey}`;

type PdpScrollEntry = {
  path: string;
  fromSlug: string;
  y: number;
  productId?: string;
};

type PdpScrollRestore = {
  y: number;
  productId?: string;
};

const activeSeeds = new Map<string, string>();
const activeRefs = new Map<string, number>();
/** Survives Strict Mode remount after an entry is popped from the stack. */
const pdpRestoreCache = new Map<string, PdpScrollRestore>();

function normalizeSlug(slug: string) {
  return decodeURIComponent(slug).trim().toLowerCase();
}

function readPdpStack(): PdpScrollEntry[] {
  try {
    const raw = sessionStorage.getItem(PDP_SCROLL_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw) as PdpScrollEntry | PdpScrollEntry[];
    if (Array.isArray(data)) return data.filter(Boolean);
    if (data && typeof data === "object") return [data as PdpScrollEntry];
    return [];
  } catch {
    return [];
  }
}

function writePdpStack(stack: PdpScrollEntry[]) {
  try {
    if (stack.length === 0) sessionStorage.removeItem(PDP_SCROLL_KEY);
    else sessionStorage.setItem(PDP_SCROLL_KEY, JSON.stringify(stack));
  } catch {
    /* ignore */
  }
}

export function markPreserveProductOrder(clickedProductId?: string) {
  try {
    clearPreservedPdpScroll();
    sessionStorage.setItem(PRESERVE_KEY, "1");
    sessionStorage.setItem(
      SCROLL_KEY,
      JSON.stringify({
        path: `${window.location.pathname}${window.location.search}`,
        y: window.scrollY,
        ...(clickedProductId ? { productId: clickedProductId } : {}),
      }),
    );
  } catch {
    /* ignore */
  }
}

/** Push one back-step so PD → PD → PD restores each clicked card on Back. */
export function markPreservePdpScroll(clickedProductId: string) {
  try {
    const { pathname, search } = window.location;
    if (!pathname.startsWith("/products/") || pathname.includes("/full-img-view")) {
      return;
    }
    sessionStorage.setItem(PRESERVE_KEY, "1");
    const fromSlug = normalizeSlug(
      pathname.split("/products/")[1]?.split("/")[0] ?? "",
    );
    pdpRestoreCache.delete(fromSlug);
    const stack = readPdpStack();
    stack.push({
      path: `${pathname}${search}`,
      fromSlug,
      y: window.scrollY,
      productId: clickedProductId,
    });
    writePdpStack(stack);
  } catch {
    /* ignore */
  }
}

/** Peek last saved scroll for this PDP (stack — each Back step has its own entry). */
export function peekPreservedPdpScroll(slug: string): PdpScrollRestore | null {
  const normalized = normalizeSlug(slug);
  const cached = pdpRestoreCache.get(normalized);
  if (cached) return cached;

  const stack = readPdpStack();
  for (let i = stack.length - 1; i >= 0; i -= 1) {
    if (normalizeSlug(stack[i]?.fromSlug ?? "") !== normalized) continue;
    const restore: PdpScrollRestore = {
      y: typeof stack[i].y === "number" ? stack[i].y : 0,
      productId: stack[i].productId,
    };
    pdpRestoreCache.set(normalized, restore);
    return restore;
  }
  return null;
}

/** Pop this PDP’s back entry after scroll restore. */
export function clearPreservedPdpScrollForSlug(slug: string) {
  const normalized = normalizeSlug(slug);
  const stack = readPdpStack();
  for (let i = stack.length - 1; i >= 0; i -= 1) {
    if (normalizeSlug(stack[i]?.fromSlug ?? "") !== normalized) continue;
    stack.splice(i, 1);
    writePdpStack(stack);
    return;
  }
}

export function clearPreservedPdpScroll() {
  try {
    sessionStorage.removeItem(PDP_SCROLL_KEY);
    pdpRestoreCache.clear();
  } catch {
    /* ignore */
  }
}

/** @deprecated use peekPreservedPdpScroll + clearPreservedPdpScrollForSlug */
export function consumePreservedPdpScroll(path?: string): PdpScrollRestore | null {
  try {
    const current =
      path ?? `${window.location.pathname}${window.location.search}`;
    const slug = current.split("/products/")[1]?.split(/[/?#]/)[0] ?? "";
    const data = peekPreservedPdpScroll(slug);
    if (!data) return null;
    clearPreservedPdpScrollForSlug(slug);
    return data;
  } catch {
    return null;
  }
}

/** Peek list scroll for back restore (does not clear — safe with Strict Mode). */
export function peekPreservedListScroll(
  path?: string,
): { y: number; productId?: string } | null {
  try {
    const raw = sessionStorage.getItem(SCROLL_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as {
      path?: string;
      y?: number;
      productId?: string;
    };
    const current =
      path ?? `${window.location.pathname}${window.location.search}`;
    if (!data.path || data.path !== current) return null;
    if (typeof data.y !== "number" || data.y < 0) return null;
    if (data.y === 0 && !data.productId) return null;
    return {
      y: data.y,
      productId: data.productId,
    };
  } catch {
    return null;
  }
}

export function clearPreservedListScroll() {
  try {
    sessionStorage.removeItem(SCROLL_KEY);
  } catch {
    /* ignore */
  }
}

/** Restore scroll saved when opening a product from a list (back navigation). */
export function consumePreservedListScroll(path?: string): number | null {
  const data = peekPreservedListScroll(path);
  if (!data) return null;
  clearPreservedListScroll();
  return data.y > 0 ? data.y : null;
}

function peekPreserve() {
  try {
    return sessionStorage.getItem(PRESERVE_KEY) === "1";
  } catch {
    return false;
  }
}

function clearPreserve() {
  try {
    sessionStorage.removeItem(PRESERVE_KEY);
  } catch {
    /* ignore */
  }
}

function readSeed(listKey: string): string | null {
  try {
    return sessionStorage.getItem(seedStorageKey(listKey));
  } catch {
    return null;
  }
}

function saveSeed(listKey: string, seed: string) {
  try {
    sessionStorage.setItem(seedStorageKey(listKey), seed);
  } catch {
    /* ignore */
  }
}

export function createShuffleSeed() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

/** Stable key from list filters (excludes pagination / seed). */
export function buildProductListKey(params: Record<string, unknown> | undefined): string {
  const {
    offset: _o,
    limit: _l,
    shuffle_seed: _s,
    store_id: _store,
    ...rest
  } = params ?? {};
  return JSON.stringify(rest);
}

/**
 * Resolve seed for a product list visit.
 * - Preserve flag (from PDP link): reuse last seed for THIS listKey only
 * - Other lists on PDP must not clear the preserve flag (shop seed stays intact)
 * - Otherwise: new random seed
 */
export function resolveShuffleSeed(listKey: string): string {
  const existing = activeSeeds.get(listKey);
  if (existing) return existing;

  const preserve = peekPreserve();
  let seed: string;

  if (preserve) {
    const saved = readSeed(listKey);
    if (saved) {
      seed = saved;
      queueMicrotask(clearPreserve);
    } else {
      seed = createShuffleSeed();
    }
  } else {
    seed = createShuffleSeed();
  }

  saveSeed(listKey, seed);
  activeSeeds.set(listKey, seed);
  return seed;
}

export function retainShuffleList(listKey: string) {
  activeRefs.set(listKey, (activeRefs.get(listKey) ?? 0) + 1);
}

export function releaseShuffleList(listKey: string) {
  const count = (activeRefs.get(listKey) ?? 1) - 1;
  if (count > 0) {
    activeRefs.set(listKey, count);
    return;
  }
  activeRefs.delete(listKey);
  queueMicrotask(() => {
    if (!activeRefs.has(listKey)) activeSeeds.delete(listKey);
  });
}
