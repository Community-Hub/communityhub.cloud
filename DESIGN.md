---
name: Community Hub
description: A community-centered communication platform, presented like a presentation: one full screen per page, turned one at a time.
colors:
  ink: "#152019"
  pine: "#123a29"
  leaf: "#467d58"
  lime: "#c9db87"
  lime-deep: "#b9cd70"
  lime-pale: "#f2f6e1"
  paper: "#ffffff"
  field: "#f4f6f1"
  line: "#e2e6dd"
  water: "#e2ece8"
  sky: "#2f6f7d"
  sand: "#d6c8ae"
typography:
  display:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.375rem, 5.2vw, 4.75rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.032em"
  headline:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 4.6vw, 3.75rem)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.875rem, 3.6vw, 3rem)"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.026em"
  subtitle:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.25rem, 1.9vw, 1.5rem)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.016em"
  lede:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1.45vw, 1.3125rem)"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  small:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.4
  wordmark:
    fontFamily: "Comfortaa, Figtree, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.01em"
rounded:
  field: "0.75rem"
  card: "1rem"
  frame: "1.25rem"
  panel: "clamp(1.25rem, 2.2vw, 1.75rem)"
  pill: "999px"
spacing:
  header: "4rem"
  gutter: "clamp(1.25rem, 4vw, 2.5rem)"
  container: "max(80rem, min(84vw, 112rem))"
  section: "clamp(4.5rem, 9vw, 8rem)"
  page-pad: "clamp(2rem, 5vh, 3.5rem)"
components:
  button-primary:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.pine}"
    rounded: "{rounded.pill}"
    padding: "0 1.5rem"
    height: "3rem"
  button-primary-hover:
    backgroundColor: "{colors.lime-deep}"
    textColor: "{colors.pine}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.pine}"
    rounded: "{rounded.pill}"
    padding: "0 1.375rem"
    height: "3rem"
  button-secondary-hover:
    backgroundColor: "{colors.field}"
    textColor: "{colors.pine}"
  button-on-dark:
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "0 1.375rem"
    height: "3rem"
  link:
    textColor: "{colors.leaf}"
  field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "0 1rem"
    height: "3rem"
  round-control:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.pine}"
    rounded: "{rounded.pill}"
    size: "2.75rem"
---

# Design System: Community Hub

## Overview

**Creative North Star: "The Civic Brochure"**

Community Hub sells a community-centered communication platform to cities, neighborhoods, schools, campuses and museums. The site reads like a well-made town brochure: one idea per page, turned one page at a time, with the real film, real places and real people doing the persuading. The look is the category standard played straight at Apple's level of finish: a white page, Community Hub's own greens, one lime action, generous space, and photography and live dashboards as the only decoration.

Density is low and deliberate. Every page answers one question a buyer has (what is it, who is it for, what does it do, does it work, what does it cost, how do I start) and ends in Contact us. Words are plain and come from the content the team already wrote; the site never invents claims, prices or awards.

**Key Characteristics:**
- A white page; pine type; leaf links; lime only for the one primary action.
- Figtree for every word; Comfortaa only in the wordmark beside the hands-holding-a-town mark.
- On the home page, each section is a full screen that snaps into place, like turning a page.
- Real media leads: the hero film, installation photos, live dashboards and calendars, the Community Voices players.
- Flat surfaces separated by hairlines and tinted page bands, not shadows.

## Colors

Community Hub's greens on white, with lime kept rare so the next step is always obvious.

### Primary
- **Town Lime** (#c9db87): the Contact us pill, the "act locally / thinking globally" words in the film, the lime line in the contact panel. Hover deepens to **Lime Deep** (#b9cd70).
- **Pine** (#123a29): headings, the contact panel, active tab underlines, filled controls on hover.

### Secondary
- **Leaf** (#467d58): every link and the focus ring. 4.85:1 on white.

### Neutral
- **Ink** (#152019): body text; muted text is ink at 70–80%, never gray.
- **Paper** (#ffffff): the page.
- **Field** (#f4f6f1): the footer and the "What it changed" page band; product panels behind photos.
- **Lime Pale** (#f2f6e1): the "What people say" page band.
- **Line** (#e2e6dd): hairlines between sections, tab rows, bundle columns.
- **Water, Sky, Sand** (#e2ece8, #2f6f7d, #d6c8ae): legacy accents kept for older product illustrations; not for new UI.

### Named Rules
**The One Lime Rule.** Lime marks the single primary action on a screen (Contact us) and the two highlighted words of the film. Nothing else is lime.

**The Page Is the Frame Rule.** A reserved media box paints nothing of its own. A photo that does not fill its box sits in it at its own shape with rounded corners, on the page's own background, so no second background shows around it.

## Typography

**Display and body:** Figtree (Google Fonts, 400–800), with ui-sans-serif fallback.
**Wordmark only:** Comfortaa 700. The one other place it appears is inside the Community Voices preview cards, which redraw the player's slides in the player's own font.

**Character:** One friendly geometric sans for everything keeps the site calm and readable at every size; weight and size carry the hierarchy, never color tricks.

### Hierarchy
- **Display** (600, clamp(2.375rem, 5.2vw, 4.75rem), 1.02, −0.032em): the film's headline only.
- **Headline** (600, clamp(2.25rem, 4.6vw, 3.75rem), 1.05): page titles (`t-h1`).
- **Title** (600, clamp(1.875rem, 3.6vw, 3rem), 1.08): section and brochure-page titles (`t-h2`).
- **Subtitle** (600, clamp(1.25rem, 1.9vw, 1.5rem), 1.2): product names, card titles (`t-h3`).
- **Lede** (400, clamp(1.125rem, 1.45vw, 1.3125rem), 1.5, ink 78%): the sentence under a title (`t-lede`).
- **Body** (400, 1.0625rem, 1.6): running text, max about 70ch (`t-body`).
- **Small / Label** (0.9375rem / 0.875rem 600): captions, footer links, column labels (`t-small`, `eyebrow`).

### Named Rules
**The No Kicker Rule.** Nothing sits above a heading: no eyebrow, no category label, no section number. A place's kind goes beside or after its name.

## Layout

- **Container:** `wrap`, max `--content-w` with a fluid gutter of clamp(1.25rem, 4vw, 2.5rem). `--content-w` is 80rem up to a 1520px window, then 84% of the window up to 112rem (a 2560px window), so a big screen is used rather than left white (John's 4K screen, 2026-12-03). The header, every section and the footer share it, so edges line up down the page.
- **Header:** fixed, 4rem, white with a hairline; content starts below it.
- **Pages, one screen each (every page but the legal ones):** each section is a page exactly one screen tall (`100svh` minus the header), composed like a presentation slide: a heading row, then one part (`.page-fill`) that takes all the height left, so nothing leaves an empty bottom half. Pages snap firmly into place (`y mandatory`, one page per scroll or swipe). Long reading pages (Research, Toolkit, Resources) and, on phones, the inner pages snap only near a section start (`deck-soft`, `y proximity`), so a long section scrolls freely. A section that cannot fit still scrolls inside before the next turn. The film is the front cover; the closing page is the back cover, a full-bleed photo of a town (downtown Oberlin from the air, or the Chalk Walk on pages that already show the aerial); the footer follows.
- **No page dots.** The owner removed the side rail (2026-11-16): the scroll or swipe is the turn.
- **Rows of several items** (results, bundles): columns on wide screens; on phones a sideways swipe strip with the next card peeking.
- **Home order (John and Maddie's review, 2026-11-19):** the film (no buttons on it), the community-centered platform, Engage, Educate, Motivate and Empower, What people say, then Bring Dashboard to Your Community. "What it changed" lives on Research and Pricing on its own page; neither is on the home.
- **Communities (`/communities`, was "Who it's for" on the home):** tall full-bleed photo cards (place name, line and link over a dark scrim) in a row that runs to the screen's edges and scrolls sideways; round arrows either side move one card on wide screens, a swipe moves them on touch. It sits under Bring Dashboard to Your Community in the menu.
- **No picture twice on a page.** A photo used in one place on a page is not used again on that page (the closing photo changes on pages that already show it).
- **Document pages** (About, Pricing, Research, Story, Toolkit, Resources, Products): normal scrolling, sections separated by a hairline and clamp(3rem, 6vw, 4.5rem) of space, ending with the contact panel and footer.
- **Product pages (John and Maddie's review, 2026-12-03):** every section, on all twelve product pages, has one layout (`ProductHead` in `src/components/product-pager.tsx`): the title, with the product's icon right beside it on the first screen, runs across the full width; under it a narrow text column (about 30%) sits beside a wide column for the live example (about 70%), so the example renders at a readable size. A live presentation always has "Open full presentation" and any other live embed "Open live example"; a still picture has no link. No Contact us or Book a demo on the first screen (Contact us is in the menu), and no "More products" or contact panel at the end: the last example is followed by the footer. Outside the home's three sections, products are one plain list, never sorted under Engage, Educate, Motivate and Empower (a product can serve more than one).
- **Breakpoints:** 640px (two columns), 768px (phone to tablet; strips become columns), 1024px (side-by-side compositions), 1100px (`nav`, `--breakpoint-nav: 68.75rem`: the full menu in the header; below it the menu is the sheet). Below 1280px the header menu tightens (smaller items, "Bring Dashboard to Your Community" on two lines) so a 1280px laptop with a scrollbar still shows it in full.

## Elevation & Depth

Flat by default. Depth comes from page bands (white, field, lime pale, pine) and hairlines. Shadows appear only where something floats over other content.

### Shadow Vocabulary
- **Floating control** (`0 1px 2px rgb(10 30 20 / .1), 0 6px 16px -4px rgb(10 30 20 / .22)`): white arrow and pause circles over photos and live examples.
- **Menu drop** (`0 28px 48px -28px rgb(18 58 41 / .22)`): the drop-down menus under the header.

## Shapes

- Photo and example frames: 1.25rem. Big photo panels and the film: clamp(1.25rem, 2.2vw, 1.75rem). Cards: 1rem. Fields: 0.75rem. Buttons and round controls: full pill.
- Lines are 1px hairlines in Line (#e2e6dd); the header's current-section bar is 3px pine.
- No colored side borders, no offset block shadows, no gradient text.

## Components

### Buttons
- **Primary:** lime pill, pine text, 3rem tall, 1.5rem side padding, weight 600; hover Lime Deep; press scales to .98. Label is always the action ("Contact us", "Send message").
- **Secondary:** white pill with a pine 22% hairline; hover fills Field.
- **On dark:** translucent dark pill with a white hairline, for the film and the contact panel.
- **Links:** leaf, 600, underline at 45% that goes solid on hover, often with a trailing arrow.

### Header and navigation
- The menu agreed in the 2026-11-19 review, in this order: Home, Products, Implementations, Bring Dashboard to Your Community (Communities, Implementation guide, Pricing), Resources (Teacher toolkit), About Us (Our mission, Our team, Story of the Dashboard, Research), Contact us. Pricing is not a top-level item. One list (`pc.siteHeader.NAV`, read through `src/lib/site-map.ts`) drives the header and the breadcrumbs, so they cannot disagree.
- **You are here:** the section the page belongs to is pine, bold, and carries a 3px pine bar on the header's bottom edge. Never bold alone.
- Items with a submenu carry a caret and open on click (also on hover with a mouse), close on Escape, on a click elsewhere and when the page changes. Two levels at most. Every submenu is a plain list of names; Products adds each product's icon and no description (John and Madeleine, 2026-12-17).
- Products opens a full-width panel: every product with its icon, name and one-line description, in one list with no group headings.
- Below 1100px: a full-screen sheet with large rows, Home first, sections expanding in place, Contact us pinned at the bottom with the email address.

### Breadcrumbs
- On every page but the home, above the page title: Home, the section, the page. It follows the site's structure, not the visitor's clicks; the page itself comes last, in ink, and is not a link. On phones it is one link back up to the page above.

### Footer
- The logo, the copyright line ("© 2026 Community Hub. Community Hub Inc, Oberlin, Ohio."), **Contact us** (pine, semibold; the owner's choice of 2026-12-06, so every page ends with a way to get in touch) and the Privacy Policy and Terms of Service links, in one row on a wide screen. It no longer repeats the menu (John and Madeleine, 2026-12-03: "very redundant to the menu"); every page is one click away in the header.

### The editor (editor.communityhb.tech)
- It is the site itself: the same pages, header and footer, so an editor sees what they are changing and how it will look. The only additions are a pine bar pinned to the bottom of the screen (an **Edit text / Browse** switch, a one-line hint, a link to **Pictures, lists and history**, sign out) and, in Edit text, a dashed leaf outline with a lime tint on whatever the pointer is over. Clicking it opens a white card above the bar with the wording, **Save**, **Cancel** and **Use the original wording**.
- Sign-in is one white card: an email field, then a 6-digit code. No passwords.

### Our team (About)
- Six portraits (7:8, 1.25rem corners, hairline) in one row on wide screens and two rows of three below 1024px; the name in ink 600 with the role under it in small type. Names, roles and photos are those of the original site's team page, plus Tanaka Ndove, Project Manager (Kusi, 2026-12-23). "Our team" in the menu opens About at this section.

### Category tabs (signature)
- A row of pill buttons (ARIA tabs, arrow keys): the chosen product is a pine pill with white text, the others white with a hairline, so they read as things to press (the reviewers took the old underline bar for a list of headings). The chosen product shows its icon, name, one plain sentence, "Learn more", and its live example.
- **Scrolling walks the products (Madeleine, 2026-12-03).** While Engage, Educate or Motivate and Empower fills the screen, one wheel stroke, Page Down, Space or Arrow Down shows the next product, and up the previous one; past the last (or first) product the page moves to the next section, so nobody is held. On the home page every stroke is one stop, sections included (Kusi, 2026-12-22): a trackpad flick left to the browser carried the page past products and whole sections. `useDeckStrokes` (`src/lib/use-scroll-through.ts`) reads the strokes with `WheelGesture`, and each section registers its products with `useScrollThrough`. Phones are left alone: tabs are tapped, a swipe scrolls the page.
- **A live example is clicked before it takes the wheel (home only, mouse only).** A clear layer covers it so the wheel over it still walks the products; a click lifts the layer and the example works as usual; leaving the box puts the layer back.
- The section heading (Engage, Educate, Motivate and Empower) is larger than other section headings (up to 4rem). The example starts at its column's edge, beside the product's line, and keeps at least about 20rem of height on a short window, where the section runs past the screen instead.

### Example frames (signature)
- A fixed-shape reserved box (16:10) for photos, live dashboards, calendars, slide stories and Community Voices players. Arrows sit on both sides of the example; Pause sits below it at the right, sharing its row with the caption. Examples advance on their own only while visible and never while the visitor is hovering, focused or reading.

### What people say (signature)
- Photo and quote side by side; the arrows sit on both sides of the whole quote; dots and Pause below. Quotes change with a short blur-and-rise.

### The identity row (signature)
- The product family's icons overlap with the Community Hub mark on top in the middle, and assemble outward from it (mark, then each pair) every time the row comes into view.

### Contact panel
- A pine panel: "Bring Dashboard to Your Community", the lime line "Community engagement is community building.", then two buttons side by side, Contact us and Read the implementation guide, and the photo. No Book a demo and no email line (John and Madeleine, 2026-12-03). Ends every page except the product pages. The place pages' closing panel has Contact us beside a link of its own.

### Inputs
- White, 3rem tall, 0.75rem radius, ink 50% border (visible at 3:1), leaf focus ring; errors in #b42318 under the field, wired with aria-describedby.

### Contact
- One white card with the message form (name, email, organization, topic, message) that delivers to `site.formInbox`. The "Book a demo" booking form (day, time window, time zone, how to meet) was removed after John and Madeleine's review of 2026-12-03 ("it could just be Send us a message"; John does not want visitors to book his time). `/contact?mode=demo`, the old Book a demo address, opens the message form started with "I would like a demo of Community Hub." The server still accepts a demo request (`src/lib/contact/demo.ts`) so an old open page can send one. Booking from John's real calendar would need access to it.

### Implementations
- The index groups the five places under their audiences, each a photo card with its kind beside its name, "Read the story" and the live link. A place page has its breadcrumb (Home, Implementations, the place), the name and kind, a Story / Live tab pair (`?view=live`), the story with its quote and photos, previous and next places, then the contact panel. The implementation guide is a reading page: a sticky contents list, a ~73-character measure and full-width figures.

## Do's and Don'ts

### Do:
- **Do** end every page except the product pages with Contact us (product pages go from the last example to the footer; Contact us stays in the menu), and keep the lime pill the only lime on screen.
- **Do** show the real thing: the film, installation photos and live embeds before any description.
- **Do** keep each home page to one idea that fits a screen; move extra items into a swipe strip on phones.
- **Do** pause anything that moves on its own when the visitor hovers, focuses or asks for reduced motion.
- **Do** take every word from the content modules (`copy`, `pc`, `implementations`, `contactContent`) or the page's own `src/lib/page-text/` file, so the editor can change it.

### Don't:
- **Don't** paint a background behind a photo that doesn't fill its box.
- **Don't** put a label, number or category above a heading.
- **Don't** invent prices, client counts or awards; pricing is on request.
- **Don't** use gradient text, glassy cards, colored side borders or block shadows.
- **Don't** use a second display face; Comfortaa is the wordmark (and the Community Voices preview's own font) and nothing else.
