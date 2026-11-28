import Link from "next/link";
import { Check } from "lucide-react";
import { Wordmark } from "@/components/ui/logo";

const POINTS = [
  "Instagram, Facebook and WhatsApp in one queue",
  "Server-enforced roles for every teammate",
  "Encrypted platform credentials, never in the browser",
];

export function AuthShell({
  children,
  footer,
}: {
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-ink bg-ink p-10 text-canvas lg:flex">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden />
        <div className="relative">
          <Link href="/" className="inline-block text-canvas">
            <span className="inline-flex items-baseline gap-1.5 font-display text-lg font-semibold uppercase leading-none tracking-[-0.04em]">
              VERSZ
              <span aria-hidden className="inline-block size-1.5 bg-accent" />
            </span>
          </Link>
        </div>

        <div className="relative max-w-md">
          <p className="font-mono text-2xs uppercase tracking-[0.14em] text-canvas/50">
            Unified business automation
          </p>
          <p className="mt-5 font-display text-4xl font-medium leading-[1.02] tracking-tight text-balance">
            One workspace.
            <br />
            Every conversation.
          </p>
          <ul className="mt-8 space-y-3 border-t border-canvas/15 pt-6">
            {POINTS.map((point) => (
              <li key={point} className="flex gap-2.5 text-sm leading-relaxed text-canvas/70">
                <Check className="mt-0.5 size-3.5 shrink-0 text-accent" strokeWidth={2} />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center justify-between border-t border-canvas/15 pt-5">
          <span className="font-mono text-2xs uppercase tracking-[0.14em] text-canvas/40">
            Est. 2026
          </span>
          <span className="font-mono text-2xs uppercase tracking-[0.14em] text-canvas/40">
            Official Meta APIs
          </span>
        </div>
      </aside>

      <main id="main" className="flex min-h-screen flex-col bg-canvas">
        <header className="flex h-16 items-center justify-between border-b border-line px-5 sm:px-8">
          <Link href="/" className="lg:invisible" aria-label="VERSZ home">
            <Wordmark />
          </Link>
          <Link
            href="/"
            className="label-mono transition-colors hover:text-ink"
          >
            ← Back to site
          </Link>
        </header>

        <div className="flex flex-1 items-center justify-center px-5 py-12 sm:px-8">
          <div className="w-full max-w-sm">{children}</div>
        </div>

        <footer className="border-t border-line px-5 py-4 sm:px-8">
          <div className="mx-auto flex w-full max-w-sm flex-wrap items-center justify-between gap-2">
            <span className="label-mono">© {new Date().getFullYear()} VERSZ</span>
            {footer ?? (
              <div className="flex gap-4">
                <Link href="/legal/privacy" className="label-mono hover:text-ink">
                  Privacy
                </Link>
                <Link href="/legal/terms" className="label-mono hover:text-ink">
                  Terms
                </Link>
              </div>
            )}
          </div>
        </footer>
      </main>
    </div>
  );
}
