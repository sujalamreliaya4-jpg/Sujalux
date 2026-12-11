# Sujal Work

Home, Know Me and Contact pages built from the supplied Sujal Work Figma file using Next.js App Router, TypeScript, Tailwind CSS and Motion. Desktop compositions stay centered at 1440px, including on 1920px screens. Grid backgrounds and the decorative DESIGNER lettering extend across the full viewport.

## Local development

Use Node.js 24.

```sh
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000). The preview updates when source files change.

```sh
npm run typecheck
npm test
npm run test:e2e
npm run build
```

Browser checks use installed Google Chrome on macOS and Playwright Chromium elsewhere. On other platforms, first run `npx playwright install chromium`. `PLAYWRIGHT_CHANNEL` can select a different installed browser. Screenshots and alignment measurements are written to `qa/screenshots/`.

## Design references

- [Desktop Home, frame 1:6](https://www.figma.com/design/w5B0szTS1YYXTgugprBxSp/Sujal-Work?node-id=1-6): 1440 × 7252.
- [Mobile Home, frame 433:5083](https://www.figma.com/design/w5B0szTS1YYXTgugprBxSp/Sujal-Work?node-id=433-5083): 430 × 5129.
- [Contact, frame 435:5087](https://www.figma.com/design/w5B0szTS1YYXTgugprBxSp/Sujal-Work?node-id=435-5087): 1440 × 3104. Hire Me opens `/contact` from every page. The hero reuses the exact chair portrait asset; the form uses the reference's Kaisei HarunoUmi for Send.
- Original portrait, photographs, logo, icons and decorative SVG exports live in `public/assets/`. Figma screenshots are QA references only; no complete section is rendered as a background image.
- Fonts use `next/font`: Manrope, Cal Sans, Khula and Konkhmer Sleokchher. Home and Know Me share the same header and footer styles; navigation and Hire Me use Manrope. The supplied logo is an exact SVG export. The footer uses Georgia, matching the design.
- The three orange-and-black hero marks pop upward and tilt in a staggered 3.2-second loop, with a pause between bursts. Reduced-motion keeps them still.
- The Home hero and Know Me hero/BTS sections share a liquid grid effect: the horizontal/vertical lines and filled squares bend together with the cursor on a full-width canvas. They settle back into the original grid; foreground text, images and controls stay in place. Rendering pauses when settled, offscreen or in hidden tabs; touch, reduced-motion and no-JavaScript visitors retain the static grid.
- The skill strips use the inspected 8-second linear transitions. Text motion follows thedesignshop.studio: headings reveal upward from a blurred word mask (1.1 seconds, 0.12-second stagger); intro and About paragraphs brighten word by word with scroll, from 20% to full opacity between 85% and 45% of the viewport. Reduced-motion disables these effects and moving strips; text remains readable without JavaScript.
- On desktop, each DESIGNER letter fills upward with soft black (`#202020`) on hover and clears on exit, using the reference's 0.45-second easing. Native font measurements preserve the full-width lettering. Touch devices keep the static lettering; reduced-motion removes the fill transition.
- The original pixel mascot follows the requested 12-second jump, walk/run, midpoint turn, return and landing sequence. Its route follows the actual divider dimensions; it pauses offscreen and stays at its starting position with reduced motion enabled. The sequence lives in `src/components/mascot-journey.tsx`.
- Layout checks cover 1920, 1440, 1280, 1024, 768, 430, 390, 375 and 320px.

## Content to connect

The supplied design has four empty project slots, two empty expertise artwork slots and an empty testimonials area. These spaces intentionally remain empty. Add real content and project destinations once supplied; no stock assets or invented testimonials are included.

Set the resume and social profile URLs in `src/lib/portfolio.ts`. Unconfigured links are disabled, rather than pointing to an unrelated profile. The Know Me navigation and More About me link open `/know-me`. Its BTS cards show the supplied Figma poster previews; playable video sources have not been supplied.

The Our Work navigation, Home’s More Work link and footer’s Case Studies link open `/our-work`. This page follows Figma frame `387:5918`, with its heading, four full-width artwork slots and shared Home header/footer. Project content and detail destinations will be supplied later; the empty cards preserve the reference and do not link to invented case studies.

The mobile reference ends after Expertise. Booking, testimonials, social links and footer currently adapt the desktop design; those mobile decisions are provisional.

The booking widget is labelled **Calendar preview**. Month navigation, date selection and example time selection work locally. It does not make reservations, fetch availability, send email or claim confirmation. Its September 2026 starting month follows the Figma reference. There are sixteen consecutive 30-minute example slots from 9 AM to 5 PM (Asia/Kolkata). The time zone dropdown lists the browser’s supported IANA time zones plus Asia/Kolkata and UTC. Slots convert to the selected zone using the selected date’s daylight saving rules, with local dates shown when they differ; calendar dates remain in Asia/Kolkata. The email action opens a draft with the selected appointment and time zone without sending it.

Copy `.env.example` to `.env.local` when configuring the site. `NEXT_PUBLIC_CALCOM_URL` accepts an HTTPS `cal.com` booking URL and opens the actual scheduling flow in a new tab; real availability and timezone handling then belong to Cal.com. This integration must be checked with the configured account.

The Contact form validates its four required fields and opens an encoded email draft containing the enquiry. It preserves entered values and provides a draft link if the email app does not open. Without JavaScript it uses a native mailto form. There is no server email delivery or enquiry database; messages are sent by the visitor from their email app.

## Production preparation

Set `NEXT_PUBLIC_SITE_URL` to the real origin before building for Vercel. Metadata, Open Graph image, canonical URL, robots and sitemap are included. No production domain has been assumed, and nothing has been deployed or pushed to GitHub.

The original light-gray text and small process copy are retained for visual fidelity; a full contrast audit and real-device testing are still needed before launch. Georgia rendering can vary across operating systems.
