import type { Metadata } from "next";
import Image from "next/image";
import { Header } from "@/components/header";
import { ContactFooter } from "@/components/contact-footer";
import { ScrollEffects } from "@/components/effects";
import { KnowMePhotos } from "@/components/know-me-photos";
import { LiquidBackground } from "@/components/liquid-background";
import { PrincipleIcon } from "@/components/principle-icon";
import { Badge, Divider, SectionHeading, TextWords } from "@/components/shared";
import { processSteps } from "@/lib/portfolio";
import "./know-me.css";

export const metadata: Metadata = {
  title: "Know Me — Sujal Amreliya",
  description: "Meet Sujal Amreliya, a UI/UX and product designer creating clear, thoughtful digital experiences. Explore my approach and design process.",
  alternates: { canonical: "/know-me" },
  openGraph: { title: "Know Me — Sujal Amreliya", url: "/know-me" },
};

const tools = [
  ["Figma", "figma"], ["Framer", "framer"], ["HTML", "html"],
  ["Photoshop", "photoshop"], ["Adobe xd", "xd"], ["Dribble", "dribbble"], ["Behance", "behance"],
];
const stats = [[4, "YEARS IN DESIGN"], [12, "PRODUCT SHIPPED"], [10, "HAPPY CUSTOMR"], [19, "HAPPY CUSTOMR"]] as const;
const principles = [
  ["Frame it Before you Flame It", "discover"],
  ["Low-Fi, High Impact", "wireframe"],
  ["Designed for Huamans, Built for Devs", "design"],
  ["Ship. Learn. Evole.", "ship"],
] as const;

export default function KnowMe() {
  return (
    <main id="main" className="portfolio know-me">
      <ScrollEffects />
      <section className="know-hero grid-paper" aria-labelledby="know-title">
        <LiquidBackground />
        <div className="know-grid-squares grid-squares" aria-hidden="true">{Array.from({ length: 7 }, (_, index) => <span key={index} />)}</div>
        <Header page="know-me" />
        <div className="know-hero-marks" aria-hidden="true">
          <img src="/assets/know-me/mark-one.svg" alt="" />
          <img src="/assets/know-me/mark-two.svg" alt="" />
        </div>
        <h1 id="know-title" data-text-reveal><TextWords>Hi Sujal Amreliya <span>- Product Designer</span></TextWords></h1>
        <div className="know-introduction">
          <KnowMePhotos />
          <div className="know-bio">
            <Image src="/assets/know-me/presence-dot.svg" width={22} height={22} alt="" />
            <p><strong>Hi</strong>, <strong>I&apos;m Sujal</strong>, a UI/UX Designer | Product Designer with <strong>4+ years</strong> of experience creating clean, user-friendly, and meaningful digital experiences. I enjoy solving design problems, learning new technologies, and turning ideas into simple, intuitive interfaces.</p>
            <p>I&apos;m always looking for opportunities to grow, improve my skills, and build products that make a real impact.</p>
            <p>Outside of design, I love traveling, listening to music, and cooking. These hobbies keep me inspired, creative, and always curious to explore new ideas.</p>
          </div>
        </div>
      </section>
      <ul className="know-tools" aria-label="Design tools">{tools.map(([label, icon]) => <li key={icon}><Image src={`/assets/know-me/tool-${icon}.svg`} width={29} height={29} alt="" />{label}</li>)}</ul>
      <section className="know-stats" aria-label="Design experience">{stats.map(([value, label]) => <div key={value} data-reveal><p><span className="sr-only">{value}+</span><span data-count={value} aria-hidden="true">{value}+</span></p><span>{label}</span></div>)}</section>
      <div className="know-divider know-stats-divider"><Divider /></div>
      <section className="know-work" aria-labelledby="know-work-title">
        <SectionHeading label="HOW I WORK" title="How i Design With Purpose" description="Curious, thoughtful, and always user-first." id="know-work-title" />
        <ol className="know-principles">{principles.map(([title, icon], index) => <li key={icon} data-reveal><div><PrincipleIcon icon={icon} /><span>{index + 1}</span></div><h3>{title}</h3></li>)}</ol>
      </section>
      <section className="know-bts grid-paper" aria-labelledby="know-bts-title">
        <LiquidBackground />
        <Divider className="boundary-top" />
        <div className="section-heading"><Badge>Designer BTS &amp; Insta</Badge><h2 id="know-bts-title" data-text-reveal><TextWords>Crafting meaningful experiences inspired by</TextWords><br /><TextWords>life&apos;s flavors, frames, and journeys.</TextWords></h2></div>
        {/* shortcut: Figma supplies reel previews; replace these posters when the source videos are provided. */}
        <div className="know-reels" aria-label="Behind the scenes previews">{[1, 2, 3, 4].map((index) => <figure key={index} data-reveal><Image src={`/assets/know-me/bts-${index}.png`} width={297} height={418} sizes="(max-width: 767px) 44vw, 297px" alt={index === 2 ? "Project Intro — Episode 02" : index === 3 ? "Why did you choose UI/UX Designer?" : ""} /></figure>)}</div>
        <Divider className="boundary-bottom" />
      </section>
      <section className="know-approach" aria-labelledby="know-approach-title">
        <div className="know-approach-art" data-reveal><Image src="/assets/know-me/approach.png" width={1086} height={1448} sizes="(max-width: 767px) 90vw, 468px" alt="Sujal thinking through a design idea" /></div>
        <div className="know-approach-copy"><p className="know-approach-label"><Image src="/assets/know-me/approach-dot.svg" width={22} height={22} alt="" />APPROACH</p><h2 id="know-approach-title" data-text-reveal><TextWords>Quiet design. Clear purpose. Strong presence.</TextWords></h2><p className="know-approach-description" data-reveal>I don’t design just to make things look good — I design to make brands feel clear, intentional, and impossible to overlook. Every decision, from structure and typography to interaction and flow, has a purpose behind it. I take the time to understand what a brand stands for, what its audience needs to feel, and what action the experience should inspire. The result is design that doesn’t simply represent the brand — it moves it forward.</p></div>
      </section>
      <div className="know-divider know-approach-divider"><Divider /></div>
      <section className="know-engagement shell" aria-labelledby="know-engagement-title">
        <div className="section-heading"><Badge>HOW AN ENEGEMENT RUNS</Badge><h2 id="know-engagement-title" data-text-reveal><TextWords>Four steps. One clear direction.</TextWords></h2></div>
        <ol className="know-engagement-list">{processSteps.map((step, index) => <li key={step.title} data-reveal><h3><span>{index + 1} ]</span>{step.title}</h3><p>{step.description}</p></li>)}</ol>
      </section>
      <ContactFooter />
    </main>
  );
}
