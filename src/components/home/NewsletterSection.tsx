"use client";

import { useState } from "react";
import { Check, Mail, Sparkles } from "lucide-react";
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
    <section className="bg-[#FAF7F2] py-5 sm:py-6 border-t border-[#EFE9DF]" aria-labelledby="newsletter-heading">
      <div className="mx-auto max-w-[1140px] px-3 sm:px-4 lg:px-6">
        <div className="mx-auto max-w-xl text-center">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.24em] text-[#8C6830] uppercase">
            <Sparkles className="size-3" />
            <span>Join The Circle</span>
          </div>

          <h2
            id="newsletter-heading"
            className="mt-2.5 font-serif text-3xl font-light tracking-tight text-[#161616] sm:text-4xl"
          >
            Stay in the Glow
          </h2>

          <p className="mt-2 text-xs text-[#78726A] sm:text-sm">
            Discover new collections, exclusive offers, and jewellery inspiration.
          </p>

          {subscribed ? (
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#8C6830]/30 bg-white px-5 py-2.5 text-xs font-medium text-[#161616] shadow-xs">
              <Check className="size-4 text-[#8C6830]" />
              <span>Thank you for subscribing. Check your inbox soon!</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
              <div className="relative flex-1">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#78726A]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  required
                  className="h-11 w-full rounded-full border border-[#EFE9DF] bg-white pl-10 pr-4 text-xs text-[#161616] placeholder:text-[#A39B91] focus:border-[#8C6830] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="h-11 shrink-0 rounded-full bg-[#161616] px-6 text-xs font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#8C6830]"
              >
                {loading ? "Subscribing..." : "Subscribe"}
              </button>
            </form>
          )}

          <p className="mt-3 text-[10.5px] text-[#A39B91]">
            By subscribing you agree to receive email updates. Unsubscribe anytime.
          </p>
        </div>
      </div>
    </section>
  );
}
