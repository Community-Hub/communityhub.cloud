import { createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { AppLink } from "@/components/app-link";
import { ProductHead } from "@/components/product-pager";
import { FrameSlider } from "@/components/product-section";
import { SiteFooter } from "@/components/site-footer";
import { EmbedCode } from "@/components/embed-code";
import { STUDIO_EMBED_EXAMPLES } from "@/lib/embed-examples";
import type { SlideFrame } from "@/lib/content";
import { productIcon } from "@/lib/product-icons";
import { OPEN_STUDIO, STUDIO_MAPS, STUDIO_SHOWS, isStudioWorkOnline, onlineStudioMaps, onlineStudioShows, studioWorkHref, type StudioWork } from "@/lib/studios";
import { txt } from "@/lib/page-text/studios";

export const Route = createFileRoute("/studios")({
  component: Studios,
  head: () => ({
    meta: [
      { title: txt.title1 },
      {
        name: "description",
        content:
          txt.content1,
      },
    ],
  }),
});

const show = (slug: string) => STUDIO_SHOWS.find((work) => work.slug === slug)!;
const map = (slug: string) => STUDIO_MAPS.find((work) => work.slug === slug)!;

/** The published work below plays live from Studios, inside this page. While the home loop is offline, the Cleveland map leads. */
const HERO_FRAMES: SlideFrame[] = isStudioWorkOnline(show("oberlin-home-loop"))
  ? [{ get title() { return txt.title2; }, caption: "", embed: show("oberlin-home-loop").src, presentation: true }]
  : [{ get title() { return txt.title3; }, caption: "", embed: map("cleveland").src, presentation: true }];

const WAYS = [
  {
    get kind() { return txt.wayKind1; },
    get body() { return txt.body1; },
  },
  {
    get kind() { return txt.wayKind2; },
    get body() { return txt.body2; },
  },
  {
    get kind() { return txt.wayKind3; },
    get body() { return txt.body3; },
  },
] as const;

const WAY_FRAMES: SlideFrame[] = [
  { work: map("cleveland"), frame: { get title() { return txt.title3; }, caption: "", embed: map("cleveland").src, presentation: true } },
  { work: show("oberlin-geothermal"), frame: { get title() { return txt.title4; }, caption: "", embed: show("oberlin-geothermal").src, presentation: true } },
  { work: show("cleveland-air-loop"), frame: { get title() { return txt.title5; }, caption: "", embed: show("cleveland-air-loop").src, presentation: true } },
].filter(({ work }) => isStudioWorkOnline(work)).map(({ frame }) => frame);

/** Only online work in the embed box, so no copied code points at a page that is offline. */
const onlineEmbedExamples = () => {
  const online = new Set([...onlineStudioShows(), ...onlineStudioMaps()].map((work) => work.src));
  return STUDIO_EMBED_EXAMPLES.filter((example) => online.has(example.src));
};

const STEPS = [
  { get title() { return txt.title6; }, get body() { return txt.body4; } },
  { get title() { return txt.title7; }, get body() { return txt.body5; } },
  { get title() { return txt.title8; }, get body() { return txt.body6; } },
] as const;

/** The editor itself runs only on studios.communityhb.tech, so this one link opens there, in a new tab. */
function OpenStudio({ className = "btn-primary" }: { className?: string }) {
  return (
    <a href={OPEN_STUDIO} target="_blank" rel="noopener" className={className}>
      {txt.a1}<ArrowUpRight className="size-4" aria-hidden />
      <span className="sr-only"> {" "}{txt.span1}</span>
    </a>
  );
}

function WorkCard({ work }: { work: StudioWork }) {
  return (
    <li>
      <AppLink href={studioWorkHref(work)} className="studio-card group">
        <span className="min-w-0">
          <span className="block font-semibold text-ink group-hover:text-pine">{work.title}</span>
          <span className="mt-0.5 block t-small text-ink/65">{work.meta}</span>
        </span>
        <ArrowRight className="size-4 shrink-0 text-leaf transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
      </AppLink>
    </li>
  );
}

function Studios() {
  return (
    <div className="bg-paper text-ink">
      <main id="main" className="product-main deck">
        <section id="studios" aria-labelledby="studios-title" className="product-section page page-first page-center">
          <div className="wrap page-body">
            <Breadcrumbs className="mb-6" />
            <ProductHead id="studios-title" title={txt.h11} icon={productIcon("studios")} first />
            <div className="product-detail-layout product-detail-split">
              <div className="min-w-0">
                <p className="t-lede">
                  {txt.p1}</p>
                <p className="mt-8">
                  <OpenStudio />
                </p>
              </div>
              <div className="product-detail-media min-w-0">
                <FrameSlider frames={HERO_FRAMES} heading={txt.heading1} />
              </div>
            </div>
          </div>
        </section>

        <section id="three-ways" aria-labelledby="three-ways-title" className="product-section page page-center">
          <div className="wrap page-body">
            <ProductHead id="three-ways-title" title={txt.h21} />
            <div className="product-detail-layout product-detail-split">
              <div className="min-w-0">
                <p className="t-body text-ink/80">
                  {txt.p2}</p>
                <ul className="mt-6 space-y-5">
                  {WAYS.map((way) => (
                    <li key={way.kind} className="studio-way">
                      <span className="studio-way-kind">{way.kind}</span>
                      <span className="min-w-0 t-body text-ink/80">{way.body}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="product-detail-media min-w-0">
                <FrameSlider frames={WAY_FRAMES} heading={txt.heading2} />
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" aria-labelledby="how-title" className="product-section page page-center">
          <div className="wrap page-body">
            <ProductHead id="how-title" title={txt.h22} />
            <ol className="grid gap-8 md:grid-cols-3">
              {STEPS.map((step, n) => (
                <li key={step.title} className="studio-step">
                  <span className="studio-step-number" data-numbers>
                    {n + 1}
                  </span>
                  <h3 className="mt-4 t-h3">{step.title}</h3>
                  <p className="mt-2 t-body text-ink/78">{step.body}</p>
                </li>
              ))}
            </ol>
            <p className="mt-[clamp(1.75rem,6vh,3.5rem)]">
              <OpenStudio />
            </p>
          </div>
        </section>

        <section id="published-work" aria-labelledby="work-title" className="product-section page page-center">
          <div className="wrap page-body">
            <ProductHead id="work-title" title={txt.h23} />
            <p className="mb-[clamp(1.25rem,3.5vh,2.5rem)] max-w-2xl t-body text-ink/78">{txt.p3}</p>
            <div className={onlineStudioShows().length ? "grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]" : "grid gap-y-6"}>
              {onlineStudioShows().length > 0 && (
                <div>
                  <h3 className="font-semibold text-ink">{txt.h31}</h3>
                  <ul className="mt-3 grid gap-2.5">
                    {onlineStudioShows().map((work) => (
                      <WorkCard key={work.slug} work={work} />
                    ))}
                  </ul>
                </div>
              )}
              <div>
                <h3 className="font-semibold text-ink">{txt.h32}</h3>
                <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {onlineStudioMaps().map((work) => (
                    <WorkCard key={work.slug} work={work} />
                  ))}
                </ul>
              </div>
            </div>
            <p className="mt-6 max-w-4xl text-[0.8125rem] leading-relaxed text-ink/60">
              {txt.p4}</p>
          </div>
        </section>

        {/* John, 3 Dec 2026 review at 00:55: show people that what they make can be embedded, with code to copy. */}
        <section id="embed-your-work" aria-labelledby="embed-title" className="product-section page page-center">
          <div className="wrap page-body">
            <ProductHead id="embed-title" title={txt.h24} />
            <p className="mb-6 max-w-2xl t-body text-ink/78">{txt.p5}</p>
            <EmbedCode examples={onlineEmbedExamples()} />
          </div>
        </section>

      </main>
      <SiteFooter />
    </div>
  );
}
