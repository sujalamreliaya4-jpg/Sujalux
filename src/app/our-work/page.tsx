import type { Metadata } from "next";
import { Header } from "@/components/header";
import { ContactFooter } from "@/components/contact-footer";
import { ScrollEffects } from "@/components/effects";
import { Badge, TextWords } from "@/components/shared";
import "./our-work.css";

export const metadata: Metadata = {
  title: "Our Work — Sujal Amreliya",
  description: "Explore selected UI/UX, product and website design work by Sujal Amreliya.",
  alternates: { canonical: "/our-work" },
  openGraph: { title: "Our Work — Sujal Amreliya", url: "/our-work" },
};

export default function OurWork() {
  return (
    <main id="main" className="portfolio our-work-page">
      <ScrollEffects />
      <section className="our-work-hero" aria-labelledby="our-work-title">
        <Header page="our-work" />
        <Badge dotSrc="/assets/our-work/selected-dot.svg">OUR SELECTED WORK</Badge>
        <h1 id="our-work-title" data-text-reveal>
          <TextWords>Great design feels effortless when it <span className="our-work-title-accent">works perfectly.</span></TextWords>
        </h1>
      </section>
      <section className="our-work-projects" aria-label="Selected projects">
        {/* shortcut: Figma supplies four empty artwork slots; add project content and detail destinations when provided. */}
        {["403:1020", "408:1022", "444:5319", "444:5320"].map((nodeId) => (
          <div key={nodeId} className="our-work-card" data-figma-node={nodeId} data-reveal aria-hidden="true" />
        ))}
      </section>
      <ContactFooter />
    </main>
  );
}
