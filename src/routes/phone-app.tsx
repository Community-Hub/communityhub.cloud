import { createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { useEffect, useRef, useState } from "react";
import { PhoneControl } from "@/components/phone-control";
import { SiteFooter } from "@/components/site-footer";
import { ProductHead } from "@/components/product-pager";
import { engageBeats } from "@/lib/content";
import { txt } from "@/lib/page-text/phoneApp";

export const Route = createFileRoute("/phone-app")({
  component: PhoneApp,
  head: () => ({ meta: [{ title: txt.title1 }] }),
});

function LivePhoneApp({ visit }: { visit: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="phone-live-app">
      {width > 0 && (
        <iframe
          key={visit}
          title="Oberlin Hub live phone app"
          src="https://environmentaldashboard.org/nav/"
          style={{ width: 750, height: 1334, transform: `scale(${width / 750})` }}
        />
      )}
    </div>
  );
}

function PhoneApp() {
  const [visit, setVisit] = useState(0);
  const icon = engageBeats.find((b) => b.id === "phone")?.icon ?? "";

  return (
    <div className="bg-paper text-ink">
      <main id="main" className="product-main deck">
        <section id="phone-app" className="product-section page page-first page-center">
          <div className="wrap page-body">
          <Breadcrumbs className="mb-6" />
          <ProductHead title={txt.h11} icon={icon || undefined} first />
          <div className="phone-page-split">
            <div>
              <p className="t-lede">{engageBeats.find((b) => b.id === "phone")?.body}</p>
            </div>
            <figure>
              <figcaption className="mb-3 text-[0.9375rem] font-semibold text-ink/70">
                {txt.figcaption1}</figcaption>
              <img
                className="phone-intro-photo"
                src="/assets/phone-workflow/science-center-touchpad.jpg"
                alt="Visitors beside the Carbon Neutral Stories exhibit and touchpad at Oberlin College"
              />
            </figure>
          </div>
          <ul className="product-detail-features">
            <li>
              <h2 className="text-lg font-semibold text-pine">{txt.h21}</h2>
              <p className="mt-2 t-body text-ink/78">{txt.p1}</p>
            </li>
            <li>
              <h2 className="text-lg font-semibold text-pine">{txt.h22}</h2>
              <p className="mt-2 t-body text-ink/78">{txt.p2}</p>
            </li>
            <li>
              <h2 className="text-lg font-semibold text-pine">{txt.h23}</h2>
              <p className="mt-2 t-body text-ink/78">
                {txt.p3}</p>
            </li>
          </ul>
          </div>
        </section>

        <section id="control-a-sign" className="product-section page page-center">
          <div className="wrap page-body">
          <PhoneControl venueIndex={1} />
          </div>
        </section>

        <section
          id="community-on-your-phone"
          className="product-section page page-center"
        >
          <div className="wrap page-body">
          <ProductHead title={txt.h24} />
          <div className="phone-page-split phone-browse-layout">
            <div className="phone-browse-copy">
              <p className="t-body">
                {txt.p4}</p>
              <p className="mt-4 t-body">
                {txt.p5}</p>
              <p className="mt-6 text-[0.9375rem] font-semibold text-ink/70">{txt.p6}</p>
              <div className="phone-mascot-cue">
                <img src="/assets/squirrel-cue-still.png" alt="" />
                <p className="t-h3">
                  {txt.p7}<br />
                  {txt.p8}{" "}<span aria-hidden="true">→</span>
                </p>
              </div>
              <button
                type="button"
                className="link mt-4"
                onClick={() => setVisit((v) => v + 1)}
              >
                {txt.button1}</button>
            </div>
            <div className="phone-hub-example">
              <LivePhoneApp visit={visit} />
            </div>
          </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
