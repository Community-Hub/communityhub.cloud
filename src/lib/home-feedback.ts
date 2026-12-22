import voicesFilters from "@/data/voices-filters.json";
import { getEmbed } from "@/data/embeds";
import { educateBeats, engageBeats, empowerBeats, orbBeats, stories, placeTitle, type ProductBeat } from "@/lib/content";

// Homepage-only source selection. Keep product pages and CMS-owned source copy intact.
// John: Oct 1 16:57-17:01 (Harkness), Oct 7 16:24-16:30 (actual, wider dashboards).
export function homeEducateBeats(): ProductBeat[] {
  return educateBeats.map((item) => {
    if (item.id === "building") {
      return { ...item, frames: [{
        title: placeTitle("Oberlin College", "Harkness Co-op"),
        place: "Oberlin College",
        sublocation: "Harkness Co-op",
        embed: "https://oberlin.communityhub.cloud/dh-public/oc/dashboard/815",
        nativeSize: true,
        // "Accumulation So Far", measured 2026-11-16.
        phoneStart: [772, 918],
        caption: "Explore Harkness Co-op’s building dashboard. Scroll inside the dashboard to see its charts.",
      }, {
        title: placeTitle("Oberlin Public Schools", "Oberlin Elementary School"),
        place: "Oberlin Public Schools",
        sublocation: "Oberlin Elementary School",
        embed: "https://oberlin.communityhub.cloud/dh-public/ops/dashboard/529",
        nativeSize: true,
        // "Accumulation So Far", measured 2026-11-16 at 350px; the 496px value follows the Harkness layout.
        phoneStart: [802, 948],
        caption: "Oberlin Elementary School’s published resource-use dashboard. Scroll inside to see its charts.",
      }, {
        title: "Great Lakes Science Center",
        place: "Great Lakes Science Center",
        embed: "https://cleveland.communityhub.cloud/dh-public/glsc/dashboard/953",
        nativeSize: true,
        caption: "The Science Center Building dashboard. Scroll inside to see its charts.",
      }] };
    }
    if (item.id === "city") {
      return { ...item, frames: [{
        title: placeTitle("City of Oberlin", "Citywide Dashboard"),
        place: "City of Oberlin",
        sublocation: "Citywide Dashboard",
        embed: getEmbed("datahub", "citywide").src,
        caption: "Oberlin’s Citywide Dashboard, with its own resource controls and gauges.",
      }, ...item.frames] };
    }
    if (item.id === "hub") return { ...item, frames: [
      { ...item.frames[0], title: "Data Hub – Variables and visualization settings", caption: "Recorded interface: Variables, Customize, Curve Smoothing / Rolling Average and Style." },
      { title: placeTitle("City of Oberlin", "Whole City Electricity Use"), embed: getEmbed("datahub", "heat-map").src, caption: "Whole City Electricity Use – heat map" },
    ] };
    if (item.id === "stories") {
      const storyLegend = "Use bottom controls to navigate through a story. Use the arrow buttons to view other stories.";
      return { ...item,
        frames: [{
          title: placeTitle("Oberlin College", "Heating & Cooling Story"),
          embed: "https://docs.google.com/presentation/d/1Wa8Gp961gxbfIDkMCCQL0MKcQSpjpU74D8lO0HezmiY/embed?start=true&loop=true&delayms=7000#slide=1",
          caption: "SIP Geothermal Heating and Cooling Story",
          legend: storyLegend,
          presentation: true,
          aliases: ["oberlin-college-carbon-neutral-stories", "oberlin-college-heating-cooling"],
        }, {
          title: placeTitle("City of Oberlin", "Climate Action Plan Story"),
          embed: "https://docs.google.com/presentation/d/1QFoq6mtnCp7EWP0b8p506PQu8pQBBsbo7gH6C-R6Bcs/embed?start=true&loop=true&delayms=7000#slide=1",
          caption: "Oberlin CAP Presentation",
          legend: storyLegend,
          presentation: true,
          aliases: ["city-of-oberlin-climate-action-plan"],
        }, {
          title: placeTitle("Oberlin Public Schools", "Energy Use Story"),
          embed: "https://docs.google.com/presentation/d/17K42YFGB2TmlJNjSh-Cm9iHRsUb9O5taN6F07zECXBQ/embed?start=true&loop=true&delayms=7000#slide=1",
          caption: "OCSD Energy Use Story",
          legend: storyLegend,
          presentation: true,
          aliases: ["oberlin-public-schools-energy-use"],
        }, {
          title: placeTitle("Great Lakes Science Center", "Climate Story"),
          embed: "https://docs.google.com/presentation/d/1VdppDivGwcZ_4hn66WPBYkVR7Ue9_ESm8RRzBYAt--0/embed?start=true&loop=true&delayms=7000#slide=1",
          caption: "Great Lakes Science Center Climate Story",
          legend: storyLegend,
          presentation: true,
          aliases: ["great-lakes-science-center-climate"],
        }, {
          title: placeTitle("Great Lakes Science Center", "Our Lake Story"),
          embed: "https://docs.google.com/presentation/d/1Az60BMTNbkAAKCN6XwqaT1jmivvAqzH7bNprnOLQv94/embed?start=true&loop=true&delayms=7000#slide=1",
          caption: "Great Lakes Science Center Our Lake Story",
          legend: storyLegend,
          presentation: true,
        }, {
          title: placeTitle("Oberlin College", "Water Story"),
          embed: "https://docs.google.com/presentation/d/17GMrrBh083wuFLHhCZ57PVLhSsNF1-ioQQ4_Lra2lf4/embed?start=true&loop=true&delayms=7000#slide=1",
          caption: "Oberlin College Water Story",
          legend: storyLegend,
          presentation: true,
        }],
      };
    }
    return item;
  });
}

// Distinct installation contexts: family center, clinic and housing. The Learning to Grow photo is only 480 pixels wide, so it waits for a
// larger copy ("all of the photographs are of good quality", Madeleine, 17 Dec 2026).
const signagePartners: ProductBeat["frames"] = [
  { title: placeTitle("MidTown Cleveland", "Fatima Family Center"), place: "MidTown Cleveland", sublocation: "Fatima Family Center", src: "/assets/signage-partners/fatima-family-center.jpg", alt: "Two people beside the Fatima Family Center digital sign and phone-control QR poster", caption: "Fatima Family Center", fit: "contain" },
  { title: placeTitle("MidTown Cleveland", "ICHC Health Clinic"), place: "MidTown Cleveland", sublocation: "ICHC Health Clinic", src: "/assets/signage-partners/ichc-health-clinic.jpg", alt: "People beside a digital sign at ICHC Health Clinic", caption: "ICHC Health Clinic", fit: "contain" },
  { title: placeTitle("MidTown Cleveland", "Foundry Lofts"), place: "MidTown Cleveland", sublocation: "Foundry Lofts", src: "/assets/signage-partners/foundry-lofts.jpg", alt: "A person below the Foundry Lofts digital sign showing the phone-controller instructions", caption: "Foundry Lofts", fit: "contain" },
];

export const phoneProductFrames: ProductBeat["frames"] = [{
      title: "Great Lakes Science Center",
      aliases: ["control-a-sign", "use-a-phone-or-touchpad", "great-lakes-science-center-use-a-phone-or-touchpad"],
      src: "/assets/phone-person-water-display.jpg",
      alt: "A visitor uses her phone beside a digital sign and a mounted touchpad at Great Lakes Science Center",
      fit: "contain",
      caption: "A visitor with a phone beside the digital sign and touchpad.",
    }, {
      title: "Oberlin – Phone and Touchpad Controllers",
      images: [
        {src: "/assets/phone-workflow/science-center-controller-live.jpg", alt: "Oberlin College Science Center: Carbon Neutral Stories controller"},
        {src: "/assets/phone-workflow/elementary-controller-live.jpg", alt: "Oberlin Public Schools: Elementary touchpad controller"},
      ],
      caption: "Actual Science Center and elementary school controller interfaces captured October 9, 2026.",
    }, {
      title: "MidTown Phone Controller Navigation",
      aliases: ["from-qr-code-to-digital-sign"],
      phoneWalkthrough: true,
      caption: "Scan the QR code, select content, and view it on the digital sign.",
    }];

// Oct 1 17:17 and Oct 7 16:12: lead with an actual person using the phone.
export function homeEngageBeats(): ProductBeat[] {
  return engageBeats.map((item) => item.id === "signage" ? { ...item, frames: [...item.frames.filter(frame => frame.src !== "/assets/hotel-oberlin-sign.jpg" && frame.src !== "/assets/eng-sign-daves-full.jpg").map(frame =>
    frame.src === "/assets/platform-explanation/interactive-signage.jpg" || frame.src === "/assets/hotel-oberlin-sign.jpg"
      ? { ...frame, title: placeTitle("City of Oberlin", "Hotel at Oberlin"), place: "City of Oberlin" as const, sublocation: "Hotel at Oberlin", aliases: [...(frame.aliases ?? []), "oberlin-hotel-at-oberlin"] } : frame), ...signagePartners] }
    : item.id === "embed" ? { ...item, frames: [{ title: "MidTown Cleveland – Events website", embed: getEmbed("calendar", "midtown-calendar").src, partnerHeader: "/assets/eng-midtown-events.jpg", caption: "Live community calendar embedded on MidTown Cleveland’s events website." }, ...item.frames.map(frame => frame.embed === getEmbed("dashboards", "oberlin-city-schools").src ? {
      ...frame,
      embed: getEmbed("dashboards", "oberlin-city-schools").src,
      title: placeTitle("Oberlin Public Schools", "Environmental dashboard"),
      aliases: ["oberlin-public-schools-environmental-dashboard", "oberlin-public-schools-oberlin-elementary-school"],
      caption: "Oberlin Public Schools’ live environmental dashboard embedded in the district website.",
    } : frame),
      { title: placeTitle("Oberlin College", "Environmental dashboard"), embed: "https://oberlin.communityhub.cloud/dh-public/oc-embed", caption: "Oberlin College’s published web embeddable." },
      { title: placeTitle("Great Lakes Science Center", "Environmental dashboard"), embed: getEmbed("dashboards", "great-lakes-science-center").src, caption: "Great Lakes Science Center’s published web embeddable." },
    ] } : item.id === "phone" ? {
    ...item,
    title: "Phone App",
    href: "/phone-app",
    body: "Our phone application is easily customized to meet the communication goals of each community. Viewers can directly access content that interests them on their phone and can also control current content displayed on the digital sign nearest to them. Touchpads provide access to the digital sign without requiring a personal phone.",
    frames: phoneProductFrames.slice(0, 1),
  } : item);
}

// Oct 7 pp. 14-15: real filtered Voices and the calendar's native branded header/carousel.
export const homeCalendar: ProductBeat["frames"][number] = {
  title: placeTitle("MidTown Cleveland", "Community Calendar on Partner Website"),
  embed: "https://cleveland.communityhub.cloud/calendar/?show-menu=0",
  // The first event, under the calendar's own branded header (measured 2026-11-16).
  phoneStart: [199, 134],
  caption: "MidTown Cleveland – Community Calendar embedded on a partner website.",
  aliases: ["midtown-cleveland-community-calendar"],
};
export function homeEmpowerBeats(): ProductBeat[] {
  const voicesLegend = "Use bottom controls to view content within this category. Use the arrow buttons to advance through different categories.";
  return empowerBeats
    .filter((item) => item.id !== "results")
    .map((item) =>
      item.id === "calendar"
        ? {
            ...item,
            frames: [
              homeCalendar,
              {
                title: placeTitle("City of Oberlin", "Community Calendar on Digital Signage"),
                embed: "https://oberlin.communityhub.cloud/calendar/slideshow",
                displayFrame: "screen",
                caption: "Community Calendar event carousel displayed on a public digital signage screen.",
              },
              {
                title: placeTitle("City of Oberlin", "Community Calendar on Phone App"),
                embed: "https://oberlin.communityhub.cloud/calendar/?embed=1&show-menu=0",
                displayFrame: "phone",
                caption: "Community Calendar viewed on a mobile phone.",
                aliases: ["city-of-oberlin-calendar-on-a-partner-site"],
              },
              // MidTown's live jobs board, back with the calendar (John and Madeleine, 3 Dec 2026: "it's funny that the
              // jobs board isn't here"). Last, so the editor's saved changes to the examples before it keep their place.
              ...item.frames
                .filter((frame) => frame.sublocation === "Jobs board")
                .map((frame) => ({ ...frame, aliases: ["midtown-cleveland-jobs-board"] })),
            ],
          }
        : item.id === "voices"
          ? {
              ...item,
              frames: [
                voicesFilters.fallback[0],
                voicesFilters.filters[0],
                voicesFilters.fallback[1],
                voicesFilters.filters[4],
                voicesFilters.filters[5],
                voicesFilters.filters[2],
              ].map((filter) => ({
                title: filter.title,
                embed: filter.url,
                caption: filter.title,
                legend: voicesLegend,
              })),
            }
          : item,
    );
}

// Restored verbatim from v1 homepage, accessed 8 October 2026. No new marketing prose.
export const homeMission = {
  problem: "Communication innovations have enhanced the capacity to connect across great distances. Yet, they often leave us less connected to local communities in which we live, shop, work, and play and the social and environmental resources on which we depend.",
  solution: "Community Hub’s award-winning communication platform includes sophisticated data acquisition and display applications. Using our tools, organizations, neighborhoods, and cities are motivating and empowering community engagement, connection, and resilience in the face of a rapidly changing environment.",
};
const attribution = [
  ["Grace Gao", "Oberlin College Student"],
  ["Kim Koos", "Elementary Teacher"],
  ["Scott Volmer", "VP STEM Learning, Great Lakes Science Center"],
  ["Bob Mendenhall", "Curriculum Director, Toledo"],
  ["Janet Haar", "Executive Director, Oberlin Business Partnership"],
  ["Linda Arbogast", "City of Oberlin Sustainability Coordinator"],
  ["Janet Haar", "Executive Director, Oberlin Business Partnership"],
  ["Geoff Hunter", "President, Palmer Conservation Consulting"],
];
const sourceFeatureImages = ["live-home-story-01.jpeg", "live-home-story-02.jpeg", "live-home-story-03.png", "live-home-story-04.jpeg", "live-home-story-05.jpeg", "sign-farmers-market.jpg", "live-home-story-07.jpeg", "live-home-story-08.jpeg"];
export function homeFeatureStories() {
  return stories.map((story) => {
    const index = sourceFeatureImages.indexOf(story.img.split("/").at(-1) ?? "");
    return ({ ...story,
    img: index === 5 ? "/assets/live-home-story-06.jpeg" : story.img,
    alt: index === 5 ? "A group in a library viewing resource-use data on a dashboard screen" : story.alt,
    links: index === 5 ? [{ href: "/data-hub", label: "Data Hub" }] : story.links,
    org: index === 3 ? "Toledo" : story.org,
    quote: index === 5 ? "Community Hub’s Digital Signage is central to our community's climate resilience communication strategy"
      : index === 6 ? "Community Hub’s events calendar has made our work easier. People in the community are participating — it’s simple, but transformative!"
      : index === 7 ? "For a decade we have looked to the Community Hub team as key partners in translating our energy conservation services into community engagement"
      : story.quote,
    speaker: attribution[index]?.[0] ?? "",
    sourceRole: attribution[index]?.[1] ?? "",
  }); });
}

// One color guide is sufficient on the homepage; named-building variants remain in the asset library.
export function homeOrbBeats(): ProductBeat[] {
  return orbBeats.map(item => ({...item, frames: item.frames.filter(frame =>
    frame.src !== "/assets/orb-poster-noah.jpg" && frame.src !== "/assets/orb-poster-kahn.jpg")}));
}
