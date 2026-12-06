import {test, expect} from '@playwright/test';
import {readdirSync, mkdirSync} from 'node:fs';

/** An uncaught error whose stack runs only through another site's scripts (an embedded dashboard) is not ours. */
function fromAnEmbed(err: Error) {
  const sites = (err.stack ?? "").split("\n").filter((line) => /https?:\/\//.test(line));
  return sites.length > 0 && sites.every((line) => !line.includes("127.0.0.1"));
}

const routes=readdirSync('src/routes').filter(f=>f.endsWith('.tsx')&&!f.startsWith('__')&&f!=='admin.tsx').map(f=>f==='index.tsx'?'/':`/${f.slice(0,-4)}`);
mkdirSync('screenshots/site-review',{recursive:true});
// John's 4K Windows screen is about 2560 CSS pixels wide (3 Dec 2026): the product pages are checked there too.
const productRoutes=['/digital-signage','/phone-app','/stories','/community-calendar','/community-voices','/citywide-dashboard','/dashboard-builder','/data-hub','/web-embeddables','/lorawan','/studios'];
const sizes=[...[390,1440].flatMap(width=>routes.map(path=>({width,path}))),...productRoutes.map(path=>({width:2560,path}))];
for(const {width,path} of sizes) test(`visual review ${path} at ${width}`,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.emulateMedia({reducedMotion:'reduce'});
  const errors:string[]=[];
  page.on('pageerror',e=>{ if (!fromAnEmbed(e)) errors.push(e.message); });
  await page.goto(path,{waitUntil:'domcontentloaded'});
  await expect(page.getByRole('heading',{level:1}).first()).toBeVisible();
  // Measure the finished page: some parts (the phone demo) are sized by script once the page is interactive.
  await page.locator("html[data-hydrated='true']").waitFor({state:'attached'});
  await page.waitForTimeout(800);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  expect(errors).toEqual([]);
  await page.screenshot({path:`screenshots/site-review/${path==='/'?'home':path.slice(1)}-${width}.jpg`,quality:70});
});
