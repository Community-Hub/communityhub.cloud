/**
 * Live examples for the embed code box. John, 3 Dec 2026 review at 00:55: offer "an example of embed code ... calendars,
 * community voices, data visualizations, jobs boards can all be made available." The addresses are the live ones the
 * site already shows (src/data/embeds.json, voices-filters.json, src/lib/studios.ts); the names are editable wording.
 */
import { getEmbed } from "@/data/embeds";
import voicesFilters from "@/data/voices-filters.json";
import { STUDIO_MAPS, STUDIO_SHOWS, type StudioWork } from "@/lib/studios";
import { txt } from "@/lib/page-text/embedCode";

export type EmbedExample = { id: string; label: string; title: string; src: string; height: number };

const studioMap = (slug: string) => STUDIO_MAPS.find((work) => work.slug === slug)!;

export const EMBED_EXAMPLES: EmbedExample[] = [
  { id: "calendar", get label() { return txt.example1; }, get title() { return txt.title1; }, src: getEmbed("calendar", "calendar").src, height: 700 },
  { id: "jobs", get label() { return txt.example2; }, get title() { return txt.title2; }, src: getEmbed("calendar", "jobs").src, height: 700 },
  { id: "voices", get label() { return txt.example3; }, get title() { return txt.title3; }, src: voicesFilters.filters[0].url, height: 560 },
  { id: "chart", get label() { return txt.example4; }, get title() { return txt.title4; }, src: getEmbed("datahub", "embeddable").src, height: 480 },
  { id: "dashboard", get label() { return txt.example5; }, get title() { return txt.title5; }, src: getEmbed("dashboards", "oberlin-city-schools").src, height: 720 },
  { id: "studios-map", get label() { return txt.example6; }, get title() { return txt.title6; }, src: studioMap("cleveland").src, height: 640 },
];

/** Studios' own published work, for the box on the Studios page: the stories and loops, then the Cleveland map. */
const fromWork = (work: StudioWork): EmbedExample => ({
  id: `${work.kind}-${work.slug}`,
  // Read the title when drawing, so an editor's change to the work's title reaches the box and the code.
  get label() { return work.title; },
  get title() { return work.title; },
  src: work.src,
  height: work.kind === "map" ? 640 : 560,
});
export const STUDIO_EMBED_EXAMPLES: EmbedExample[] = [...STUDIO_SHOWS, studioMap("cleveland")].map(fromWork);

/** The snippet a partner pastes. Quotes in the title are escaped so the attribute stays whole. */
export function embedSnippet(example: EmbedExample): string {
  const title = example.title.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  const src = example.src.replace(/"/g, "%22");
  return `<iframe src="${src}" title="${title}" width="100%" height="${example.height}" style="border:0" loading="lazy" allowfullscreen></iframe>`;
}
