import { Container } from "@/components/marketing/section";
import { Badge } from "@/components/ui/badge";

export type LegalSection = {
  heading: string;
  body: string[];
};

export function LegalPage({
  title,
  updated,
  summary,
  sections,
}: {
  title: string;
  updated: string;
  summary: string;
  sections: LegalSection[];
}) {
  return (
    <Container>
      <div className="grid lg:grid-cols-12">
        <aside className="border-b border-line px-5 py-10 sm:px-8 lg:col-span-4 lg:border-b-0 lg:border-r lg:py-16">
          <p className="label-mono">Legal</p>
          <h1 className="mt-3 font-display text-3xl font-medium tracking-tight">{title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">{summary}</p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Badge tone="outline">Early access draft</Badge>
            <span className="font-mono text-2xs uppercase tracking-wider text-ink-faint">
              Updated {updated}
            </span>
          </div>
          <p className="mt-6 border-t border-line pt-4 text-xs leading-relaxed text-ink-faint">
            VERSZ is pre-launch software. This document is written to describe the current
            implementation honestly and should be reviewed by counsel before commercial
            launch.
          </p>
        </aside>

        <article className="px-5 py-10 sm:px-8 lg:col-span-8 lg:py-16">
          <div className="space-y-8">
            {sections.map((section, index) => (
              <section key={section.heading}>
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-2xs text-ink-faint">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h2 className="font-display text-lg font-medium tracking-tight">
                    {section.heading}
                  </h2>
                </div>
                <div className="mt-3 space-y-3 pl-7">
                  {section.body.map((paragraph) => (
                    <p
                      key={paragraph.slice(0, 40)}
                      className="text-sm leading-relaxed text-ink-soft text-pretty"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </article>
      </div>
    </Container>
  );
}
