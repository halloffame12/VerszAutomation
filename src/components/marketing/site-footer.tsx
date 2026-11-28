import Link from "next/link";
import { Wordmark } from "@/components/ui/logo";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { href: "/features", label: "All features" },
      { href: "/features#publisher", label: "Publisher" },
      { href: "/features#inbox", label: "Unified inbox" },
      { href: "/features#automation", label: "Automations" },
      { href: "/features#ai", label: "AI Studio" },
    ],
  },
  {
    title: "Platforms",
    links: [
      { href: "/platforms#instagram", label: "Instagram" },
      { href: "/platforms#facebook", label: "Facebook" },
      { href: "/platforms#whatsapp", label: "WhatsApp" },
      { href: "/pricing", label: "Pricing" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "/login", label: "Sign in" },
      { href: "/signup", label: "Create account" },
    ],
  },
  {
    title: "Trust",
    links: [
      { href: "/legal/privacy", label: "Privacy" },
      { href: "/legal/terms", label: "Terms" },
      { href: "/legal/security", label: "Security" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-canvas">
      <div className="mx-auto w-full max-w-[1440px] border-x border-line">
        <div className="grid grid-cols-2 gap-8 px-5 py-12 sm:px-8 md:grid-cols-3 lg:grid-cols-6">
          <div className="col-span-2 flex flex-col justify-between gap-6 lg:col-span-2">
            <div>
              <Wordmark size="lg" />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-soft">
                A unified operating workspace for businesses that run on
                Instagram, Facebook and WhatsApp.
              </p>
            </div>
            <p className="label-mono">Est. 2026 · Built for operators</p>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="label-mono-strong">{column.title}</p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={`${column.title}-${link.label}`}>
                    <Link
                      href={link.href}
                      className="text-sm text-ink-soft transition-colors hover:text-ink"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-t border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="label-mono">© {new Date().getFullYear()} VERSZ. All rights reserved.</p>
          <p className="label-mono">
            Not affiliated with Meta Platforms, Inc. Instagram, Facebook and WhatsApp are
            trademarks of Meta.
          </p>
        </div>
      </div>
    </footer>
  );
}
