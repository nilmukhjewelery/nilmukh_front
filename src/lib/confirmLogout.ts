const FADE_MS = 250;

export function confirmLogout(): Promise<boolean> {
  return new Promise((resolve) => {
    const backdrop = document.createElement("div");
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-label", "Confirm logout");

    Object.assign(backdrop.style, {
      position: "fixed",
      inset: "0",
      zIndex: "9999",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "rgba(17,17,17,0.45)",
      backdropFilter: "blur(6px)",
      WebkitBackdropFilter: "blur(6px)",
      opacity: "0",
      transition: `opacity ${FADE_MS}ms ease`,
    } as Record<string, string>);

    const card = document.createElement("div");
    Object.assign(card.style, {
      background: "#fff",
      borderRadius: "1.25rem",
      padding: "2.25rem 2rem 1.75rem",
      maxWidth: "22rem",
      width: "90vw",
      textAlign: "center",
      boxShadow: "0 24px 64px rgba(17,17,17,0.18)",
      transform: "scale(0.92) translateY(12px)",
      opacity: "0",
      transition: `transform ${FADE_MS}ms ease, opacity ${FADE_MS}ms ease`,
    } as Record<string, string>);

    const iconColor = "#d4b08c";

    card.innerHTML = `
      <div style="margin:0 auto 1.25rem;width:4rem;height:4rem;border-radius:50%;border:2.5px solid ${iconColor};display:flex;align-items:center;justify-content:center;background:rgba(140,104,48,0.08)">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="${iconColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
      </div>
      <h2 style="margin:0 0 0.5rem;font-family:var(--font-serif,serif);font-size:1.35rem;color:#1a1516">Logout?</h2>
      <p style="margin:0 0 1.75rem;font-size:0.875rem;color:rgba(26,21,22,0.55);line-height:1.5">Are you sure you want to sign out of your account?</p>
      <div style="display:flex;gap:0.75rem;justify-content:center">
        <button id="eyoliz-logout-cancel" style="flex:1;height:2.75rem;border:1px solid rgba(22,22,22,0.2);background:transparent;color:#1a1516;font-size:0.8125rem;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;border-radius:0.5rem;cursor:pointer;transition:background 200ms">Cancel</button>
        <button id="eyoliz-logout-confirm" style="flex:1;height:2.75rem;border:none;background:#1a1516;color:#fff;font-size:0.8125rem;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;border-radius:0.5rem;cursor:pointer;transition:background 200ms">Yes, Logout</button>
      </div>
    `;

    backdrop.appendChild(card);
    document.body.appendChild(backdrop);

    requestAnimationFrame(() => {
      backdrop.style.opacity = "1";
      card.style.transform = "scale(1) translateY(0)";
      card.style.opacity = "1";
    });

    const dismiss = (confirmed: boolean) => {
      backdrop.style.opacity = "0";
      card.style.transform = "scale(0.95) translateY(8px)";
      card.style.opacity = "0";
      setTimeout(() => {
        backdrop.remove();
        resolve(confirmed);
      }, FADE_MS);
    };

    document
      .getElementById("eyoliz-logout-cancel")
      ?.addEventListener("click", () => dismiss(false));
    document
      .getElementById("eyoliz-logout-confirm")
      ?.addEventListener("click", () => dismiss(true));
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) dismiss(false);
    });
  });
}
