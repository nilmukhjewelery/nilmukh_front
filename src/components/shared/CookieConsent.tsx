"use client";

import { useEffect, useState } from "react";

const CONSENT_COOKIE = "cookie-consent";

type CookiePreferences = {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
  preferences: boolean;
};

function readConsentCookie(): string | null {
  try {
    if (typeof document === "undefined") return null;
    const prefix = `${CONSENT_COOKIE}=`;
    const entry = document.cookie.split("; ").find((part) => part.startsWith(prefix));
    if (!entry) return null;
    return decodeURIComponent(entry.slice(prefix.length));
  } catch {
    return null;
  }
}

function writeConsentCookie(value: string) {
  try {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(value)}; Path=/; SameSite=Lax${secure}`;
  } catch {
    // Cookie write blocked. The banner still closes for this view.
  }
}

/** Cookie is the store. Copy an older localStorage choice once so the banner does not return. */
function readStoredConsent(): string | null {
  const fromCookie = readConsentCookie();
  if (fromCookie) return fromCookie;

  try {
    const legacy = localStorage.getItem(CONSENT_COOKIE);
    if (!legacy) return null;
    writeConsentCookie(legacy);
    return legacy;
  } catch {
    return null;
  }
}

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const [preferences, setPreferences] = useState<CookiePreferences>({
    necessary: true,
    analytics: false,
    marketing: false,
    preferences: false,
  });

  useEffect(() => {
    if (!readStoredConsent()) {
      setShowBanner(true);
    }
  }, []);

  useEffect(() => {
    if (showBanner) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [showBanner]);

  const saveConsent = (consent: CookiePreferences) => {
    writeConsentCookie(
      JSON.stringify({
        ...consent,
        timestamp: new Date().toISOString(),
      }),
    );

    setShowBanner(false);
    setShowSettings(false);

    window.dispatchEvent(new Event("cookie-consent-updated"));
  };

  const acceptAll = () => {
    saveConsent({
      necessary: true,
      analytics: true,
      marketing: true,
      preferences: true,
    });
  };

  const savePreferences = () => {
    saveConsent(preferences);
  };

  // Disabled / commented out:
  return null;

  // if (!showBanner) return null;

  return (
    <>
      <div className="fixed inset-0 z-[9998] bg-black/20 backdrop-blur-sm transition-opacity duration-500 animate-in fade-in" />

      <div className="fixed top-4 right-4 left-4 z-[9999] rounded-2xl border border-border/50 bg-card/95 shadow-2xl backdrop-blur-xl transition-all duration-500 animate-in fade-in slide-in-from-top-12 md:top-8 md:left-1/2 md:w-[90%] md:max-w-5xl md:-translate-x-1/2">
        <div className="px-6 py-6 md:px-8">
          {!showSettings ? (
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl">
                <h2 className="mb-2 flex items-center gap-2 text-xl font-bold tracking-tight text-foreground">
                  We use cookies
                </h2>

                <p className="text-sm leading-relaxed text-muted-foreground">
                  We use cookies to improve your experience, analyze website
                  traffic, and provide relevant functionality. You can accept
                  all cookies or manage your preferences below.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 md:shrink-0">
                <button
                  type="button"
                  onClick={() => setShowSettings(true)}
                  className="rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground transition-all hover:bg-muted hover:shadow-sm"
                >
                  Manage Preferences
                </button>

                <button
                  type="button"
                  onClick={acceptAll}
                  className="transform rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-md transition-all hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-lg"
                >
                  Accept All
                </button>
              </div>
            </div>
          ) : (
            <>
              <h2 className="mb-5 text-xl font-semibold text-foreground">
                Cookie Preferences
              </h2>

              <div className="max-h-[50vh] space-y-4 overflow-y-auto pr-2">
                <CookieOption
                  title="Necessary Cookies"
                  description="These cookies are required for the website to function properly."
                  checked
                  disabled
                />

                <CookieOption
                  title="Analytics Cookies"
                  description="Help us understand how visitors use our website."
                  checked={preferences.analytics}
                  onChange={(value) =>
                    setPreferences({
                      ...preferences,
                      analytics: value,
                    })
                  }
                />

                <CookieOption
                  title="Marketing Cookies"
                  description="Used to provide relevant advertising and marketing."
                  checked={preferences.marketing}
                  onChange={(value) =>
                    setPreferences({
                      ...preferences,
                      marketing: value,
                    })
                  }
                />

                <CookieOption
                  title="Preference Cookies"
                  description="Remember your preferences and settings."
                  checked={preferences.preferences}
                  onChange={(value) =>
                    setPreferences({
                      ...preferences,
                      preferences: value,
                    })
                  }
                />
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  className="rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  Back
                </button>

                <button
                  type="button"
                  onClick={savePreferences}
                  className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Save Preferences
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function CookieOption({
  title,
  description,
  checked,
  onChange,
  disabled = false,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange?: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-border p-4">
      <div>
        <h3 className="font-medium text-foreground">{title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>

      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
        className="h-5 w-5 rounded border-border text-primary accent-primary focus:ring-primary disabled:opacity-50"
      />
    </div>
  );
}
