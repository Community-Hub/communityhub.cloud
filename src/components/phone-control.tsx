import { useEffect, useRef, useState } from "react";
import { ChevronDown, Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { copy } from "@/lib/copy";
import { cn } from "@/lib/utils";
import { CHAPTER_PLACES, type ChapterSet } from "@/lib/controller-chapters";
import { txt as chapterText } from "@/lib/page-text/controllerChapters";
import { txt } from "@/lib/page-text/phoneControl";

type ControllerTopic = {
  id: string;
  label: string;
  subtitle: string;
  icon: string;
  screenUrl: string;
  /** The chapters its arrow opens. */
  chapters?: ChapterSet;
  /** Opens on its first chapter, for a story with no title page of its own. */
  startsAtFirstChapter?: boolean;
  /** Plays its chapters one after the other, this many seconds each, like the real screen. */
  sequenceSeconds?: number;
};

const OC_TOPICS: ControllerTopic[] = [
  {
    id: "heating-cooling",
    get label() { return txt.label1; },
    get subtitle() { return txt.subtitle1; },
    icon: "https://communityhubstorage.cloud/ch-digital-signage/oberlin/digital-signage/SIP-Icon.svg",
    screenUrl: "https://docs.google.com/presentation/d/1Wa8Gp961gxbfIDkMCCQL0MKcQSpjpU74D8lO0HezmiY/embed?start=true&loop=true&delayms=7000&rm=minimal#slide=1",
    chapters: "ocHeatingCooling",
  },
  {
    id: "energy",
    get label() { return txt.label2; },
    get subtitle() { return txt.subtitle2; },
    icon: "https://communityhubstorage.cloud/ch-digital-signage/oberlin/digital-signage/electricity_remoteicon.svg",
    screenUrl: "https://docs.google.com/presentation/d/1Jn6-B1LAZ2vSpSsb_nCglBFeg31Ti-6q1Dz4UIlYwdQ/embed?start=true&loop=true&delayms=7000&rm=minimal#slide=1",
    chapters: "ocEnergy",
  },
  {
    id: "water",
    get label() { return txt.label3; },
    get subtitle() { return txt.subtitle3; },
    icon: "https://communityhubstorage.cloud/ch-digital-signage/oberlin/digital-signage/waterusebutton.svg",
    screenUrl: "https://docs.google.com/presentation/d/17GMrrBh083wuFLHhCZ57PVLhSsNF1-ioQQ4_Lra2lf4/embed?start=true&loop=true&delayms=7000&rm=minimal#slide=1",
    chapters: "ocWater",
  },
  {
    id: "climate",
    get label() { return txt.label4; },
    get subtitle() { return txt.subtitle4; },
    icon: "https://communityhubstorage.cloud/ch-digital-signage/oberlin/digital-signage/climate_plan_remoteicon.svg",
    screenUrl: "https://docs.google.com/presentation/d/1EvWrV8J_49NQ1ZSZsgA_xg9r9j9vTcvUAC0w_rTDBB4/embed?start=true&loop=true&delayms=7000&rm=minimal#slide=1",
    chapters: "ocClimate",
  },
  {
    id: "transportation",
    get label() { return txt.label5; },
    get subtitle() { return txt.subtitle5; },
    icon: "https://communityhubstorage.cloud/ch-digital-signage/oberlin/digital-signage/Transport-Icon.svg",
    screenUrl: "https://docs.google.com/presentation/d/1GSdWGNliCmlP7K7UKfBiEs0TcN2ixOplSytrhxj1U7I/embed?start=true&loop=true&delayms=7000&rm=minimal#slide=1",
    chapters: "ocTransportation",
  },
  {
    id: "food",
    get label() { return txt.label6; },
    get subtitle() { return txt.subtitle6; },
    icon: "https://communityhubstorage.cloud/ch-digital-signage/oberlin/digital-signage/Food.svg",
    screenUrl: "https://docs.google.com/presentation/d/16P_x_4QszkF200nllv900KJcMmwyJLUtFAnk82R4tvM/embed?start=true&loop=true&delayms=7000&rm=minimal#slide=1",
    chapters: "ocFood",
  },
  {
    id: "land",
    get label() { return txt.label7; },
    get subtitle() { return txt.subtitle7; },
    icon: "https://communityhubstorage.cloud/ch-digital-signage/oberlin/digital-signage/Land-Use-Icon.svg",
    screenUrl: "https://docs.google.com/presentation/d/1alHAGJhaGTvqLMNyLyhFJMOfxmlnZFZcqeCnZXnG_U0/embed?start=true&loop=true&delayms=7000&rm=minimal#slide=1",
    chapters: "ocLand",
  },
  {
    id: "material",
    get label() { return txt.label8; },
    get subtitle() { return txt.subtitle8; },
    icon: "https://communityhubstorage.cloud/ch-digital-signage/oberlin/digital-signage/Material.svg",
    screenUrl: "https://docs.google.com/presentation/d/1LeVRaKUcRSUjsBikgMz4swGd74Z1u7XxSqPg4uMpoR4/embed?start=true&loop=true&delayms=7000&rm=minimal#slide=1",
    chapters: "ocMaterial",
  },
  {
    id: "ajlc",
    get label() { return txt.label9; },
    get subtitle() { return txt.subtitle9; },
    icon: "https://communityhubstorage.cloud/ch-digital-signage/oberlin/digital-signage/ajlc_remotebuttons.svg",
    screenUrl: "https://docs.google.com/presentation/d/1borjqV9S4kuqM8eTH1SAYKGk6IghqkHiKxZkYCWpDaw/embed?start=true&loop=true&delayms=7000&rm=minimal#slide=1",
    chapters: "ocAjlc",
  },
  {
    id: "citywide",
    get label() { return txt.label10; },
    get subtitle() { return txt.subtitle10; },
    icon: "https://communityhubstorage.cloud/ch-digital-signage/oberlin/digital-signage/CWD_remoteicon_multicolor.svg",
    screenUrl: "https://oberlin.communityhub.cloud/citywide-dashboard/index?embed=1&show-menu=0",
  },
  {
    id: "live-data",
    get label() { return txt.label11; },
    get subtitle() { return txt.subtitle11; },
    icon: "https://communityhubstorage.cloud/ch-digital-signage/oberlin/digital-signage/live_data_button_alt.svg",
    // The first chart; the rest follow (John and Madeleine, 17 Dec 2026: "a sequence of data visualizations").
    screenUrl: "https://oberlin.communityhub.cloud/dh-public/time-series-chart/slide/203/chart-window/today",
    chapters: "ocLiveData",
    sequenceSeconds: 30,
  },
  {
    id: "voices",
    get label() { return txt.label12; },
    get subtitle() { return txt.subtitle12; },
    icon: "https://communityhubstorage.cloud/ch-digital-signage/oberlin/digital-signage/CV_remoteicon.svg",
    screenUrl: "https://oberlin.communityhub.cloud/cv-public/embeddable?fullscreen=true&category=41,42,43,44,45,46,66,68",
    chapters: "ocVoices",
  },
  {
    id: "ecolympics",
    get label() { return txt.label13; },
    get subtitle() { return txt.subtitle13; },
    icon: "https://communityhubstorage.cloud/ch-digital-signage/oberlin/digital-signage/ecolympics_icon.png",
    screenUrl: "https://oberlin.communityhub.cloud/data-hub/embed/ecolympic-tab-contents/2026",
    chapters: "ocEcolympics",
    startsAtFirstChapter: true,
  },
];

const GLSC_TOPICS: ControllerTopic[] = [
  {
    id: "our-lake",
    get label() { return txt.label14; },
    get subtitle() { return txt.subtitle14; },
    icon: "https://communityhubstorage.cloud/ch-digital-signage/cleveland/digital-signage/MT_OurLake_Button.svg",
    screenUrl: "https://docs.google.com/presentation/d/1Az60BMTNbkAAKCN6XwqaT1jmivvAqzH7bNprnOLQv94/embed?start=true&loop=true&delayms=7000&rm=minimal#slide=1",
    chapters: "glscOurLake",
  },
  {
    id: "climate",
    get label() { return txt.label15; },
    get subtitle() { return txt.subtitle15; },
    icon: "https://communityhubstorage.cloud/ch-digital-signage/cleveland/digital-signage/MT_Climate_Button.svg",
    screenUrl: "https://docs.google.com/presentation/d/1VdppDivGwcZ_4hn66WPBYkVR7Ue9_ESm8RRzBYAt--0/embed?start=true&loop=true&delayms=7000&rm=minimal#slide=1",
    chapters: "glscClimate",
  },
  {
    id: "energy-use",
    get label() { return txt.label16; },
    get subtitle() { return txt.subtitle16; },
    icon: "https://communityhubstorage.cloud/ch-digital-signage/cleveland/digital-signage/electricity_remoteicon.svg",
    screenUrl: "https://docs.google.com/presentation/d/18uxEKlfFY0cv24FjYx5FyDwjkCdXdE3v7cZRtWDrxLQ/embed?start=true&loop=true&delayms=7000&rm=minimal#slide=1",
    chapters: "glscEnergyUse",
  },
  {
    id: "renewable-energy",
    get label() { return txt.label17; },
    get subtitle() { return txt.subtitle17; },
    icon: "https://communityhubstorage.cloud/ch-digital-signage/cleveland/digital-signage/MT_RenewableEnergy_Button.svg",
    screenUrl: "https://docs.google.com/presentation/d/1RQKlaL77bgSB9biv_0dITPsSLHl2TW6JRSiAS6iLpbs/embed?start=true&loop=true&delayms=7000&rm=minimal#slide=1",
    chapters: "glscRenewableEnergy",
  },
  {
    id: "water-use",
    get label() { return txt.label18; },
    get subtitle() { return txt.subtitle18; },
    icon: "https://communityhubstorage.cloud/ch-digital-signage/cleveland/digital-signage/waterusebutton.svg",
    screenUrl: "https://docs.google.com/presentation/d/1OAxn8O0UhXAqz3ffnutoKWovK-Tb_YkfjTN3FpJk4Jw/embed?start=true&loop=true&delayms=7000&rm=minimal#slide=1",
    chapters: "glscWaterUse",
  },
  {
    id: "air-quality",
    get label() { return txt.label19; },
    get subtitle() { return txt.subtitle19; },
    icon: "https://communityhubstorage.cloud/ch-digital-signage/cleveland/digital-signage/MT_AirQuality_Button.svg",
    screenUrl: "https://docs.google.com/presentation/d/16A6R8VB2l579Xy9ua_lpzeCwXDXUx5j_VAOvLowcahU/embed?start=true&loop=true&delayms=7000&rm=minimal#slide=1",
    chapters: "glscAirQuality",
  },
  {
    id: "live-data",
    get label() { return txt.label20; },
    get subtitle() { return txt.subtitle20; },
    icon: "https://communityhubstorage.cloud/ch-digital-signage/cleveland/digital-signage/live_data_button.svg",
    screenUrl: "https://cleveland.communityhub.cloud/citywide-dashboard/index?embed=1&show-menu=0",
  },
];

const VENUES = [
  {
    get name() { return txt.name1; },
    get headerTitle() { return txt.headerTitle1; },
    headerBg: "#b91c1c",
    headerLogo: "https://communityhubstorage.cloud/ch-digital-signage/oberlin/digital-signage/carbon_neutral_logo.png",
    community: "oberlin",
    topics: OC_TOPICS,
  },
  {
    get name() { return txt.name2; },
    get headerTitle() { return txt.headerTitle2; },
    headerBg: "#283583",
    headerLogo: "https://communityhubstorage.cloud/ch-digital-signage/glsc/digital-signage/glsc-logo.png",
    community: "glsc",
    topics: GLSC_TOPICS,
  },
] as const;

const isSlides = (url: string) => url.includes("docs.google.com/presentation");

/** What the big screen shows for a topic, or for one of its chapters. */
function screenAddress(topic: ControllerTopic, community: string, chapter: number | null, playing: boolean) {
  const place = topic.chapters && chapter !== null ? CHAPTER_PLACES[topic.chapters][chapter] : undefined;
  if (typeof place === "string") return `https://${community}.communityhub.cloud/${place}`;
  const address = typeof place === "number" ? topic.screenUrl.replace(/#slide=\d+$/, `#slide=${place}`) : topic.screenUrl;
  return !playing && isSlides(address) ? address.replace("start=true", "start=false") : address;
}

export function PhoneControl({ venueIndex }: { venueIndex: number }) {
  const [activeVenueIndex, setActiveVenueIndex] = useState(venueIndex);
  const current = VENUES[activeVenueIndex] ?? VENUES[0];
  const row = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [size, setSize] = useState({ width: 0, narrow: false, viewH: 0 });
  const [selectedIndex, setSelectedIndex] = useState(0);
  // null is the start of the story, before its first chapter.
  const [chapter, setChapter] = useState<number | null>(null);
  const [openTopic, setOpenTopic] = useState<string | null>(null);
  const [switchCount, setSwitchCount] = useState(0);
  const [playing, setPlaying] = useState(true);

  const topics: readonly ControllerTopic[] = current.topics;
  const activeTopic = topics[selectedIndex] ?? topics[0];
  const activeScreenUrl = screenAddress(activeTopic, current.community, chapter, playing);
  const chapterNames = activeTopic.chapters ? chapterText[activeTopic.chapters] : [];
  const chapterName = chapter === null ? undefined : chapterNames[chapter];
  const sequenceSeconds = activeTopic.sequenceSeconds;
  const chapterCount = chapterNames.length;
  // A web page on the screen has nothing here to pause.
  const canPause = Boolean(sequenceSeconds) || isSlides(activeScreenUrl);

  const show = (topicIndex: number, nextChapter: number | null) => {
    const topic = topics[topicIndex];
    setSelectedIndex(topicIndex);
    setChapter(nextChapter ?? (topic?.sequenceSeconds || topic?.startsAtFirstChapter ? 0 : null));
    setSwitchCount((c) => c + 1);
    setPlaying(true);
  };

  const handleSelectVenue = (idx: number) => {
    setActiveVenueIndex(idx);
    setSelectedIndex(0);
    setChapter(null);
    setOpenTopic(null);
    setSwitchCount((c) => c + 1);
    setPlaying(true);
  };

  const handleSelectTopic = (idx: number) => {
    show(idx, null);
    setOpenTopic(topics[idx]?.chapters ? topics[idx].id : null);
  };

  // Back and forward walk through the chapters, then on to the next story.
  const step = (by: 1 | -1) => {
    const next = (chapter ?? -1) + by;
    if (next >= 0 && next < chapterCount) return show(selectedIndex, next);
    if (next === -1 && chapter !== null && !sequenceSeconds && !activeTopic.startsAtFirstChapter) return show(selectedIndex, null);
    handleSelectTopic((selectedIndex + by + topics.length) % topics.length);
  };

  // A sequence, such as the live charts, moves on by itself until it is paused.
  useEffect(() => {
    if (!sequenceSeconds || !playing || chapterCount < 2) return;
    const timer = window.setTimeout(() => setChapter((c) => ((c ?? 0) + 1) % chapterCount), sequenceSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [sequenceSeconds, playing, chapterCount, chapter, switchCount]);

  // Keep the chosen story in sight inside the controller, without moving the page.
  useEffect(() => {
    const box = list.current;
    const item = box?.querySelector<HTMLElement>(`[data-topic="${openTopic}"]`);
    if (box && item) box.scrollTop = item.offsetTop;
  }, [openTopic]);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const measure = () =>
      setSize({
        width: el.clientWidth,
        narrow: el.clientWidth < 740,
        viewH: window.innerHeight,
      });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // The story gets the room and the controller stands beside it, tall and narrow like a real phone (John and Madeleine,
  // 17 Dec 2026: "the phone thing is too wide and too short"). The heading, the organization and the story share the left
  // column; the controller runs down the right one, so its height follows that column.
  const screenAspect = 1280 / 748; // a 16:9 slide and its 28px control bar
  const gap = 20;
  const minPhoneW = Math.min(340, Math.max(280, Math.round(size.width * 0.26)));
  // The story also gives way to a short window, down to a size that is still easy to read.
  const maxScreenH = size.viewH ? Math.max(400, size.viewH - 390) : 540;
  const screenW = size.narrow ? size.width : Math.min(size.width - gap - minPhoneW, Math.round(maxScreenH * screenAspect));
  const screenH = Math.round(screenW / screenAspect);
  const phoneW = size.narrow ? Math.min(size.width, 340) : Math.min(340, size.width - gap - screenW);
  // On a phone or small tablet the controller stands under the story.
  const stackedPhoneH = Math.min(600, Math.round(phoneW * 1.75));

  return (
    <div
      data-controller-demo
      className="flex h-auto w-full min-w-0 flex-col gap-5 rounded-xl border border-pine/30 bg-paper p-4 shadow-sm md:p-6"
    >
      <div
        ref={row}
        data-controller-pair
        role="group"
        aria-label="Phone controller and display"
        className={cn("grid w-full min-w-0 gap-5", size.narrow ? "grid-cols-1" : "justify-center md:grid-cols-[minmax(0,1fr)_19rem]")}
        style={size.width > 0 && !size.narrow ? { gridTemplateColumns: `${screenW}px ${phoneW}px` } : undefined}
      >
        <div className="flex min-w-0 flex-col gap-4">
          <div>
            <div className="flex items-center gap-3">
              <img src={copy.digitalSignage.PhoneControl.img_src1} alt="" className="size-10 shrink-0 object-contain" />
              <h2 className="min-w-0 flex-1 t-h2 max-md:text-2xl">
                <span className="md:hidden">{txt.span1}</span>
                <span className="hidden md:inline">{copy.digitalSignage.PhoneControl.h21}</span>
              </h2>
            </div>
            <p className="mt-2 max-w-2xl t-body text-ink/85">
              {txt.p1} <strong className="font-bold text-pine">{txt.strong1}</strong>
            </p>
          </div>

          <div className="flex flex-col gap-3 border-b border-pine/15 pb-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0" data-now-playing>
              <p className="t-body font-bold text-ink">
                {current.name}: {activeTopic.label}
              </p>
              <p className="line-clamp-2 min-h-[3em] t-small text-ink/70">{chapterName ?? activeTopic.subtitle}</p>
            </div>
            {/* One chooser for every organization, so the list can grow (John, 3 Dec 2026 review at 00:35: "a pull-down menu
                with choices"). */}
            <label className="flex shrink-0 items-center gap-3 t-small font-bold text-ink">
              {txt.chooseOrg1}
              <select
                data-controller-venue
                value={activeVenueIndex}
                onChange={(e) => handleSelectVenue(Number(e.target.value))}
                className="min-h-11 min-w-0 flex-1 rounded border border-line bg-paper px-2 font-normal text-ink shadow-[inset_0_1px_2px_rgba(36,75,56,0.06)] focus-visible:border-pine"
              >
                {VENUES.map((venue, idx) => (
                  <option key={venue.community} value={idx}>
                    {venue.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* The big screen */}
          <div
            data-demo-display
            className="relative shrink-0 overflow-hidden rounded-lg bg-ink shadow-md ring-2 ring-pine/50 focus-within:ring-4 focus-within:ring-lime-deep"
            style={{ width: screenW || "100%", height: screenH || 420 }}
          >
            {size.width > 0 && (
              <iframe
                // Pausing a story means loading it again without its timer; a page has nothing to reload.
                key={`${activeScreenUrl}-${switchCount}`}
                title={`${current.name}: ${chapterName ?? activeTopic.label}, display`}
                src={activeScreenUrl}
                className="absolute inset-0 border-0 bg-paper"
                style={{
                  width: 1280,
                  height: 748,
                  transform: `scale(${screenW / 1280})`,
                  transformOrigin: "top left",
                }}
                allowFullScreen
              />
            )}
          </div>
        </div>

        {/* The phone controller. It changes the screen beside it directly. */}
        <div className={size.narrow ? undefined : "relative min-h-[26rem]"}>
          <div
            data-demo-controller
            className={cn(
              "flex flex-col overflow-hidden rounded-[2rem] border-[6px] border-pine bg-[#2b2b2b] text-white shadow-lg",
              size.narrow ? "mx-auto" : "absolute inset-0",
            )}
            style={size.narrow ? { width: phoneW, height: stackedPhoneH } : undefined}
          >
            <div
              className="flex shrink-0 items-center justify-between gap-3 px-3.5 py-2.5 shadow-sm"
              style={{ backgroundColor: current.headerBg }}
            >
              <span className="font-display text-xs font-bold uppercase leading-tight tracking-wider text-white">
                {current.headerTitle}
              </span>
              <img
                src={current.headerLogo}
                alt={current.name}
                className="size-9 shrink-0 rounded-full bg-white object-contain p-0.5"
              />
            </div>

            <ul
              ref={list}
              data-controller-topics
              className="relative min-h-0 flex-1 divide-y divide-white/10 overflow-y-auto overscroll-contain bg-[#2b2b2b]"
            >
              {topics.map((topic, idx) => {
                const isSelected = idx === selectedIndex;
                const isOpen = topic.id === openTopic;
                const names = topic.chapters ? chapterText[topic.chapters] : [];
                const listId = `chapters-${current.community}-${topic.id}`;
                return (
                  <li key={topic.id} data-topic={topic.id}>
                    <div className={cn("flex items-stretch", isSelected && "bg-white/15 ring-1 ring-inset ring-lime/60")}>
                      <button
                        type="button"
                        onClick={() => handleSelectTopic(idx)}
                        aria-pressed={isSelected}
                        className="flex min-h-12 min-w-0 flex-1 items-center gap-2.5 px-3 py-2 text-left transition-colors duration-100 hover:bg-white/10 focus-visible:outline-lime"
                      >
                        <img src={topic.icon} alt="" className="size-8 shrink-0 rounded-full object-contain" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-bold leading-tight text-white">{topic.label}</span>
                          {isSelected && <span className="block text-xs text-lime">{txt.span2}</span>}
                        </span>
                      </button>
                      {names.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setOpenTopic(isOpen ? null : topic.id)}
                          aria-expanded={isOpen}
                          aria-controls={listId}
                          aria-label={`${txt.chapters1}: ${topic.label}`}
                          className="grid w-12 shrink-0 place-items-center text-white/80 hover:bg-white/10 focus-visible:outline-lime"
                        >
                          <span
                            className={cn(
                              "grid size-7 place-items-center rounded-full bg-black/35 transition-transform motion-reduce:transition-none",
                              isOpen && "rotate-180 bg-lime text-pine",
                            )}
                          >
                            <ChevronDown className="size-4" />
                          </span>
                        </button>
                      )}
                    </div>
                    {names.length > 0 && (
                      <ol id={listId} hidden={!isOpen} data-controller-chapters className="bg-[#1f1f1f] py-1">
                        {names.map((name, n) => {
                          const isPlaying = isSelected && chapter === n;
                          return (
                            <li key={n}>
                              <button
                                type="button"
                                onClick={() => show(idx, n)}
                                aria-pressed={isPlaying}
                                className={cn(
                                  "flex min-h-11 w-full items-start gap-2 px-4 py-2.5 text-left text-sm leading-snug text-white/90 hover:bg-white/10 focus-visible:outline-lime",
                                  isPlaying && "bg-white/10 font-bold text-lime",
                                )}
                              >
                                <span className="w-6 shrink-0 tabular-nums">{n + 1}.</span>
                                <span className="min-w-0 flex-1">{name}</span>
                              </button>
                            </li>
                          );
                        })}
                      </ol>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="flex shrink-0 items-center justify-around border-t border-white/15 bg-[#222222] px-4 py-2">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous chapter"
                className="grid size-11 place-items-center rounded-full bg-black/40 text-white hover:bg-white/20 focus-visible:outline-lime"
              >
                <SkipBack className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                disabled={!canPause}
                aria-label={playing ? "Pause presentation" : "Play presentation"}
                className="grid size-12 place-items-center rounded-full bg-black/50 text-white hover:bg-white/20 focus-visible:outline-lime disabled:opacity-40 disabled:hover:bg-black/50"
              >
                {playing ? <Pause className="size-5" /> : <Play className="size-5" />}
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next chapter"
                className="grid size-11 place-items-center rounded-full bg-black/40 text-white hover:bg-white/20 focus-visible:outline-lime"
              >
                <SkipForward className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
