"use client";

import { useState } from "react";
import {
  NilmukhCheckIcon as Check,
  NilmukhMailIcon as Mail,
} from "@/components/shared/NilmukhIcons";
import { NilmukhLoader } from "@/components/shared/NilmukhLoader";
import { toast } from "sonner";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@") || !trimmed.includes(".")) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubscribed(true);
      toast.success("Welcome to nilmukh. You're now subscribed!");
    }, 600);
  };

  return (
    <section className="site-section border-t border-[#EFE9DF] bg-[#FAF7F2]" aria-labelledby="newsletter-heading">
      <div className="site-container">
        <div className="mx-auto max-w-xl text-center">
          {/* <div className="site-eyebrow inline-flex items-center gap-1.5">
            <Sparkles className="size-3" />
            <span>Join The Circle</span>
          </div> */}

          <h2
            id="newsletter-heading"
            className="site-heading"
          >
            {/* Stay in the Glow */}
            Stay Updated
          </h2>

          <p className="site-subheading mt-1.5">
            {/* Discover new collections, exclusive offers, and jewellery inspiration. */}
            New arrivals and restocks, straight to your inbox.
          </p>

          {subscribed ? (
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#8C6830]/30 bg-white px-5 py-2.5 text-xs font-medium text-[#161616] shadow-xs">
              <Check className="size-4 text-[#8C6830]" />
              <span>Thank you for subscribing. Check your inbox soon!</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mx-auto mt-6 flex max-w-md flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Mail className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#78726A]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  required
                  className="h-11 w-full rounded-full border border-[#E5E0D8] bg-white pl-10 pr-4 text-sm text-[#161616] placeholder:text-[#A39B91] focus:border-[#161616] focus:outline-none focus:ring-2 focus:ring-[#8C6830]/15"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#161616] px-6 text-xs font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#8C6830] disabled:opacity-75"
              >
                {loading ? <NilmukhLoader size="xs" className="text-white" /> : "Subscribe"}
              </button>
            </form>
          )}

          <p className="mt-3 text-[11px] text-[#8E867D]">
            By subscribing you agree to receive email updates. Unsubscribe anytime.
          </p>
        </div>
      </div>
    </section>
  );
}
