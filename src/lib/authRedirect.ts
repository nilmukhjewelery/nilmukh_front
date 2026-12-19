export function getSafeRedirectPath(
  value?: string | null,
  fallback = "/account",
) {
  if (!value?.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}

export function buildLoginUrl(returnPath?: string | null) {
  const path = getSafeRedirectPath(returnPath, "");
  const base = path.split("?")[0];
  if (
    !path ||
    base === "/account" ||
    base === "/account/register" ||
    base === "/account/continue" ||
    base === "/account/forgot-password"
  ) {
    return "/account";
  }
  return `/account?redirect=${encodeURIComponent(path)}`;
}

/** Cart checkout guest flow: name + mobile → checkout address (skips OTP). */
export function buildQuickCheckoutAuthUrl(returnPath = "/checkout") {
  const path = getSafeRedirectPath(returnPath, "/checkout");
  return `/account/continue?redirect=${encodeURIComponent(path)}`;
}
