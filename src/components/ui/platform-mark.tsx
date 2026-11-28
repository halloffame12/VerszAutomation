import { cn } from "@/lib/utils";

export type Platform = "instagram" | "facebook" | "whatsapp";

const PLATFORM_META: Record<
  Platform,
  { label: string; short: string; className: string; text: string }
> = {
  instagram: {
    label: "Instagram",
    short: "IG",
    className: "bg-instagram",
    text: "text-instagram",
  },
  facebook: {
    label: "Facebook",
    short: "FB",
    className: "bg-facebook",
    text: "text-facebook",
  },
  whatsapp: {
    label: "WhatsApp",
    short: "WA",
    className: "bg-whatsapp",
    text: "text-whatsapp",
  },
};

export function platformLabel(platform: string): string {
  return PLATFORM_META[platform as Platform]?.label ?? platform;
}

/**
 * Platform identity is conveyed by a letter and a single colour rule, never by
 * a brand gradient or decorative logo soup.
 */
export function PlatformMark({
  platform,
  className,
  withLabel = false,
}: {
  platform: Platform;
  className?: string;
  withLabel?: boolean;
}) {
  const meta = PLATFORM_META[platform];
  if (!meta) return null;

  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span className="relative inline-flex size-5 items-center justify-center border border-line-strong bg-surface font-mono text-[9px] font-medium tracking-wider text-ink">
        {meta.short}
        <span className={cn("absolute inset-x-0 top-0 h-0.5", meta.className)} />
      </span>
      {withLabel ? (
        <span className="font-mono text-2xs uppercase tracking-[0.12em] text-ink-soft">
          {meta.label}
        </span>
      ) : null}
    </span>
  );
}
