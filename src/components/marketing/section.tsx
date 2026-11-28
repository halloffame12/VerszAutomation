import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Editorial page frame: a max-width column with hairline rules on both sides,
 * consistent with the marketing grid and the application shell.
 */
export function Container({
  children,
  className,
  width = "wide",
}: {
  children: React.ReactNode;
  className?: string;
  width?: "wide" | "narrow" | "prose";
}) {
  return (
    <div
      className={cn(
        "mx-auto w-full border-x border-line px-5 sm:px-8",
        width === "wide" && "max-w-[1440px]",
        width === "narrow" && "max-w-[1100px]",
        width === "prose" && "max-w-[760px]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Eyebrow({
  children,
  className,
  index,
}: {
  children: React.ReactNode;
  className?: string;
  index?: string;
}) {
  return (
    <p className={cn("label-mono flex items-center gap-2", className)}>
      {index ? (
        <>
          <span className="text-accent">{index}</span>
          <span aria-hidden className="h-px w-5 bg-line-strong" />
        </>
      ) : null}
      <span>{children}</span>
    </p>
  );
}

export function Section({
  children,
  className,
  id,
  bordered = true,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
  bordered?: boolean;
}) {
  return (
    <section
      id={id}
      className={cn(
        "px-5 py-14 sm:px-8 sm:py-20",
        bordered && "border-t border-line",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function SectionHead({
  index,
  eyebrow,
  title,
  description,
  action,
  align = "split",
  className,
}: {
  index?: string;
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  align?: "split" | "center" | "stack";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6",
        align === "split" && "lg:flex-row lg:items-end lg:justify-between",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      <div className={cn("max-w-3xl", align === "center" && "mx-auto")}>
        {eyebrow ? <Eyebrow index={index}>{eyebrow}</Eyebrow> : null}
        <h2 className="mt-3 text-headline font-medium text-balance">{title}</h2>
        {description ? (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-soft text-pretty">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function ArrowLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2 border-b border-line-strong pb-0.5 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent",
        className,
      )}
    >
      {children}
      <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
        →
      </span>
    </Link>
  );
}
