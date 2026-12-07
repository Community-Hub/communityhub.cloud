import { AppLink } from "@/components/app-link";
import { Wordmark } from "@/components/site-header";
import { copy } from "@/lib/copy";
import { site } from "@/lib/site";
import { txt } from "@/lib/page-text/siteFooter";

/**
 * The one footer, at the end of every page: the logo, the copyright line and the two legal pages. It no longer repeats
 * the menu (John and Madeleine, 3 Dec 2026: "it's very redundant to the menu ... so maybe just © 2026 Community Hub,
 * just those bottom two ... the logo again at the bottom, but just not much else"). One "Contact us" stays, so every page
 * ends with a way to get in touch (owner, 6 Dec 2026); it shares the header's wording. Every product is in the header.
 */
export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-field text-ink">
      <div className="wrap flex flex-col gap-4 py-8 text-sm text-ink/70 md:flex-row md:items-center md:justify-between md:gap-8">
        <AppLink href="/" className="inline-flex self-start rounded-lg md:self-auto">
          <Wordmark />
        </AppLink>
        <p className="md:mr-auto">
          {copy.siteFooter.SiteFooter.p2} {" "}{txt.p1}</p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-1">
          <AppLink href={site.contactHref} className="inline-flex min-h-8 items-center font-semibold text-pine hover:underline hover:underline-offset-4">
            {copy.siteHeader.SiteHeader.a1}</AppLink>
          <AppLink href="/privacy-policy" className="inline-flex min-h-8 items-center hover:text-pine">
            {txt.AppLink1}</AppLink>
          <AppLink href="/terms-of-service" className="inline-flex min-h-8 items-center hover:text-pine">
            {txt.AppLink2}</AppLink>
        </nav>
      </div>
    </footer>
  );
}
