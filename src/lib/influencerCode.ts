const INFLUENCER_CODE_KEY = "celestia-influencer-code";

export function readInfluencerCode(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(INFLUENCER_CODE_KEY);
    const code = String(raw || "").trim();
    return code || null;
  } catch {
    return null;
  }
}

/** Store only if no code is already saved (first-wins). */
export function captureInfluencerCode(code: string | null | undefined): string | null {
  if (typeof window === "undefined") return null;
  const next = String(code || "").trim();
  if (!next) return readInfluencerCode();

  const existing = readInfluencerCode();
  if (existing) return existing;

  try {
    localStorage.setItem(INFLUENCER_CODE_KEY, next);
    return next;
  } catch {
    return null;
  }
}

export function clearInfluencerCode() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(INFLUENCER_CODE_KEY);
  } catch {
    // ignore storage errors
  }
}
