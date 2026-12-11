import { ArrowUpRight } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { AppLink } from "@/components/app-link";
import { FrameSlider } from "@/components/product-section";
import { SiteFooter } from "@/components/site-footer";
import { type SlideFrame } from "@/lib/content";
import { PhoneWalkthrough } from "@/components/phone-walkthrough";
import { PlayPauseButton, useAutoplay } from "@/components/play-pause";
import { cn } from "@/lib/utils";
import { imageSize } from "@/lib/image-dimensions";
import { txt } from "@/lib/page-text/productPager";
import { EmbedCode } from "@/components/embed-code";
import { EMBED_EXAMPLES } from "@/lib/embed-examples";

export type ProductSlide = {
  label: string;
  title: string;
  frameTitle?: string;
  text?: string;
  icon?: string;
  src?: string;
  fit?: "cover" | "contain";
  alt?: string;
  caption?: string;
  captionAbove?: boolean;
  legend?: string;
  embed?: string;
  partnerHeader?: string;
  displayFrame?: "screen" | "phone";
  nativeSize?: boolean;
  presentation?: boolean;
  voices?: boolean;
  images?: SlideFrame["images"];
  frames?: SlideFrame[];
  phoneWalkthrough?: boolean;
  wide?: boolean;
  live?: { href: string; label: string };
  features?: { title: string; body: string }[];
  steps?: { title: string; body: string }[];
  links?: { href: string; label: string; note: string }[];
  /** Show the copyable embed code box (Web Embeddables) under the text. */
  embedCode?: boolean;
};

function Walkthrough() {
  const [playing, setPlaying] = useAutoplay();
  return <div className="relative" data-box-frame>
    <PhoneWalkthrough running={playing} />
    <div className="absolute bottom-2 right-2"><PlayPauseButton playing={playing} onToggle={() => setPlaying(p => !p)} labels={{pause: txt.pause1, play: txt.play1}} /></div>
  </div>;
}

/**
 * A product section's title row: the product's icon right beside its title, across the full width, above the text
 * and the example (John, 3 Dec 2026: "this title can be bigger and above both ... the icon immediately to the left
 * of the title"). Every product page uses it, the hand-built ones too, so they keep one layout.
 */
export function ProductHead({ title, icon, first = false, id }: { title: string; icon?: string; first?: boolean; id?: string }) {
  const Heading = first ? "h1" : "h2";
  return (
    <div className="product-head">
      {icon && <img src={icon} alt="" width={56} height={56} className="product-head-icon" />}
      <Heading id={id} className={first ? "t-h1" : "t-h2"}>{title}</Heading>
    </div>
  );
}

/** A Google Slides embed address, turned into the address that opens the same deck as a full-window presentation. */
function presentationHref(embed: string) {
  return embed.replace(/\/embed\?[^#]*/, "/preview").replace(/#.*$/, "");
}

/** A live example on another site: opens in a new tab so the visitor keeps this page. */
function LiveLink({ href, label, primary = false }: { href: string; label: string; primary?: boolean }) {
  const external = !href.startsWith("/");
  if (!external) {
    return (
      <AppLink href={href} className={primary ? "btn-secondary" : "link"}>
        {label}
      </AppLink>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener" className={primary ? "btn-secondary" : "link"}>
      {label}
      <ArrowUpRight className="size-4" aria-hidden />
      <span className="sr-only"> {" "}{txt.span1}</span>
    </a>
  );
}

/** Each stop explains one capability, with its own evidence, in a continuous vertical page. */
export function ProductPager({ slides, page }: { slides: ProductSlide[]; page: string }) {
  const contentSlides = slides.filter((s) => s.label !== "Keep exploring" && !s.links);
  const ids = contentSlides.map((slide) =>
    slide.label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
  );

  return (
    <div className="bg-paper text-ink">
      <main id="main" className="product-main deck">
        {contentSlides.map((slide, index) => {
          const hasMedia = Boolean(
            slide.frames?.length ||
              slide.src ||
              slide.embed ||
              slide.voices ||
              slide.images ||
              slide.phoneWalkthrough,
          );
          const frame: SlideFrame = {
            ...slide,
            title: slide.frameTitle ?? slide.title,
            caption: "",
            fit: slide.fit ?? "contain",
          };
          const sliderFrames = slide.frames && slide.frames.length > 0 ? slide.frames : [frame];
          // One rule for every example (John, 3 Dec: "some have Open full presentation and others don't"): a live
          // presentation opens full window, any other live embed opens as it is; a still picture has nothing to open.
          const liveAction =
            slide.live ??
            (slide.embed
              ? slide.presentation
                ? { href: presentationHref(slide.embed), label: txt.label2 }
                : { href: slide.embed, label: txt.label1 }
              : undefined);
          const first = index === 0;
          return (
            <section
              key={ids[index]}
              id={ids[index]}
              className={cn("product-section page page-center", first && "page-first")}
            >
              <div className="wrap page-body">
              {first && <Breadcrumbs className="mb-6" />}
              <ProductHead title={slide.title} icon={first ? slide.icon : undefined} first={first} />
              <div className={cn("product-detail-layout", hasMedia && "product-detail-split")}>
                <div className="min-w-0">
                  {slide.text && <p className={first ? "t-lede" : "t-body text-ink/80"}>{slide.text}</p>}
                  {slide.steps && (
                    <ol className="mt-6 space-y-5">
                      {slide.steps.map((step, n) => (
                        <li key={step.title} className="flex gap-4 t-body">
                          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-lime-pale text-sm font-semibold text-pine" data-numbers>
                            {n + 1}
                          </span>
                          <div>
                            <p className="font-semibold text-ink">{step.title}</p>
                            <p className="mt-1 text-ink/80">{step.body}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}
                  {liveAction && (
                    <p className={first ? "mt-5" : "mt-6"}>
                      <LiveLink href={liveAction.href} label={liveAction.label} />
                    </p>
                  )}
                </div>
                {hasMedia && (
                  <div
                    className={cn(
                      "product-detail-media min-w-0",
                      slide.phoneWalkthrough && "product-detail-walkthrough",
                      slide.images && "product-detail-controllers",
                      slide.nativeSize && "product-detail-native",
                      page === "/phone-app" && "phone-product-media",
                    )}
                  >
                    {slide.captionAbove && slide.caption && (
                      <p className="mb-3 t-body font-semibold">{slide.caption}</p>
                    )}
                    {slide.phoneWalkthrough ? (
                      <Walkthrough />
                    ) : page === "/phone-app" && slide.src ? (
                      <img
                        className="phone-product-image"
                        src={slide.src}
                        alt={slide.alt ?? slide.title}
                        width={imageSize(slide.src)?.width}
                        height={imageSize(slide.src)?.height}
                      />
                    ) : page === "/phone-app" && slide.images ? (
                      <div className="phone-controller-examples">
                        {slide.images.map((image) => (
                          <figure key={image.src}>
                            <img src={image.src} alt={image.alt ?? image.label ?? "Controller"} />
                            <p className="mt-3 t-small">{image.label}</p>
                          </figure>
                        ))}
                      </div>
                    ) : (
                      <FrameSlider frames={sliderFrames} heading={slide.title} />
                    )}
                    {/* Under a set of examples each one has its own caption: a second, fixed caption would contradict it
                        (Citywide Dashboard, 3 Dec 2026 review: "Cleveland's citywide dashboard." over "The Oberlin ..."). */}
                    {!slide.captionAbove && slide.caption && !slide.frames?.length && !sliderFrames[0]?.legend && (
                      <p className="mt-3 t-small text-ink/70">{slide.caption}</p>
                    )}
                  </div>
                )}
              </div>
              {slide.embedCode && (
                <div className="mt-6 min-w-0">
                  <EmbedCode examples={EMBED_EXAMPLES} />
                </div>
              )}
              {slide.features && (
                <ul className="product-detail-features">
                  {slide.features.map((feature) => (
                    <li key={feature.title}>
                      <h3 className="text-lg font-semibold text-pine">{feature.title}</h3>
                      <p className="mt-2 t-body text-ink/78">{feature.body}</p>
                    </li>
                  ))}
                </ul>
              )}
              </div>
            </section>
          );
        })}
      </main>
      <SiteFooter />
    </div>
  );
}
