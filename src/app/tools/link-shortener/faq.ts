// Shared FAQ copy for the Link Shortener. Imported by both page.tsx (visible accordion) and
// layout.tsx (FAQPage JSON-LD) so the two never drift — mirrors the quiz-maker ./faq pattern.

export const LINK_FAQS: { q: string; a: string }[] = [
  {
    q: "Is the ToolOut link shortener free?",
    a: "Yes. Creating short links is completely free with a ToolOut account. There are no limits on clicks and no credit card required.",
  },
  {
    q: "Why do I need to sign in to create a link?",
    a: "A short link redirects visitors anywhere on the web, so each one has to be tied to an account. Requiring a free sign-in keeps the service accountable and spam-free, which protects everyone who clicks a toolout.online/s/ link.",
  },
  {
    q: "Can I choose my own custom alias?",
    a: "Yes. You can set a custom alias like toolout.online/s/my-brand (3–32 letters, numbers, or hyphens). If it is already taken or reserved, pick another. Leave it blank and we generate a short random code for you.",
  },
  {
    q: "Do short links expire?",
    a: "No. Your links keep working until you delete them. You can remove any link from the Your links list at any time, and it stops resolving immediately.",
  },
  {
    q: "Can I get a QR code for my short link?",
    a: "Yes. Every link you create comes with a downloadable QR code, so you can drop it on a poster, slide, or product label and let people scan straight through to your destination.",
  },
  {
    q: "What can I shorten?",
    a: "Any public http:// or https:// web address. You cannot shorten another ToolOut short link, and links are rate-limited per account to prevent abuse.",
  },
];
