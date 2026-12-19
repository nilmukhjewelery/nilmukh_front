"use client";

import { useEffect } from "react";

const RELOAD_KEY = "celestia:chunk-load-reload";

function isChunkLoadError(error: unknown) {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : String((error as { message?: string })?.message || error || "");

  return /Loading chunk [\w-]+ failed|ChunkLoadError|Failed to fetch dynamically imported module|error loading dynamically imported module/i.test(
    message,
  );
}

export function ChunkLoadRecovery() {
  useEffect(() => {
    const recover = (error: unknown) => {
      if (!isChunkLoadError(error) || typeof window === "undefined") return;

      try {
        if (sessionStorage.getItem(RELOAD_KEY) === "1") return;
        sessionStorage.setItem(RELOAD_KEY, "1");
      } catch {
        // sessionStorage may be blocked
      }

      window.location.reload();
    };

    const onError = (event: ErrorEvent) => {
      recover(event.error || event.message);
    };

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      recover(event.reason);
    };

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onUnhandledRejection);

    // Clear guard after a successful settle so a later deploy can recover again.
    const clearTimer = window.setTimeout(() => {
      try {
        sessionStorage.removeItem(RELOAD_KEY);
      } catch {
        // ignore
      }
    }, 8000);

    return () => {
      window.clearTimeout(clearTimer);
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
    };
  }, []);

  return null;
}
