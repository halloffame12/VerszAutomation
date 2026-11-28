import Link from "next/link";
import { Container } from "@/components/marketing/section";
import { Button } from "@/components/ui/button";

export function CtaBand() {
  return (
    <section className="border-t border-line bg-ink text-canvas">
      <Container className="border-canvas/15">
        <div className="grid gap-8 px-5 py-14 sm:px-8 lg:grid-cols-12 lg:items-end lg:py-20">
          <div className="lg:col-span-8">
            <p className="font-mono text-2xs uppercase tracking-[0.14em] text-canvas/50">
              Start with one workspace
            </p>
            <h2 className="mt-3 max-w-3xl font-display text-headline font-medium text-balance">
              Bring the channels under control. Then automate the parts that repeat.
            </h2>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:justify-end">
            <Button asChild size="lg" variant="accent">
              <Link href="/signup">Create a workspace</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-canvas/30 bg-transparent text-canvas hover:border-canvas hover:bg-canvas/10"
            >
              <Link href="/contact">Talk to us</Link>
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
