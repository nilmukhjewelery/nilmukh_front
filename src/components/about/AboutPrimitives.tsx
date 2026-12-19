import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function AboutGoldLine({ className }: { className?: string }) {
  return <div className={cn("eyoliz-gold-line h-px opacity-70", className)} />;
}

export function AboutEyebrow({
  children,
  className,
  light = false,
}: {
  children: ReactNode;
  className?: string;
  light?: boolean;
}) {
  return (
    <p
      className={cn(
        "text-[9px] font-medium tracking-[0.28em] uppercase sm:text-[10px]",
        light ? "text-eyoliz-gold-light" : "text-eyoliz-gold-dark",
        className,
      )}
    >
      {children}
    </p>
  );
}

export function AboutSectionShell({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn("mt-5 lg:mt-5", className)}>
      {children}
    </section>
  );
}

export function AboutSectionHeader({
  eyebrow,
  title,
  highlight,
  description,
  align = "center",
  light = false,
}: {
  eyebrow: string;
  title: string;
  highlight?: string;
  description?: string;
  align?: "center" | "left";
  light?: boolean;
}) {
  const centered = align === "center";

  return (
    <div className={cn(centered && "text-center")}>
      <AboutEyebrow light={light}>{eyebrow}</AboutEyebrow>
      <h2
        className={cn(
          "mt-3 font-mono text-2xl leading-tight tracking-wide sm:text-3xl lg:text-[2rem]",
          light ? "text-eyoliz-white" : "text-eyoliz-black",
        )}
      >
        {title}
        {highlight ? (
          <span className="text-eyoliz-gold"> {highlight}</span>
        ) : null}
      </h2>
      {description ? (
        <p
          className={cn(
            "mt-3 max-w-2xl text-sm leading-relaxed sm:text-[15px] sm:leading-7",
            centered && "mx-auto",
            light ? "text-eyoliz-white/65" : "text-eyoliz-black/55",
          )}
        >
          {description}
        </p>
      ) : null}
      <AboutGoldLine
        className={cn("mt-5 w-16", centered && "mx-auto", light && "opacity-40")}
      />
    </div>
  );
}
