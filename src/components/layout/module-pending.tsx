import Link from "next/link";
import { ArrowRight, CircleDashed, Construction } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Panel, PanelHeader, PanelBody } from "@/components/ui/panel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

/**
 * Honest placeholder for modules that are designed but not implemented in this
 * build. It states what exists, what does not, and where to go instead — no
 * simulated data or disabled controls pretending to be features.
 */
export function ModulePending({
  index,
  name,
  summary,
  planned,
  existing,
  dependsOn = [],
}: {
  index: string;
  name: string;
  summary: string;
  planned: string[];
  existing?: Array<{ label: string; href: string; description: string }>;
  dependsOn?: string[];
}) {
  return (
    <div>
      <PageHeader
        eyebrow={`Module ${index}`}
        title={name}
        description={summary}
        actions={<Badge tone="warning">Not enabled in this build</Badge>}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <PanelHeader title="Status" meta="Stage 1" />
          <PanelBody className="space-y-4">
            <div className="flex items-start gap-3 border border-line bg-canvas px-3 py-3">
              <Construction className="mt-0.5 size-4 shrink-0 text-warning" strokeWidth={1.5} />
              <div>
                <p className="text-sm font-medium text-ink">
                  The interface and data model exist. The workflow does not.
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                  This module is part of the roadmap and has database tables and design
                  decisions in place. It is not wired to a working backend yet, so this page
                  does not show sample content or accept actions that would fail.
                </p>
              </div>
            </div>

            <div>
              <p className="label-mono-strong">Planned behaviour</p>
              <ul className="mt-2 divide-y divide-line border-y border-line">
                {planned.map((item, itemIndex) => (
                  <li key={item} className="flex items-start gap-3 py-2.5">
                    <span className="mt-0.5 font-mono text-[10px] text-ink-faint">
                      {String(itemIndex + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm leading-relaxed text-ink-soft">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {dependsOn.length > 0 ? (
              <div>
                <p className="label-mono-strong">Depends on</p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {dependsOn.map((item) => (
                    <li
                      key={item}
                      className="border border-line bg-canvas-deep px-1.5 py-0.5 font-mono text-[10px] text-ink-soft"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </PanelBody>
        </Panel>

        <div className="space-y-4">
          <Panel>
            <PanelHeader title="Available now" />
            <PanelBody className="space-y-3">
              {existing && existing.length > 0 ? (
                existing.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group block border border-line bg-canvas px-3 py-2.5 transition-colors hover:border-line-strong hover:bg-surface"
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-ink">{item.label}</span>
                      <ArrowRight
                        className="size-3 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-ink"
                        strokeWidth={1.5}
                      />
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-ink-soft">
                      {item.description}
                    </span>
                  </Link>
                ))
              ) : (
                <p className="text-xs leading-relaxed text-ink-soft">
                  Nothing in this module is available yet.
                </p>
              )}
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader title="What to do instead" />
            <PanelBody className="space-y-3">
              <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-soft">
                <CircleDashed className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.5} />
                Set up the workspace foundation now: connect accounts, invite the team and
                confirm the operating timezone.
              </p>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link href="/app/connections">Open Connections</Link>
              </Button>
              <Button asChild variant="ghost" size="sm" className="w-full">
                <Link href="/app/help">Read the roadmap</Link>
              </Button>
            </PanelBody>
          </Panel>
        </div>
      </div>
    </div>
  );
}
