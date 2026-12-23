"use client";

import { PageImageHero } from "@/components/shared/PageImageHero";
import { LazySection } from "@/components/shared/LazySection";
import { AboutBreadcrumb } from "@/components/about/AboutBreadcrumb";
import { AboutOrganizationSection } from "@/components/about/AboutOrganizationSection";
import hero1 from "@/assets/Hero/Hero_1.webp";
import hero2 from "@/assets/Hero/Hero_2.webp";
import hero3 from "@/assets/Hero/Hero_3.webp";

export function AboutPageContent() {
  return (
    <>
      {/* <PageImageHero
        images={[hero1, hero2, hero3]}
        alt="nilmukh craftsmanship"
        ariaLabel="About nilmukh"
      /> */}

      <LazySection minHeight="min-h-[60vh]">
        <div className="relative overflow-hidden bg-white">
          <div className="site-container relative py-8 lg:py-12">
            {/* <AboutBreadcrumb /> */}
            <AboutOrganizationSection />
          </div>
        </div>
      </LazySection>
    </>
  );
}
