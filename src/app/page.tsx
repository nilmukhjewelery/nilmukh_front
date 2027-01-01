import { Suspense } from "react";
import { HeroSection } from "@/components/home/HeroSection";
// import { BrandTrustStrip } from "@/components/home/BrandTrustStrip";
// import { AnnouncementBar } from "@/components/home/AnnouncementBar";
import { ProductCategorySection } from "@/components/home/ProductCategorySection";
import { NewInSection } from "@/components/home/NewInSection";
// import { FeaturedEditorialSection } from "@/components/home/FeaturedEditorialSection";
import { BestSellerSection } from "@/components/home/BestSellerSection";
// import { ShopByOccasionSection } from "@/components/home/ShopByOccasionSection";
import { PromotionalBannerSection } from "@/components/home/PromotionalBannerSection";
import { TrendingTabsSection } from "@/components/home/TrendingTabsSection";
// import { HomeAboutTeaserSection } from "@/components/home/HomeAboutTeaserSection";
// import { GiftingSection } from "@/components/home/GiftingSection";
import { TestimonialSection } from "@/components/home/TestimonialSection";
import { NewsletterSection } from "@/components/home/NewsletterSection";

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-[#161616]">
      {/* 1. Hero Editorial Banner */}
      <HeroSection />

      {/* 2. Brand Value / Trust Strip */}
      {/* <BrandTrustStrip /> */}
      {/* <AnnouncementBar /> */}

      {/* 3. Shop by Category Strip */}
      <ProductCategorySection />

      {/* 4. Trending / Top Picks with Tabs */}
      <Suspense fallback={null}>
        <TrendingTabsSection />
      </Suspense>

      {/* 5. Best Sellers ("Most Loved Pieces") */}
      <Suspense fallback={null}>
        <BestSellerSection />
      </Suspense>

      {/* 6. Seasonal Promotional Banner */}
      <PromotionalBannerSection />

      {/* 7. New Arrivals ("Just Arrived") */}
      <Suspense fallback={null}>
        <NewInSection />
      </Suspense>

      {/* 8. Customer Reviews & Social Proof */}
      <TestimonialSection />

      {/* 9. Newsletter Signup */}
      {/* <NewsletterSection /> */}
    </div>
  );
}
