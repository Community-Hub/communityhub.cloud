// The wording of src/components/embed-code.tsx and the examples in src/lib/embed-examples.ts, where the editor can list
// and change it. Read it when drawing (txt.key), never copy it into a constant, or an edit would not show.
import { registerText } from "./register";

export const txt = registerText("embedCode", "Web Embeddables", {
  label1: "Example",
  copy1: "Copy code",
  copied1: "Copied",
  copiedAnnounce1: "The embed code is copied.",
  open1: "Open the live example",
  span1: "(opens in a new tab)",
  note1: "Change the height to suit your page. The width fills the space it is given.",
  example1: "Community calendar",
  title1: "Community calendar",
  example2: "Jobs board",
  title2: "Community jobs board",
  example3: "Community Voices",
  title3: "Community Voices slideshow",
  example4: "Live data chart",
  title4: "Live data chart",
  example5: "School dashboard",
  title5: "School environmental dashboard",
  example6: "Studios map",
  title6: "Air quality in Cleveland",
});
