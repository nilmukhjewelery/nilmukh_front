import Image from "next/image";
import nilmukhLogoImage from "@/assets/Logo/logo.webp";
import nilmukhLogoMarkImage from "@/assets/Logo/logo-mark.webp";
import { cn } from "@/lib/utils";

type NilmukhLogoProps = {
  className?: string;
  priority?: boolean;
  variant?: "full" | "mark";
};

export function NilmukhLogo({
  className,
  priority = false,
  variant = "full",
}: NilmukhLogoProps) {
  const isMark = variant === "mark";

  return (
    <Image
      src={isMark ? nilmukhLogoMarkImage : nilmukhLogoImage}
      alt="Nilmukh"
      priority={priority}
      sizes={
        isMark
          ? "(max-width: 640px) 48px, 64px"
          : "(max-width: 640px) 160px, (max-width: 1024px) 200px, 240px"
      }
      className={cn(
        isMark
          ? "h-10 w-auto object-contain"
          : "h-14 w-auto max-w-[min(52vw,220px)] object-contain object-left sm:h-16 sm:max-w-[240px] lg:h-[4.75rem] lg:max-w-[280px]",
        className,
      )}
    />
  );
}
