import Image from "next/image";
import celestiaLogoImage from "@/assets/Logo/Logo.png";
import { cn } from "@/lib/utils";

type CelestiaLogoProps = {
  className?: string;
  priority?: boolean;
};

export function CelestiaLogo({ className, priority = false }: CelestiaLogoProps) {
  return (
    <Image
      src={celestiaLogoImage}
      alt="nilmukh"
      priority={priority}
      sizes="(max-width: 640px) 160px, (max-width: 1024px) 200px, 240px"
      className={cn(
        "h-14 w-auto max-w-[min(52vw,220px)] object-contain object-left sm:h-16 sm:max-w-[240px] lg:h-[4.75rem] lg:max-w-[280px]",
        className,
      )}
    />
  );
}
