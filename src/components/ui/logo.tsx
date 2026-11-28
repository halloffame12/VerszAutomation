import { cn } from "@/lib/utils";

/**
 * VERSZ wordmark. Deliberately typographic: the product name is set in the
 * display face with a vermillion square replacing the period.
 */
export function Wordmark({
  className,
  size = "md",
}: {
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-1.5 font-display font-semibold uppercase leading-none tracking-[-0.04em] text-ink",
        size === "sm" && "text-sm",
        size === "md" && "text-base",
        size === "lg" && "text-xl",
        className,
      )}
    >
      VERSZ
      <span
        aria-hidden
        className={cn(
          "inline-block bg-accent",
          size === "sm" && "size-1",
          size === "md" && "size-1.5",
          size === "lg" && "size-2",
        )}
      />
    </span>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-flex size-7 items-center justify-center border border-ink bg-ink text-canvas",
        className,
      )}
    >
      <span className="font-display text-xs font-semibold leading-none">V</span>
      <span className="absolute -right-px -top-px size-1.5 bg-accent" />
    </span>
  );
}
