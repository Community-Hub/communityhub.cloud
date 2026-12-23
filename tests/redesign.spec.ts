import { expect, test, type Page } from "@playwright/test";

// The 2026 redesign: the presentation-style home, the shared header, the product tabs, the quotes,
// demo booking links, the LoRaWAN and Studios pages, and no sideways overflow on a phone.

/** Waits until React has taken over the server-rendered page. */
async function ready(page: Page) {
  await page.locator("html[data-hydrated='true']").waitFor({ state: "attached" });
}

// The order John and Maddie agreed on 19 Nov 2026: the problem, what Community Hub is, what it does, what people say,
// then Bring Dashboard to Your Community. Who it's for, What it changed and Pricing sit under the menu instead.
const HOME_PAGES = ["top", "platform", "engage", "educate", "motivate", "voices", "contact"];

async function noSidewaysOverflow(page: Page) {
  const widths = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, view: document.documentElement.clientWidth }));
  expect(widths.doc, `page is ${widths.doc}px wide in a ${widths.view}px viewport`).toBeLessThanOrEqual(widths.view + 1);
}

test.describe("home", () => {
  test("opens on the film, with no Contact us or Book a demo on it", async ({ page }) => {
    await page.goto("/");
    await ready(page);
    const hero = page.locator("#top");
    await expect(hero.getByRole("heading", { level: 1 })).toContainText("act locally");
    // The headline stands alone (John and Madeleine, 17 Dec 2026).
    await expect(hero.getByText("community-centered communication platform")).toHaveCount(0);
    await expect(hero.getByRole("link")).toHaveCount(0);
    await expect(hero.getByRole("button", { name: /film/i })).toBeVisible();
    // Contact us is one step away: in the menu, and on the closing page beside the implementation guide (John and
    // Madeleine, 3 Dec 2026: no Book a demo, no "or write to" line).
    const closing = page.locator("#contact");
    await expect(closing.getByRole("link", { name: "Contact us" }).first()).toHaveAttribute("href", "/contact");
    await expect(closing.getByRole("link", { name: "Read the implementation guide" })).toHaveAttribute("href", "/bring-dashboard-to-your-community");
    await expect(closing.getByRole("link")).toHaveCount(2);
  });

  test("reads like a presentation: every page is present, in order, one screen each, with no side dots", async ({ page }) => {
    await page.goto("/");
    await ready(page);
    const ids = await page.locator("main.brochure .page").evaluateAll((els) => els.map((el) => el.id));
    expect(ids).toEqual(HOME_PAGES);
    await expect(page.getByRole("navigation", { name: "Pages" })).toHaveCount(0);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType)).toContain("mandatory");
  });

  test("Communities (who it's for) is its own page, and scrolls sideways with its arrows", async ({ page }) => {
    await page.goto("/communities");
    await ready(page);
    await expect(page.getByRole("heading", { level: 1, name: "Communities" })).toBeVisible();
    const section = page.locator("#audiences");
    await section.scrollIntoViewIfNeeded();
    const row = section.locator(".home-audiences");
    await expect(section.getByRole("button", { name: "Previous places" })).toBeDisabled();
    await section.getByRole("button", { name: "Next places" }).click();
    await expect.poll(() => row.evaluate((el) => el.scrollLeft)).toBeGreaterThan(100);
    await expect(section.getByRole("button", { name: "Previous places" })).toBeEnabled();
  });

  test("no picture shows twice on the home", async ({ page }) => {
    await page.goto("/");
    await ready(page);
    const srcs = await page.locator("main img").evaluateAll((imgs) =>
      imgs
        .map((img) => new URL((img as HTMLImageElement).currentSrc || (img as HTMLImageElement).src, location.href).pathname)
        .filter((path) => !/\/assets\/(icon-|v1\/)/.test(path)),
    );
    const repeats = srcs.filter((src, i) => srcs.indexOf(src) !== i);
    expect(repeats, `repeated: ${repeats.join(", ")}`).toEqual([]);
  });

  test("category tabs switch the product and its example", async ({ page }) => {
    await page.goto("/");
    await ready(page);
    const engage = page.locator("#engage");
    await engage.getByRole("tab", { name: "Phone App" }).click();
    await expect(engage.getByRole("tab", { name: "Phone App" })).toHaveAttribute("aria-selected", "true");
    await expect(engage.getByRole("tabpanel").getByRole("heading", { name: "Phone App" })).toBeVisible();
    await engage.getByRole("tab", { name: "Phone App" }).press("ArrowRight");
    await expect(engage.getByRole("tab", { name: "Web Embeddables" })).toHaveAttribute("aria-selected", "true");
  });

  test("an old storyboard link still opens its product", async ({ page }) => {
    await page.goto("/#educate/stories");
    await ready(page);
    await expect(page.locator("#educate").getByRole("tab", { name: "Stories" })).toHaveAttribute("aria-selected", "true");
  });

  test("quotes: arrows on both sides, dots and Pause below", async ({ page }) => {
    await page.goto("/");
    await ready(page);
    const voices = page.locator("#voices");
    await voices.scrollIntoViewIfNeeded();
    const first = await voices.locator("blockquote").innerText();
    await voices.getByRole("button", { name: "Next quote" }).first().click();
    await expect(voices.locator("blockquote")).not.toHaveText(first);
    await expect(voices.locator(".home-dot[aria-current='true']")).toHaveCount(1);
    const pause = voices.getByRole("button", { name: /quotes$/ });
    const label = await pause.getAttribute("aria-label");
    await pause.click();
    await expect(pause).not.toHaveAttribute("aria-label", label ?? "");
  });

  test("the identity row assembles when it comes into view", async ({ page }) => {
    await page.goto("/");
    await ready(page);
    const row = page.locator(".home-identity-row");
    await expect(row).toHaveAttribute("data-state", "pending");
    await page.locator("#platform").scrollIntoViewIfNeeded();
    await expect(row).toHaveAttribute("data-state", "in");
  });

  test("a photo that does not fill its box paints no box of its own", async ({ page }) => {
    await page.goto("/");
    await ready(page);
    const frame = page.locator("#engage [data-box-frame]").first();
    await frame.scrollIntoViewIfNeeded();
    expect(await frame.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
  });
});

// Madeleine, 3 Dec 2026: landing on Engage and scrolling should walk through its products before Educate.
test.describe("home sections scroll through their products", () => {
  const selected = (page: Page, id: string) => page.locator(`#${id} [role=tab][aria-selected=true]`);
  const onScreen = (page: Page, id: string) =>
    page.evaluate((id) => Math.abs(document.getElementById(id)!.getBoundingClientRect().top - 64) < 10, id);

  test("a wheel stroke shows the next product, and after the last one the page moves on", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await ready(page);
    await page.evaluate(() => document.getElementById("engage")!.scrollIntoView({ block: "start" }));
    await expect.poll(() => onScreen(page, "engage")).toBe(true);
    await expect(selected(page, "engage")).toHaveText("Digital Signage");
    // One full stroke at a time (a short synthetic stroke cannot leave a snapped section in Chrome at all), and only
    // once the page is at rest, as a person's would be: a stroke while the page still moves is the page's.
    await page.mouse.move(300, 500);
    await page.waitForTimeout(400);
    await page.mouse.wheel(0, 1000);
    await expect(selected(page, "engage")).toHaveText("Phone App");
    await expect.poll(() => onScreen(page, "engage")).toBe(true);
    // Over the live example too: its clear layer keeps the wheel for the page until the example is clicked.
    await page.mouse.move(1000, 520);
    await page.waitForTimeout(400);
    await page.mouse.wheel(0, 1000);
    await expect(selected(page, "engage")).toHaveText("Web Embeddables");
    await page.waitForTimeout(400);
    await page.mouse.wheel(0, 1000);
    await expect.poll(() => onScreen(page, "educate")).toBe(true);
    await expect(selected(page, "educate")).toHaveText("Building Dashboard");
    // Back up: Engage is entered on its last product and walks back.
    await page.waitForTimeout(400);
    await page.mouse.wheel(0, -1000);
    await expect.poll(() => onScreen(page, "engage")).toBe(true);
    await page.waitForTimeout(400);
    await page.mouse.wheel(0, -1000);
    await expect(selected(page, "engage")).toHaveText("Phone App");
  });

  test("a section reached by scrolling down starts at its first product", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await ready(page);
    await page.evaluate(() => document.getElementById("engage")!.scrollIntoView({ block: "start" }));
    await page.locator("#engage [role=tab]", { hasText: "Web Embeddables" }).click();
    await page.evaluate(() => document.getElementById("platform")!.scrollIntoView({ block: "start" }));
    await page.waitForTimeout(600);
    await page.mouse.move(300, 500);
    await page.mouse.wheel(0, 1000);
    await expect.poll(() => onScreen(page, "engage")).toBe(true);
    await expect(selected(page, "engage")).toHaveText("Digital Signage");
  });

  // Kusi, 22 Dec 2026: the products "rarely" moved on a Mac trackpad. A flick keeps sending movement after the fingers
  // lift, and that carried the page past products and whole sections. Strokes here ramp up and fade as a real one does.
  test("trackpad flicks, weak or strong, stop at every product in both directions", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "the strokes are sent through Chrome's own input channel");
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 1470, height: 836 });
    await page.goto("/");
    await ready(page);
    await page.evaluate(() => document.getElementById("platform")!.scrollIntoView({ block: "start", behavior: "instant" }));
    await page.mouse.move(300, 500);
    await page.waitForTimeout(400);
    // Sent on the clock, without waiting for the page to answer each one: a pause would make it two strokes.
    const cdp = await page.context().newCDPSession(page);
    const flick = async (peak: number) => {
      const sent: Promise<unknown>[] = [];
      for (let k = 0; k < 45; k++) {
        const size = k < 6 ? [0.07, 0.2, 0.4, 0.7, 0.95, 1][k] : Math.exp(-(k - 6) / 14);
        const deltaY = Math.sign(peak) * Math.max(1, Math.round(Math.abs(peak) * size));
        sent.push(cdp.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: 300, y: 500, deltaX: 0, deltaY }));
        await new Promise((resolve) => setTimeout(resolve, 16));
      }
      await Promise.all(sent);
      await page.waitForTimeout(350);
    };
    const walk = [
      ["engage", "Digital Signage"],
      ["engage", "Phone App"],
      ["engage", "Web Embeddables"],
      ["educate", "Building Dashboard"],
    ];
    const peaks = [20, 45, 90, 90];
    for (const [n, [id, product]] of walk.entries()) {
      await flick(peaks[n]);
      await expect.poll(() => onScreen(page, id)).toBe(true);
      await expect(selected(page, id)).toHaveText(product);
    }
    for (const [n, [id, product]] of walk.slice(0, 3).reverse().entries()) {
      await flick(-peaks[n]);
      await expect.poll(() => onScreen(page, id)).toBe(true);
      await expect(selected(page, id)).toHaveText(product);
    }
  });

  test("a second quick flick is answered on arrival, and nothing moves by itself later", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "the strokes are sent through Chrome's own input channel");
    await page.setViewportSize({ width: 1470, height: 836 });
    await page.goto("/");
    await ready(page);
    await page.evaluate(() => document.getElementById("platform")!.scrollIntoView({ block: "start", behavior: "instant" }));
    await page.mouse.move(300, 500);
    await page.waitForTimeout(400);
    const cdp = await page.context().newCDPSession(page);
    const sent: Promise<unknown>[] = [];
    for (const events of [18, 45]) {
      for (let k = 0; k < events; k++) {
        const size = k < 6 ? [0.07, 0.2, 0.4, 0.7, 0.95, 1][k] : Math.exp(-(k - 6) / 6);
        const deltaY = Math.max(1, Math.round(45 * size));
        sent.push(cdp.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: 300, y: 500, deltaX: 0, deltaY }));
        await new Promise((resolve) => setTimeout(resolve, 16));
      }
    }
    await Promise.all(sent);
    await expect(selected(page, "engage")).toHaveText("Phone App");
    await expect.poll(() => onScreen(page, "engage")).toBe(true);
    await page.waitForTimeout(400);
    await page.keyboard.press("ArrowUp");
    await expect(selected(page, "engage")).toHaveText("Digital Signage");
    await page.keyboard.press("ArrowUp");
    await expect.poll(() => onScreen(page, "platform")).toBe(true);
    await page.waitForTimeout(1000);
    expect(await onScreen(page, "platform")).toBe(true);
  });

  test("Page Down walks the products too, and a tab still opens its product", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await ready(page);
    await page.evaluate(() => document.getElementById("educate")!.scrollIntoView({ block: "start" }));
    await expect.poll(() => onScreen(page, "educate")).toBe(true);
    await page.mouse.click(700, 140);
    await page.waitForTimeout(400);
    await page.keyboard.press("PageDown");
    await expect(selected(page, "educate")).toHaveText("Citywide Dashboard");
    await page.locator("#educate [role=tab]", { hasText: "Stories" }).click();
    await expect(selected(page, "educate")).toHaveText("Stories");
    await page.mouse.click(700, 140);
    await page.keyboard.press("PageDown");
    await expect.poll(() => onScreen(page, "motivate")).toBe(true);
  });
});

test.describe("header", () => {
  test("Products opens the product menu and Escape closes it", async ({ page }) => {
    await page.goto("/pricing");
    await ready(page);
    await page.getByRole("button", { name: "Products" }).click();
    const menu = page.locator("#products-menu");
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("link", { name: /Digital Signage/ })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
  });

  test("a skip link reaches the main content", async ({ page }) => {
    await page.goto("/about");
    await ready(page);
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  });
});

// John and Maddie's review of 19 Nov 2026: "I don't know where I am, and I don't know how to get back."
test.describe("finding your way", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("the menu is the agreed one, in order, with Home first and no Pricing on top", async ({ page }) => {
    await page.goto("/");
    await ready(page);
    const nav = page.getByRole("navigation", { name: "Main" });
    const labels = await nav.locator(".site-nav-item").evaluateAll((els) => els.map((el) => el.textContent?.trim()));
    expect(labels).toEqual(["Home", "Products", "Implementations", "Bring Dashboard to Your Community", "Resources", "About Us", "Contact us"]);
    await expect(nav.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    // Every item looks the same: Contact us is not a filled button.
    const contact = nav.getByRole("link", { name: "Contact us" });
    expect(await contact.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
  });

  test("an item with pages under it opens a menu of them", async ({ page }) => {
    await page.goto("/");
    await ready(page);
    const nav = page.getByRole("navigation", { name: "Main" });
    const item = nav.getByRole("button", { name: "Bring Dashboard to Your Community" });
    await item.click();
    await expect(item).toHaveAttribute("aria-expanded", "true");
    const links = await nav.locator(".site-nav-menu a").evaluateAll((els) => els.map((el) => `${el.textContent?.trim()} ${el.getAttribute("href")}`));
    expect(links).toEqual(["Communities /communities", "Implementation guide /bring-dashboard-to-your-community", "Pricing /pricing"]);
    await nav.getByRole("link", { name: "Pricing" }).click();
    await expect(page).toHaveURL(/\/pricing$/);
    await page.keyboard.press("Escape");
    for (const [name, child] of [["Implementations", "MidTown Cleveland"], ["Resources", "Teacher toolkit"], ["About Us", "Story of the Dashboard"]]) {
      await nav.getByRole("button", { name }).click();
      await expect(nav.locator(".site-nav-menu").getByRole("link", { name: child })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(nav.locator(".site-nav-menu")).toHaveCount(0);
    }
  });

  for (const [path, section, trail] of [
    ["/pricing", "Bring Dashboard to Your Community", ["Home", "Bring Dashboard to Your Community", "Pricing"]],
    ["/communities", "Bring Dashboard to Your Community", ["Home", "Bring Dashboard to Your Community", "Communities"]],
    ["/bring-dashboard-to-your-community", "Bring Dashboard to Your Community", ["Home", "Bring Dashboard to Your Community"]],
    ["/implementations/midtown-cleveland", "Implementations", ["Home", "Implementations", "MidTown Cleveland"]],
    ["/toolkit", "Resources", ["Home", "Resources", "Teacher toolkit"]],
    ["/story", "About Us", ["Home", "About Us", "Story of the Dashboard"]],
    ["/research", "About Us", ["Home", "About Us", "Research"]],
    ["/citywide-dashboard", "Products", ["Home", "Products", "Citywide Dashboard"]],
    ["/contact", "Contact us", ["Home", "Contact us"]],
  ] as const) {
    test(`${path} shows where you are: ${section} is marked, and the trail leads home`, async ({ page }) => {
      await page.goto(path);
      await ready(page);
      const nav = page.getByRole("navigation", { name: "Main" });
      const marked = await nav.locator(".site-nav-item[data-active]").evaluateAll((els) => els.map((el) => el.textContent?.trim()));
      expect(marked).toEqual([section]);
      // The mark is more than a heavier word: a bar under the item.
      const bar = await nav.locator(".site-nav-item[data-active]").evaluate((el) => {
        const after = getComputedStyle(el, "::after");
        return { height: parseFloat(after.height), color: after.backgroundColor };
      });
      expect(bar.height).toBeGreaterThanOrEqual(3);
      expect(bar.color).not.toBe("rgba(0, 0, 0, 0)");
      const crumbs = page.getByRole("navigation", { name: "Breadcrumb" }).first();
      const items = await crumbs.locator("ol li").evaluateAll((els) => els.map((el) => el.textContent?.trim()));
      expect(items).toEqual([...trail]);
      // The page itself is last and is not a link; Home is first and is one.
      await expect(crumbs.locator("ol li").last().getByRole("link")).toHaveCount(0);
      await crumbs.getByRole("link", { name: "Home" }).click();
      await expect(page).toHaveURL(/\/$/);
    });
  }

  test("the home has no trail, and Home is marked", async ({ page }) => {
    await page.goto("/");
    await ready(page);
    await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toHaveCount(0);
    const nav = page.getByRole("navigation", { name: "Main" });
    expect(await nav.locator(".site-nav-item[data-active]").evaluateAll((els) => els.map((el) => el.textContent?.trim()))).toEqual(["Home"]);
  });

  // John and Madeleine, 3 Dec 2026: the footer repeated the menu; now the logo, the copyright line, Contact us (the
  // owner's choice, 6 Dec) and the legal pages.
  test("the footer is the logo, the copyright line, Contact us and the legal pages", async ({ page }) => {
    await page.goto("/about");
    await ready(page);
    const footer = page.locator("footer");
    await expect(footer.getByRole("link", { name: "Contact us" })).toHaveAttribute("href", "/contact");
    await expect(footer).toContainText("© 2026 Community Hub");
    await expect(footer.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/privacy-policy");
    await expect(footer.getByRole("link", { name: "Terms of Service" })).toHaveAttribute("href", "/terms-of-service");
    await expect(footer.getByRole("link")).toHaveCount(4);
  });

  // John and Madeleine, 3 Dec 2026: no booking form ("it could just be Send us a message"); old links still work.
  test("the contact page has one message form, and an old Book a demo link starts a demo request", async ({ page }) => {
    await page.goto("/contact?mode=demo");
    await ready(page);
    await expect(page.getByRole("tab")).toHaveCount(0);
    await expect(page.getByText("How would you like to meet?")).toHaveCount(0);
    await expect(page.getByLabel("Message")).toHaveValue("I would like a demo of Community Hub.");
    await expect(page).toHaveTitle("Contact us — Community Hub");
    expect(await page.locator("body").innerText()).not.toMatch(/book a demo/i);
  });

  test("What it changed is on Research, not the home", async ({ page }) => {
    await page.goto("/research");
    await ready(page);
    await expect(page.getByRole("heading", { name: "What it changed" })).toBeVisible();
    await page.goto("/");
    await ready(page);
    await expect(page.getByRole("heading", { name: "What it changed" })).toHaveCount(0);
    await expect(page.locator("main").getByRole("heading", { name: "Pricing" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Who it’s for" })).toHaveCount(0);
  });

  test("Our team is on About, and the menu opens About at it from another page", async ({ page }) => {
    await page.goto("/pricing");
    await ready(page);
    const nav = page.getByRole("navigation", { name: "Main" });
    await nav.getByRole("button", { name: "About Us" }).click();
    await nav.locator(".site-nav-menu").getByRole("link", { name: "Our team" }).click();
    await expect(page).toHaveURL(/\/about$/);
    const team = page.locator("#team");
    await expect(team.getByRole("heading", { name: "Our team" })).toBeInViewport();
    // The people, roles and photos of the original site's team page, plus Tanaka Ndove (added 23 Dec 2026).
    const people = await team.locator("li").evaluateAll((els) => els.map((el) => [...el.querySelectorAll("p")].map((p) => p.textContent?.trim()).join(", ")));
    expect(people).toEqual([
      "John Petersen, Director",
      "Madeleine Faubert, Design and Media",
      "Gaurav Bora, Software Engineer",
      "Pratyush Bharti, Software Engineer",
      "Hitesh Jangid, Software Engineer",
      "Tanaka Ndove, Project Manager",
    ]);
    // The photos load as the section comes into view.
    await expect(team.locator("img")).toHaveCount(people.length);
    await expect.poll(() => team.locator("img").evaluateAll((els) => els.every((el) => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0))).toBe(true);
    // Already on About: the same link scrolls there without a page change.
    await page.evaluate(() => window.scrollTo(0, 0));
    await nav.getByRole("button", { name: "About Us" }).click();
    await nav.locator(".site-nav-menu").getByRole("link", { name: "Our team" }).click();
    await expect(team.getByRole("heading", { name: "Our team" })).toBeInViewport();
  });
});

test.describe("product pages", () => {
  // John and Madeleine, 3 Dec 2026: no Contact us / Book a demo at the top ("it just feels very pushy"; Contact us is in
  // the menu), and no "More products" or closing photo after the last example: the page goes straight to the footer.
  test("open on the product and go from the last example straight to the footer", async ({ page }) => {
    await page.goto("/citywide-dashboard");
    await ready(page);
    await expect(page.getByRole("heading", { level: 1, name: "Citywide Dashboard" })).toBeVisible();
    const main = page.locator("main");
    await expect(main.getByRole("link", { name: "Book a demo" })).toHaveCount(0);
    await expect(main.getByRole("link", { name: "Contact us" })).toHaveCount(0);
    await expect(page.locator("header").getByRole("link", { name: "Contact us" }).first()).toHaveAttribute("href", "/contact");
    await expect(page.getByRole("heading", { name: "More products" })).toHaveCount(0);
    expect(await main.evaluate((el) => el.lastElementChild?.classList.contains("product-section"))).toBe(true);
  });

  // John, 3 Dec: "this title can be bigger and above both ... the text in a narrow column and leave the space for the thing".
  test("on a wide screen the title spans both columns and the example gets the wide one", async ({ page }) => {
    await page.setViewportSize({ width: 2560, height: 1300 });
    for (const path of ["/stories", "/digital-signage", "/lorawan"]) {
      await page.goto(path);
      await ready(page);
      const section = page.locator("main > section").first();
      const box = async (loc: ReturnType<typeof page.locator>) => (await loc.boundingBox())!;
      const head = await box(section.locator(".product-head"));
      const copy = await box(section.locator(".product-detail-split > :first-child"));
      const media = await box(section.locator(".product-detail-split > :last-child"));
      expect(head.y + head.height).toBeLessThanOrEqual(Math.min(copy.y, media.y) + 1);
      expect(media.width).toBeGreaterThan(copy.width * 1.8);
      expect(copy.width + media.width).toBeGreaterThan(1500);
    }
  });

  // John, 3 Dec: "some of these have Open full presentation and others don't".
  test("every live presentation has Open full presentation", async ({ page }) => {
    await page.goto("/stories");
    await ready(page);
    const lake = page.locator("main > section", { has: page.getByRole("heading", { name: "Stories rooted in a place" }) });
    await expect(lake.getByRole("link", { name: /Open full presentation/ })).toHaveAttribute("href", /\/preview$/);
  });
});

// John and Madeleine, 3 Dec 2026: "it's funny that the jobs board isn't here" (on Community Calendar).
test("the Community Calendar's examples include MidTown's jobs board", async ({ page }) => {
  await page.goto("/community-calendar");
  await ready(page);
  const first = page.locator("main > section").first();
  for (let i = 0; i < 3; i++) await first.getByRole("button", { name: "Next example" }).click();
  await expect(first.locator("[data-example-title]")).toContainText("Jobs board");
  await expect(first.locator("iframe[src*='calendar/jobs']")).toBeAttached();
});

test.describe("LoRaWAN and Studios", () => {
  test("LoRaWAN is a product and never says Fieldline", async ({ page }) => {
    await page.goto("/lorawan");
    await ready(page);
    await expect(page.getByRole("heading", { level: 1, name: "LoRaWAN" })).toBeVisible();
    expect(await page.locator("body").innerText()).not.toMatch(/fieldline/i);
  });

  test("Studios plays its published work and opens the studio", async ({ page }) => {
    await page.goto("/studios");
    await ready(page);
    await expect(page.getByRole("heading", { level: 1, name: "Studios" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Open Studio/ }).first()).toHaveAttribute("href", "https://studios.communityhb.tech/studio");
    await expect(page.locator("iframe[src*='studios.communityhb.tech']").first()).toBeAttached();
  });

  test("the LoRaWAN console opens inside communityhub.cloud", async ({ page }) => {
    await page.goto("/lorawan");
    await ready(page);
    await page.getByRole("link", { name: "Sign in to the console" }).click();
    await expect(page).toHaveURL(/\/lorawan\/console$/);
    await expect(page.locator("iframe[src^='https://lorawan-sensors.communityhb.tech/']")).toBeAttached();
  });

  // John, 3 Dec 2026 review: one organization chooser for the controller demo. John and Madeleine, 17 Dec 2026: no QR code (it drove
  // the real Admissions screen), a controller shaped like a phone, and arrows that open each story's chapters.
  test("the controller demo changes its own screen, story by story and chapter by chapter", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/digital-signage");
    await ready(page);
    const demo = page.locator("[data-controller-demo]");
    await demo.scrollIntoViewIfNeeded();
    const screen = demo.locator("[data-demo-display] iframe");
    await expect(screen).toHaveCount(1);
    await expect(demo.locator("[data-controller-qr]")).toHaveCount(0);
    const phone = (await demo.locator("[data-demo-controller]").boundingBox())!;
    const display = (await demo.locator("[data-demo-display]").boundingBox())!;
    expect(phone.height / phone.width).toBeGreaterThan(1.6);
    expect(display.width).toBeGreaterThan(phone.width * 1.8);

    // The arrow opens the chapters without changing the screen; a chapter moves the screen to its slide.
    const before = await screen.getAttribute("src");
    const arrow = demo.getByRole("button", { name: "Chapters: Water" });
    await arrow.click();
    await expect(arrow).toHaveAttribute("aria-expanded", "true");
    expect(await screen.getAttribute("src")).toBe(before);
    await demo.getByRole("button", { name: /Where does our water come from/ }).click();
    await expect(screen).toHaveAttribute("src", /17GMrrBh083wuFLHhCZ57PVLhSsNF1-ioQQ4_Lra2lf4.*#slide=11$/);
    await demo.getByRole("button", { name: "Next chapter" }).click();
    await expect(screen).toHaveAttribute("src", /#slide=15$/);

    const chooser = demo.getByLabel("Organization");
    await expect(chooser).toHaveValue("0");
    await chooser.selectOption({ label: "Great Lakes Science Center" });
    await expect(demo.locator("[data-now-playing]")).toContainText("Great Lakes Science Center: Our Lake");
    await expect(screen).toHaveAttribute("src", /1Az60BMTNbkAAKCN6XwqaT1jmivvAqzH7bNprnOLQv94/);
  });

  test("Live Data plays one live chart after another, and stops when paused", async ({ page }) => {
    await page.clock.install();
    await page.goto("/digital-signage");
    await ready(page);
    const demo = page.locator("[data-controller-demo]");
    const screen = demo.locator("[data-demo-display] iframe");
    await demo.getByRole("button", { name: /^Live Data - OC/ }).click();
    await expect(screen).toHaveAttribute("src", /time-series-chart\/slide\/203\//);
    await page.clock.runFor(31_000);
    await expect(screen).toHaveAttribute("src", /time-series-chart\/slide\/206\//);
    await demo.getByRole("button", { name: "Pause presentation" }).click();
    await page.clock.runFor(61_000);
    await expect(screen).toHaveAttribute("src", /time-series-chart\/slide\/206\//);
  });

  // John, 3 Dec 2026 review: show an example of embed code people can copy.
  test("Web Embeddables and Studios offer embed code to copy", async ({ page }) => {
    for (const path of ["/web-embeddables", "/studios"]) {
      await page.goto(path);
      await ready(page);
      const box = page.locator("[data-embed-code]");
      await box.scrollIntoViewIfNeeded();
      await expect(box.locator("code")).toContainText("<iframe src=\"https://");
      await expect(box.getByRole("button", { name: /Copy code/ })).toBeVisible();
    }
    await page.goto("/web-embeddables");
    await ready(page);
    const box = page.locator("[data-embed-code]");
    await box.getByLabel("Example").selectOption({ label: "Jobs board" });
    await expect(box.locator("code")).toContainText("/calendar/jobs");
  });

  // Kusi, 11 Dec 2026: only the Cleveland air quality map is online for now (STUDIOS_ONLINE in src/lib/studios.ts).
  test("a Studios example opens inside communityhub.cloud, and offline work is not listed", async ({ page }) => {
    await page.goto("/studios");
    await ready(page);
    await expect(page.getByRole("link", { name: /Air quality in Pittsburgh/ })).toHaveCount(0);
    await page.getByRole("link", { name: /Air quality in Cleveland/ }).click();
    await expect(page).toHaveURL(/\/studios\/view\?map=cleveland$/);
    await expect(page.locator("iframe[src*='viewer.html?map=cleveland']")).toBeAttached();
    await page.goto("/studios/view?map=pittsburgh");
    await expect(page.getByText(/couldn’t find that map or story/)).toBeVisible();
  });

  test("the Products menu lists both, with no Engage, Educate or Motivate headings", async ({ page }) => {
    await page.goto("/pricing");
    await ready(page);
    await page.getByRole("button", { name: "Products" }).click();
    const menu = page.locator("#products-menu");
    await expect(menu.getByRole("link", { name: /LoRaWAN/ })).toHaveAttribute("href", "/lorawan");
    await expect(menu.getByRole("link", { name: /Studios/ })).toHaveAttribute("href", "/studios");
    await expect(menu.getByText(/^(Engage|Educate|Motivate and Empower)$/)).toHaveCount(0);
    // Icon and name only, no descriptions (John and Madeleine, 17 Dec 2026).
    await expect(menu.getByRole("link", { name: "Digital Signage", exact: true })).toBeVisible();
    expect(await menu.getByRole("link").evaluateAll((links) => links.every((link) => link.getBoundingClientRect().height < 60))).toBe(true);
  });
});

test.describe("live examples and the story deck", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  // John and Maddie, 19 Nov: a live dashboard sits still until Play, the wheel over it scrolls the dashboard itself,
  // and once it reaches its end the wheel carries on to the page.
  test("a live dashboard starts paused and offers Play", async ({ page }) => {
    await page.goto("/web-embeddables");
    await ready(page);
    const viewport = page.locator("[data-dashboard-scroll]").first();
    await expect(viewport).toHaveAttribute("data-running", "false");
    const figure = page.locator("[data-slider-box]").filter({ has: viewport }).first();
    await expect(figure.getByRole("button", { name: "Scroll through the dashboard" })).toBeVisible();
  });

  test("Play scrolls the dashboard and only Pause stops it, wherever the pointer rests", async ({ page }) => {
    await page.goto("/web-embeddables");
    await ready(page);
    const viewport = page.locator("[data-dashboard-scroll]").first();
    await viewport.scrollIntoViewIfNeeded();
    expect(await viewport.evaluate((el) => getComputedStyle(el).overflowY)).toBe("scroll");
    const figure = page.locator("[data-slider-box]").filter({ has: viewport }).first();
    const top = () => viewport.evaluate((el) => el.scrollTop);
    // Press Play and leave the pointer on it: the dashboard moves.
    await figure.getByRole("button", { name: "Scroll through the dashboard" }).click();
    await expect(viewport).toHaveAttribute("data-running", "true");
    await expect.poll(top, { timeout: 6000 }).toBeGreaterThan(20);
    // Resting the pointer on the dashboard does not pause it.
    const box = (await viewport.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    const before = await top();
    await expect.poll(top, { timeout: 6000 }).toBeGreaterThan(before + 20);
    // Pause stops it.
    await figure.getByRole("button", { name: "Stop scrolling" }).click();
    await expect(viewport).toHaveAttribute("data-running", "false");
    const stopped = await top();
    await page.waitForTimeout(1500);
    expect(await top()).toBeLessThanOrEqual(stopped + 1);
  });

  test("the wheel over a live dashboard scrolls it, then the page", async ({ page }) => {
    await page.goto("/web-embeddables");
    await ready(page);
    const viewport = page.locator("[data-dashboard-scroll]").first();
    await viewport.scrollIntoViewIfNeeded();
    const startY = await page.evaluate(() => window.scrollY);
    const box = (await viewport.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.wheel(0, 300);
    await expect.poll(() => viewport.evaluate((el) => el.scrollTop)).toBeGreaterThan(100);
    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(startY + 40);
    // At the dashboard's end the wheel moves the page on: the box must not hold the wheel back. (Checked by hand in a
    // real Chrome window; the headless shell does not hand a wheel from an embedded page on to the outer document.)
    expect(await viewport.evaluate((el) => getComputedStyle(el).overscrollBehaviorY)).toBe("auto");
  });

  test("Story of the Dashboard fills its screen at the slides' own shape", async ({ page }) => {
    await page.goto("/story");
    await ready(page);
    const size = (await page.locator(".story-deck [data-box-frame]").boundingBox())!;
    expect(size.height).toBeGreaterThan(500);
    expect(size.width / size.height).toBeCloseTo(1360 / 1049, 1);
  });
});

test.describe("phone", () => {
  test.use({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });

  for (const path of ["/", "/pricing", "/products", "/digital-signage", "/phone-app", "/about", "/contact", "/implementations", "/lorawan", "/studios", "/communities", "/research"]) {
    test(`${path} has no sideways overflow`, async ({ page }) => {
      await page.goto(path);
    await ready(page);
      await page.waitForTimeout(400);
      await noSidewaysOverflow(page);
    });
  }

  test("on a short phone screen no home section runs into the next, and pages settle gently", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 553 });
    await page.goto("/");
    await ready(page);
    await page.waitForTimeout(600);
    const spills = await page.evaluate(() => {
      const out: string[] = [];
      for (const section of document.querySelectorAll<HTMLElement>(".deck .page")) {
        const bottom = section.getBoundingClientRect().bottom;
        for (const el of section.querySelectorAll<HTMLElement>("*")) {
          if (el.closest(".home-audiences, .strip, .home-tabs, [data-slide], .sr-only") || !el.checkVisibility()) continue;
          let clipped = false;
          for (let a = el.parentElement; a && a !== section; a = a.parentElement) {
            const o = getComputedStyle(a);
            if ((o.overflowY !== "visible" || o.overflowX !== "visible") && a.getBoundingClientRect().bottom <= bottom + 2) clipped = true;
          }
          if (!clipped && el.getBoundingClientRect().bottom > bottom + 2) out.push(`${section.id}: ${el.tagName.toLowerCase()}`);
        }
      }
      return out;
    });
    expect(spills, spills.join(", ")).toEqual([]);
    // "y proximity" is reported as "y" (proximity is the default); what matters is that it is not mandatory on a phone.
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType)).not.toContain("mandatory");
    const photo = await page.locator("#engage [data-box-frame]").first().boundingBox();
    expect(photo!.width, "the example keeps the screen's width").toBeGreaterThan(300);
  });

  test("the menu opens full screen with Contact us", async ({ page }) => {
    await page.goto("/");
    await ready(page);
    await page.getByRole("button", { name: "Open menu" }).click();
    const menu = page.locator("#mobile-menu");
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("link", { name: "Contact us" })).toBeVisible();
    await expect(menu.getByRole("link", { name: "Book a demo" })).toHaveCount(0);
    await expect(menu.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    await menu.getByRole("button", { name: "Bring Dashboard to Your Community" }).click();
    await expect(menu.getByRole("link", { name: "Pricing" })).toHaveAttribute("href", "/pricing");
  });

  test("an inner page has one link back up to the page above", async ({ page }) => {
    await page.goto("/pricing");
    await ready(page);
    const crumbs = page.getByRole("navigation", { name: "Breadcrumb" }).first();
    await expect(crumbs.locator("ol")).toBeHidden();
    await expect(crumbs.getByRole("link", { name: "Bring Dashboard to Your Community" })).toBeVisible();
  });
});
