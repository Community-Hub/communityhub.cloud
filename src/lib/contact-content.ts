// The words on /contact. The message form is the live site's contact page (November 2026); the "Book a demo" form added
// for the redesign was removed after the 3 Dec 2026 review. Read them when rendering (`contactContent.title`), never copy them into a module-level constant,
// or an edit would not reach the page. The lede and the search description are the site-wide sentence in
// copy.siteFooter.FooterChapter.p2, as on the live site; the address shown comes from `site.contactEmail`.
// Words in {braces} are filled in by the page: keep them when editing.

export const contactContent = {
  title: "Contact us",
  /** Read aloud as the name of the part beside the form. */
  otherWays: "Other ways to reach us",
  emailHeading: "Prefer email?",
  /** Followed by the Contact us address. */
  emailLead: "Write to",
  copyAddress: "Copy address",
  addressCopied: "Copied",
  address: "Community Hub Inc · Oberlin, Ohio",
  guideLink: "Read the implementation guide",
  pricingLink: "How pricing works",
  image: "/assets/live-contact-workshop.jpg",
  alt: "Community Hub workshop with community partners in front of a dashboard display",

  /** Starts the message when a visitor arrives by an old "Book a demo" link (/contact?mode=demo). */
  demoMessage: "I would like a demo of Community Hub.",

  form: {
    name: "Name",
    email: "Email",
    organization: "Organization",
    topic: "Topic",
    /** After the labels of fields that can be left empty. */
    optional: "(optional)",
    chooseTopic: "Choose a topic",
    /** What visitors see for each topic, in the order of CONTACT_TOPICS (src/lib/contact/validate.ts). The form always sends the fixed topic. */
    topicLabels: ["Bringing Dashboard to my community", "A specific product", "Pricing", "Research", "Something else"],
    message: "Message",
    /** The label of the hidden field that only automated senders fill in. */
    hiddenField: "Website",
    send: "Send message",
    sending: "Sending…",
    privacy: "We use what you send only to reply to you.",
    privacyLink: "Privacy Policy",
    /**
     * Under the Send button while reCAPTCHA is on, in place of Google's floating badge (Google requires one or the
     * other). {privacy} and {terms} become links to Google's pages, which open in a new tab.
     */
    recaptcha: "This site is protected by reCAPTCHA and the {privacy} and {terms} apply.",
    recaptchaPrivacy: "Google Privacy Policy",
    recaptchaTerms: "Google Terms of Service",
  },

  sent: {
    heading: "Thank you, {name}.",
    body: "Your message is on its way to the Community Hub team. We will reply to {email}.",
    again: "Send another message",
  },

  notSent: {
    busyHeading: "Several messages were sent from here in the last few minutes.",
    heading: "We couldn’t send your message from the website.",
    body: "Your message is still below. Send it to {address} from your own email:",
    gmail: "Open in Gmail",
    mailApp: "Open your email app",
    copyMessage: "Copy message",
    messageCopied: "Copied",
    /** Read aloud when the message has been copied. */
    messageCopiedAnnouncement: "Message copied",
  },
};
