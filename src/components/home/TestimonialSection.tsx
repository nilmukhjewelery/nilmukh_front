"use client";

import Image from "next/image";
import { BadgeCheck } from "lucide-react";
import { NilmukhStarIcon as Star } from "@/components/shared/NilmukhIcons";
import hero1 from "@/assets/Hero/Hero_1.webp";
import hero2 from "@/assets/Hero/Hero_2.webp";
import hero3 from "@/assets/Hero/Hero_3.webp";
import hero4 from "@/assets/Hero/Hero_4.webp";
import womenNecklace from "@/assets/products/women/women_necklace_1.webp";
import menBracelet from "@/assets/products/men/men_bracelet_1.jpg";
import { InstagramIcon } from "@/components/shared/SocialIcons";

type Testimonial = {
  id: string;
  name: string;
  city: string;
  product: string;
  review: string;
  rating: number;
};

/* const TESTIMONIALS: Testimonial[] = [
  {
    id: "1",
    name: "Priya Sharma",
    city: "Mumbai",
    product: "Bridal Heritage Set",
    review:
      "The bridal set exceeded every expectation. The craftsmanship is exquisite and the packaging felt truly luxurious — I felt like royalty on my wedding day.",
    rating: 5,
  },
  {
    id: "2",
    name: "Ananya Reddy",
    city: "Hyderabad",
    product: "Nilmukh Layered Necklace",
    review:
      "Nilmukh has become my go-to for daily wear jewellery. Real waterproof quality, comfortable weight, and designs that always draw compliments wherever I go.",
    rating: 5,
  },
  {
    id: "3",
    name: "Riya Mehta",
    city: "Ahmedabad",
    product: "Gold Filigree Bangles",
    review:
      "As a retail partner, I trust Nilmukh for consistent finishing and pieces my clients adore. Pricing stays transparent and customer service is first-class.",
    rating: 5,
  },
  {
    id: "4",
    name: "Kavya Nair",
    city: "Kochi",
    product: "Solitaire Tennis Bracelet",
    review:
      "Purchased for my anniversary — the attention to detail and soft satin finish are simply breathtaking. Unboxing felt as special as the jewellery itself.",
    rating: 5,
  },
];

const INSTAGRAM_SHOTS = [
  { id: "1", image: hero2, handle: "@priya_sharma", tag: "Bridal Edit" },
  { id: "2", image: womenNecklace, handle: "@ananya.r", tag: "Daily Layer" },
  { id: "3", image: hero3, handle: "@sneha_k", tag: "Temple Gold" },
  { id: "4", image: hero1, handle: "@meera.style", tag: "Festive Stack" },
  { id: "5", image: menBracelet, handle: "@rohit_m", tag: "Signature Kada" },
  { id: "6", image: hero4, handle: "@nilmukh.jewellery", tag: "New Season" },
]; */

const TESTIMONIALS: Testimonial[] = [
  {
    id: "1",
    name: "Priya Sharma",
    city: "Mumbai",
    product: "Korean Minimal Pendant",
    review:
      "Super lightweight for all-day office wear. I have worn it in humid weather for weeks and the stainless steel finish still looks brand new.",
    rating: 5,
  },
  {
    id: "2",
    name: "Ananya Reddy",
    city: "Hyderabad",
    product: "Layered Daily Necklace",
    review:
      "Nilmukh has become my go-to for daily wear jewellery. Great quality, comfortable fit, and designs that always draw compliments.",
    rating: 5,
  },
  {
    id: "3",
    name: "Riya Mehta",
    city: "Ahmedabad",
    product: "Minimalist Studs & Hoops",
    review:
      "Zero skin irritation even on sensitive ears. Love how clean and minimal the Korean pieces look with both kurtis and western outfits.",
    rating: 5,
  },
  {
    id: "4",
    name: "Kavya Nair",
    city: "Kochi",
    product: "Adjustable Handwear Bracelet",
    review:
      "The bracelet fits my wrist effortlessly and the anti-tarnish stainless steel finish stays bright every day!",
    rating: 5,
  },
];

const INSTAGRAM_SHOTS = [
  { id: "1", image: hero2, handle: "@priya_sharma", tag: "Korean Edit" },
  { id: "2", image: womenNecklace, handle: "@ananya.r", tag: "Daily Layer" },
  { id: "3", image: hero3, handle: "@sneha_k", tag: "Minimalist Gold" },
  { id: "4", image: hero1, handle: "@meera.style", tag: "Everyday Stack" },
  { id: "5", image: menBracelet, handle: "@kavya.n", tag: "Handwear" },
  { id: "6", image: hero4, handle: "@nilmukh.jewellery", tag: "New Arrivals" },
];

export function TestimonialSection() {
  return (
    <section className="site-section bg-[#FDFBF7]" aria-labelledby="testimonials-heading">
      <div className="site-container">
        {/* Section Header */}
        <div className="mb-5 text-center sm:mb-6">
          {/* <p className="site-eyebrow">
            Community Love
          </p> */}
          <h2
            id="testimonials-heading"
            className="site-heading"
          >
            {/* Loved by You */}
            Customer Reviews
          </h2>
        </div>

        {/* Review Cards Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {TESTIMONIALS.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-[#EFE9DF] bg-white p-5 shadow-xs transition-shadow duration-300 hover:shadow-md"
            >
              <div>
                {/* 5-Star Rating */}
                <div className="flex items-center gap-0.5 text-[#D4AF67]">
                  {Array.from({ length: item.rating }).map((_, i) => (
                    <Star key={i} className="size-3.5 fill-[#D4AF67]" />
                  ))}
                </div>

                {/* Review Text */}
                <p className="mt-3 text-[13px] font-normal leading-relaxed text-[#3D3A36]">
                  &ldquo;{item.review}&rdquo;
                </p>
              </div>

              <div className="mt-5 border-t border-[#F2ECE1] pt-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-[#161616]">
                    {item.name}
                  </span>
                  <BadgeCheck className="size-3.5 text-[#8C6830]" />
                </div>
                <p className="text-[11px] text-[#78726A]">
                  {item.city} • <span className="text-[#8C6830]">{item.product}</span>
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* As Seen on You / Social Proof Grid */}
        <div className="mt-7 sm:mt-9">
          <div className="mb-5 flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
            <div>
              {/* <p className="site-eyebrow">
                #NilmukhJewels
              </p> */}
              <h3 className="font-serif text-xl sm:text-2xl text-[#161616]">
                {/* As Seen on You */}
                Styled by You
              </h3>
            </div>
            <a
              href="https://www.instagram.com/nilmukh.jewellery?bqrl=MWNiNjJzdzd1cmE2eA=="
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#161616] uppercase transition-colors hover:text-[#8C6830]"
            >
              <InstagramIcon className="size-3.5" />
              <span>Follow @nilmukh.jewellery</span>
            </a>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 sm:gap-3.5">
            {INSTAGRAM_SHOTS.map((shot) => (
              <a
                key={shot.id}
                href="https://www.instagram.com/nilmukh.jewellery?bqrl=MWNiNjJzdzd1cmE2eA=="
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square overflow-hidden rounded-md bg-[#EDE5D8]"
              >
                <Image
                  src={shot.image}
                  alt={shot.tag}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                  className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100 flex flex-col justify-end p-2.5 text-white">
                  <span className="text-[9px] font-medium tracking-wide text-[#D4AF67]">
                    {shot.tag}
                  </span>
                  <span className="text-[11px] font-semibold truncate">
                    {shot.handle}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
