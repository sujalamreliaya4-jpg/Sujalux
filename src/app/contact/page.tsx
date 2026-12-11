import type { Metadata } from "next";
import Image from "next/image";
import { Kaisei_HarunoUmi } from "next/font/google";
import { Header } from "@/components/header";
import { ContactFooter } from "@/components/contact-footer";
import { BookingCalendar } from "@/components/booking-calendar";
import { ContactForm } from "@/components/contact-form";
import { ScrollEffects } from "@/components/effects";
import { Divider, TextWords } from "@/components/shared";
import "./contact.css";

const sendFont = Kaisei_HarunoUmi({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-contact-send",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Contact — Sujal Amreliya",
  description: "Have a project in mind? Get in touch with Sujal Amreliya or arrange a free 30-minute design consultation.",
  alternates: { canonical: "/contact" },
  openGraph: { title: "Contact — Sujal Amreliya", url: "/contact" },
};

export default function Contact() {
  return (
    <main id="main" className={`portfolio contact-page ${sendFont.variable}`}>
      <ScrollEffects />
      <section className="contact-hero grid-paper" aria-labelledby="contact-title">
        <div className="grid-squares" aria-hidden="true">{Array.from({ length: 6 }, (_, index) => <span key={index} />)}</div>
        <Header page="contact" />
        <div className="contact-hero-marks" aria-hidden="true">
          <img src="/assets/know-me/mark-one.svg" alt="" />
          <img src="/assets/know-me/mark-two.svg" alt="" />
        </div>
        <div className="contact-portrait">
          <Image src="/assets/loading-chair-avatar.png" width={1024} height={1536} sizes="(max-width: 767px) 262px, 401px" alt="Sujal sitting in a chair with a laptop" preload />
        </div>
        <div className="contact-copy">
          <p className="contact-eyebrow"><Image src="/assets/know-me/approach-dot.svg" width={22} height={22} alt="" />CONTACT</p>
          <h1 id="contact-title" data-text-reveal><TextWords>Let’s Talk About The <span>Brand</span></TextWords><img className="contact-title-mark" src="/assets/contact/title-mark.svg" alt="" /></h1>
          <p className="contact-description">Let’s make something great together. Send me a message or book a call at a time that works for you — simple as that.</p>
        </div>
      </section>
      <section className="contact-booking" aria-labelledby="contact-call-title">
        <h2 className="contact-section-label" id="contact-call-title">OR BOOK A CALL</h2>
        <BookingCalendar earliestDate="2026-09-19" />
      </section>
      <div className="contact-divider"><Divider /></div>
      <section className="contact-form-section" aria-labelledby="contact-write-title"><ContactForm /></section>
      <ContactFooter />
    </main>
  );
}
