# evoliz_web — Simple Guide: Weaknesses, Failures & Fixes

> **Date:** July 11, 2026  
> **Your project:** Eyoliz B2B jewellery website (Next.js frontend + separate backend API)

This file explains in **simple words**:
- Where your project is weak today
- **When it can fail** (example: 30,000 users per day)
- **Next.js problems** in your current setup
- **What to fix first** and how

---

## Table of Contents

1. [Simple Summary](#1-simple-summary)
2. [What Happens at 30,000 Users Per Day?](#2-what-happens-at-30000-users-per-day)
3. [When Will Your Project Fail?](#3-when-will-your-project-fail)
4. [All Weaknesses (Easy List)](#4-all-weaknesses-easy-list)
5. [Next.js Problems in Your Project](#5-nextjs-problems-in-your-project)
6. [How to Fix — Step by Step](#6-how-to-fix--step-by-step)
7. [Final Checklist](#7-final-checklist)

---

## 1. Simple Summary

Your website looks good, but **under the hood it is built like a normal React app inside Next.js**. Most data loads **after the page opens in the browser**, not on the server.

| Area | What you have now | Problem when traffic grows |
|------|-------------------|----------------------------|
| Page loading | Data loads in browser after page opens | Slow + Google SEO suffers |
| Backend calls | Browser talks directly to API every time | Too many requests → server crashes |
| Login | Token saved in browser `localStorage` | Not very safe |
| Category page | Only **12 products** shown | Buyers cannot see full catalog |
| Loading screen | **2.6 second** wait on every visit | Feels slow even if site is fast |
| Deploy setup | No env example, no Docker, no CI | Easy to break on live server |

### One-line answer

> **At 30,000 users/day, your backend API will break first — not Next.js.**  
> Because every user makes **5–10 API calls per page**, and nothing is cached on the server.

---

## 2. What Happens at 30,000 Users Per Day?

### Simple traffic example

| Thing | Normal day | Busy peak hour |
|-------|------------|----------------|
| Users per day | 30,000 | — |
| Pages each user opens | 5–8 pages | — |
| Total page views | 1.5 lakh – 2.4 lakh | — |
| Busiest hour traffic | ~15% of day | ~25% of day |
| Pages per minute (peak) | ~375 | ~1,000 |
| API calls per page | 5–10 calls | 5–10 calls |
| **API calls per minute (peak)** | **~2,000 – 4,000** | **~5,000 – 10,000** |

### How your site works today

```
User opens website
    ↓
Next.js sends HTML + JavaScript
    ↓
Browser calls your Backend API  ← THIS BREAKS FIRST
    ↓
Images come from S3
    ↓
Payment goes to Razorpay (checkout only)
```

**Important points:**
- Next.js mostly sends files (JS, CSS). That part can handle 30K users if CDN is used.
- Your **backend gets 7.5 lakh to 24 lakh API hits per day** with current code.
- **Homepage alone** makes ~6 API calls (categories, best sellers, new items, menu, cart, etc.).

---

## 3. When Will Your Project Fail?

### 🔴 Serious — Site stops working or users leave

| # | When | What user sees | Why in your code |
|---|------|----------------|------------------|
| 1 | 30K users/day (normal peak) | Slow pages, blank products, timeout errors | All data loads in browser; no cache; failed calls retry 2 times |
| 2 | Backend server down | "Backend server is not running" everywhere | `src/utils/axios.ts` — no backup plan |
| 3 | Many users login at same time (OTP) | Cannot login, cannot checkout | OTP + SMS load on backend |
| 4 | Many users pay at same time | Payment errors, duplicate clicks | Payment handled fully in browser |
| 5 | Sale on one category | That page + whole site becomes slow | Category page makes 4–6 API calls at once |
| 6 | `NEXT_PUBLIC_STORE_ID` missing on server | **Whole app crashes** | `requireStoreId()` throws error |

### 🟠 Important — Site works but you lose money

| # | When | What user sees | Why in your code |
|---|------|----------------|------------------|
| 7 | Users come from Google | Bad ranking, products not found on Google | Product data loads after page opens — Google sees empty page |
| 8 | Category has 500 products | User sees only **12 products** | `COLLECTION_PRODUCT_LIMIT = 12` in `CategoryProductsPage.tsx` |
| 9 | User changes filter on New Arrivals | Page hangs 2–5 seconds | Loads 80 products at once (`newArrivalFilters.ts`) |
| 10 | User opens any page | Waits **2.6 seconds** every time | `PreLoader.tsx` — fixed timer, not real loading |
| 11 | Mobile user on slow internet | Page feels very heavy | Big animations + hero video + many images on homepage |
| 12 | Guest opens `/checkout` | Checkout flashes, then redirects to login | Protection only in browser code, not on server |

### 🟡 Medium — Security and maintenance issues

| # | When | What happens | Why |
|---|------|--------------|-----|
| 13 | Website hacked (XSS) | User login token stolen | Token stored in `localStorage` |
| 14 | Login expires while browsing | Sudden redirect to login page | Full page reload on 401 error |
| 15 | Demo OTP left in production | Anyone can login with `123456` | `DEMO_OTP` in `AuthProvider.tsx` |
| 16 | Deploy without env variables | Random errors or crash | No `.env.example` file |
| 17 | No proper deploy pipeline | Broken code goes live | No CI/CD checks |

### 🟢 Small — Not urgent but should clean up

| # | Issue | Why |
|---|-------|-----|
| 18 | Admin login code in storefront | `axios.ts` has admin code but this app has no admin |
| 19 | Fake orders in localStorage | Old test code still in `AuthProvider` |
| 20 | All products show rating 4.8 | Hardcoded in `mapProduct.ts` |

---

## 4. All Weaknesses (Easy List)

### A. Page & data loading

| Problem | Where | What it means |
|---------|-------|---------------|
| Almost everything is client-side | 80+ files with `"use client"` | Page opens empty, then loads data — slow + bad for SEO |
| Product page forced dynamic | `src/app/products/[slug]/page.tsx` | No caching benefit |
| Heavy code loads on every page | Hero, animations, checkout | Big JavaScript file = slow on mobile |
| No lazy loading | No `next/dynamic` used | User downloads code they may never use |

### B. API & backend

| Problem | Where | What it means |
|---------|-------|---------------|
| Browser calls API directly | `src/utils/axios.ts` | No middle layer to cache or protect API |
| No Next.js API routes | Only `src/services/api/*` | Cannot hide backend URL or cache on server |
| Category page = many calls | `CategoryProductsPage.tsx` | 5–6 API calls for one page |
| Header loads menu every time | `Header.tsx` | Same category data fetched again and again |
| Search has "load more", category does not | `useProduct.ts` | Search works better than category pages |

### C. Login & security

| Problem | Where | What it means |
|---------|-------|---------------|
| Token in localStorage | `AuthProvider.tsx` | Not safe if someone injects bad script |
| No middleware | No `middleware.ts` file | Checkout/orders not protected on server |
| Login check in browser only | `CheckoutPageContent.tsx` | User can briefly see protected pages |

### D. Speed & images

| Problem | Where | What it means |
|---------|-------|---------------|
| 2.6s fake loading screen | `PreLoader.tsx` | Wastes time on every visit |
| Heavy homepage | `HeroSection.tsx` + video | Slow on mobile |
| Too many animation libraries | framer-motion, gsap | Bigger app size |
| sweetalert2 loaded globally | `globals.css` | Loaded even when not needed |

### E. Business logic

| Problem | Where | What it means |
|---------|-------|---------------|
| Only 12 products on category | `CategoryProductsPage.tsx` | Wholesale buyers cannot browse full stock |
| Min order ₹9,999 shown in header | `Header.tsx` | Must also be checked on backend |
| One store only | `storeConfig.ts` | Hard to add more stores later |

### F. Deployment

| Missing | What it means |
|---------|---------------|
| `.env.example` | New developer does not know which variables to set |
| `Dockerfile` | Hard to run same setup on every server |
| CI/CD | No automatic test before going live |
| Error monitoring (Sentry) | You find out about bugs only when users complain |

---

## 5. Next.js Problems in Your Project

Next.js is a powerful framework. But **you are not using its best features**. Right now it works mostly like a **folder structure for a normal React app**.

### Simple explanation of the main problems

| # | Next.js feature you are NOT using | How it hurts your project | Easy fix |
|---|-----------------------------------|---------------------------|----------|
| 1 | **Server-side loading** | Page opens → then API calls → user waits | Load product data on server before sending page |
| 2 | **Page caching (ISR)** | Same product fetched again for every user | Cache product page for 60 seconds |
| 3 | **Middleware** | Login pages not protected properly | Add `middleware.ts` to block guests from checkout |
| 4 | **API routes (middle layer)** | Backend URL visible in browser | Create `src/app/api/...` to sit between user and backend |
| 5 | **Lazy load heavy parts** | Big JS file on first visit | Load Hero, checkout, modals only when needed |
| 6 | **SEO metadata from API** | Google does not see product name/price well | Fetch product on server and set page title |
| 7 | **Loading & error pages** | One global preloader for everything | Add `loading.tsx` and `error.tsx` per route |

### What Next.js gives you vs what you use

| Next.js power | Using it? | Should use for |
|---------------|-----------|----------------|
| Server Components | ❌ No | Product list, categories |
| Page caching (`revalidate`) | ❌ No | Category & product pages |
| API routes | ❌ No | Cache backend responses |
| Middleware | ❌ No | Protect checkout & account |
| `loading.tsx` / `error.tsx` | ❌ No | Better loading and error UI |
| `next/dynamic` | ❌ No | Hero, checkout, modals |
| Prefetch data on server | ❌ No | Faster product detail page |

### Biggest Next.js mistake in your project

You use `force-dynamic` on product pages **but still load data in the browser**.

That means:
- Page cannot be cached ❌
- Google cannot read product info ❌
- User still waits for API ❌

**You get the bad parts of both approaches.**

---

## 6. How to Fix — Step by Step

### Step 1 — Quick fixes (1–3 days) ✅ Do this first

| # | Fix | File | Why |
|---|-----|------|-----|
| 1 | Remove or shorten preloader | `src/app/layout.tsx`, `PreLoader.tsx` | Save 2.6 seconds on every visit |
| 2 | Show more than 12 products | `CategoryProductsPage.tsx` | Buyers can see full catalog |
| 3 | Add `.env.example` | Create new file | Team knows required env vars |
| 4 | Hide demo OTP in production | `AuthProvider.tsx` | Security |
| 5 | Add loading page for products | `src/app/products/[slug]/loading.tsx` | Better than global spinner |
| 6 | Remove old admin code | `src/utils/axios.ts` | Clean code |

**Fix preloader (easy way):**

```tsx
// src/app/layout.tsx — remove this line:
// <Preloader />

// OR in PreLoader.tsx — hide when page is really ready (not after 2.6s):
useEffect(() => {
  const hide = () => setIsLoading(false);
  if (document.readyState === "complete") hide();
  else window.addEventListener("load", hide);
  return () => window.removeEventListener("load", hide);
}, []);
```

**Fix category — show more products:**

```tsx
// CategoryProductsPage.tsx
// Change from: only 12 products
// Change to: use useGetProductsInfinite + "Load more" button
// (Search page already uses this — copy same pattern)
```

---

### Step 2 — Ready for 30K users (1–2 weeks) ⚠️

| # | Fix | Why |
|---|-----|-----|
| 1 | Load product data on server | Faster page + Google can read products |
| 2 | Add `middleware.ts` | Block guest users from checkout on server |
| 3 | Move login token to httpOnly cookie | Safer than localStorage |
| 4 | Add API cache layer in Next.js | Same product not fetched 1000 times |
| 5 | Reduce homepage API calls | 6 calls → 1 or 2 calls |
| 6 | Lazy load Hero & heavy sections | Smaller first download |
| 7 | Put images behind CDN | Faster image loading in India |
| 8 | Rate limit OTP on backend | Stop OTP spam at peak hours |

**Protect checkout (create new file `src/middleware.ts`):**

```tsx
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const path = request.nextUrl.pathname;

  const needsLogin =
    path.startsWith("/checkout") ||
    path.startsWith("/account/orders") ||
    path.startsWith("/account/addresses");

  if (needsLogin && !token) {
    return NextResponse.redirect(new URL("/account", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/checkout/:path*", "/account/orders/:path*", "/account/addresses/:path*"],
};
```

**Load product on server (update `src/app/products/[slug]/page.tsx`):**

```tsx
// Remove: export const dynamic = "force-dynamic";
// Add: export const revalidate = 60;  // cache page for 60 seconds
// Fetch product on server before showing page
// Pass data to client so user does not wait again
```

---

### Step 3 — Production ready (2–4 weeks) 🔒

| # | Fix | Why |
|---|-----|-----|
| 1 | Docker + `output: "standalone"` | Same setup on every server |
| 2 | GitHub Actions (lint + build) | Broken code does not go live |
| 3 | `error.tsx` on main routes | One error does not break whole page |
| 4 | Redis cache on backend | Backend handles more users |
| 5 | Load testing (k6) | Test 30K users before real traffic |
| 6 | Sentry error tracking | Know bugs before users report |
| 7 | Security headers | Basic protection from common attacks |

---

## 7. Final Checklist

### Can your project handle 30,000 users per day?

| Question | Ready? | Fix in |
|----------|--------|--------|
| Backend can handle 10+ lakh API calls/day? | ❓ Unknown | Test backend separately |
| Product data cached? | ❌ No | Step 2 |
| Category shows all products? | ❌ No (only 12) | Step 1 |
| Login is secure? | ❌ No | Step 3 |
| No fake 2.6s wait? | ❌ No | Step 1 |
| Google can read product pages? | ❌ No | Step 2 |
| Checkout protected on server? | ❌ No | Step 2 |
| Small first JS download? | ❓ Probably no | Step 2 |
| Proper deploy files? | ❌ No | Step 1 + 3 |
| Error monitoring? | ❌ No | Step 3 |

### Files to change first (best return)

1. `src/app/layout.tsx` — fix preloader  
2. `src/components/category/CategoryProductsPage.tsx` — load more products  
3. `src/app/products/[slug]/page.tsx` — server load + cache  
4. `src/middleware.ts` — **create new**  
5. `src/utils/axios.ts` — safer auth  
6. `.env.example` — **create new**  
7. `next.config.ts` — production settings  

---

## Current vs Better Setup (Simple Picture)

### Today (weak for high traffic)

```
User → Next.js (empty page) → Browser calls API 5-10 times → Backend
                                      (no cache)
```

### After fixes (ready for 30K users)

```
User → Next.js (page already has data) → Cache → Backend (only when needed)
                                      (0-2 API calls)
```

---

## Short Answers (FAQ)

| Question | Answer |
|----------|--------|
| Will Next.js crash at 30K users/day? | **Probably not** — if static files use CDN |
| Will your full project work at 30K users/day? | **Probably not** — backend + slow UX will fail first |
| What is the #1 fix? | **Load and cache product data on server** |
| What is the #1 business bug? | **Only 12 products shown** on category page |
| What is the #1 Next.js mistake? | Using `force-dynamic` but still loading data in browser |
| What to do this week? | Remove preloader + add "Load more" on category pages |

---

## Required Environment Variables

Create `.env.example` with:

```env
NEXT_PUBLIC_BACKEND_URL=https://your-api.com/api
NEXT_PUBLIC_STORE_ID=your-store-id
```

If `NEXT_PUBLIC_STORE_ID` is missing → **app crashes**.

---

*This report is based on reading your evoliz_web code. Backend server power, database speed, and SMS/OTP limits must be tested separately on live server.*
