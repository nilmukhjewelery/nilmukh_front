import type { ReactNode } from "react";

function renderInlineMarkdown(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-medium text-eyoliz-black">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function splitDescriptionLines(text: string): string[] {
  return text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

type ProductLongDescriptionProps = {
  content: string;
  className?: string;
  itemClassName?: string;
};

export function ProductLongDescription({
  content,
  className,
  itemClassName,
}: ProductLongDescriptionProps) {
  const lines = splitDescriptionLines(content);

  if (!lines.length) return null;

  return (
    <div className={className}>
      {lines.map((line) => (
        <p
          key={line.slice(0, 48)}
          className={itemClassName ?? "text-sm leading-relaxed text-eyoliz-black/70 sm:text-[15px] sm:leading-7"}
        >
          {renderInlineMarkdown(line)}
        </p>
      ))}
    </div>
  );
}
