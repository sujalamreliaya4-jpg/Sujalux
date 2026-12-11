import Image from "next/image";
import Link from "next/link";
import { ContactFooter } from "@/components/contact-footer";
import { Header } from "@/components/header";
import { SkillStrips, ScrollEffects } from "@/components/effects";
import { Badge, Divider, SectionHeading, TextWords } from "@/components/shared";
import { BookingCalendar } from "@/components/booking-calendar";
import { MascotJourney } from "@/components/mascot-journey";
import { DesignerWord } from "@/components/designer-word";
import { LiquidBackground } from "@/components/liquid-background";
import { expertise, portfolio, processSteps } from "@/lib/portfolio";

export default function Home() {
  return (
    <main id="main" className="portfolio">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: portfolio.name,
            jobTitle: "UI/UX & Product Designer",
            email: `mailto:${portfolio.email}`,
            url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
          }).replace(/</g, "\\u003c"),
        }}
      />
      <ScrollEffects />
      <section
        className="hero grid-paper"
        id="home"
        aria-labelledby="hero-title"
      >
        <LiquidBackground />
        <div className="grid-squares" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <span key={index} hidden={index === 2} />
          ))}
        </div>
        <Header />
        <div className="hero-marks" aria-hidden="true">
          <Image
            src="/assets/hero-mark-one.svg"
            width={21}
            height={31}
            alt=""
          />
          <Image src="/assets/hero-mark-two.svg" width={6} height={23} alt="" />
          <Image
            src="/assets/hero-mark-three.svg"
            width={27}
            height={8}
            alt=""
          />
        </div>
        <h1 id="hero-title" data-text-reveal>
          <TextWords>
            Empathetic designer who <span className="hero-highlight">crafts</span> Intuitive experiences
          </TextWords>
        </h1>
        <div className="hero-subtitle">
          <span>by decoding human</span>
          <span>behaviour and need</span>
        </div>
        <p className="hero-name">
          Hi I am
          <br />
          <strong>
            <span>Sujal</span> Amreliya!
          </strong>
        </p>
        <img
          className="hero-arrow"
          src="/assets/hand-drawn-arrow.svg"
          width="127"
          height="546"
          alt=""
        />
        <p className="hero-current">
          Currently designing
          <br />
          experiences at <strong>@Varni Jewels</strong>
        </p>
        <p className="hero-est">EST 2023</p>
        <DesignerWord />
        <div className="portrait">
          <Image
            src="/assets/sujal-portrait.png"
            alt="Illustrated portrait of Sujal holding a laptop"
            width={1024}
            height={1536}
            preload
            sizes="(max-width: 767px) 572px, 859px"
          />
        </div>
      </section>
      <SkillStrips />
      <section className="intro shell" aria-labelledby="intro-title">
        <MascotJourney />
        <div>
          <h2 id="intro-title" data-text-reveal>
            <TextWords>
              What do I <span className="intro-emphasis">really do?</span>
            </TextWords>
          </h2>
          <p className="intro-statement" data-scroll-text>
            <TextWords>
              I turn your ideas into digital experiences that are easy to use and
              true to your brand. I combine thoughtful UX, clean interfaces, and
              subtle motion to make every interaction feel natural. From our first
              conversation to the final detail, you work directly with me, keeping
              the process clear, personal, and focused on your goals.
            </TextWords>
          </p>
        </div>
        <Divider />
      </section>
      <section className="work shell" id="work" aria-labelledby="work-title">
        <SectionHeading
          id="work-title"
          label="OUR SELECTED WORK"
          title="Work A Selection of recent Projects."
          description="Explore a collection of high-quality, innovative designs crafted to elevate brands and captivate audiences."
        />
        {/* shortcut: project detail destinations are not supplied, link these previews when provided. */}
        <div
          className="project-grid"
          aria-label="Selected project previews"
        >
          {[
            ["826:1694", "contact-owner", "Contact Owner app case study with a phone interface for reaching a vehicle owner."],
            ["49:781", "wellflex", "WellFlex health app with workout, heart rate and calorie tracking screens."],
            ["49:782", "divinex", "DIVINEX astrology app with horoscope and tarot reading screens."],
            ["828:1699", "varni-jewels", "Varni Jewels shopping app with jewellery browsing and product details."],
          ].map(([id, artwork, alt], index) => (
            <div key={id} data-reveal data-figma-node={id}>
              <Image
                src={`/assets/selected-work/${artwork}.png`}
                alt={alt}
                fill
                className="project-artwork"
                sizes={index === 0 || index === 3
                  ? "(max-width: 767px) calc(100vw - 44px), (max-width: 1439px) calc(66.667vw - 88px), 872px"
                  : "(max-width: 767px) calc(100vw - 44px), (max-width: 1439px) calc(33.333vw - 56px), 424px"}
              />
            </div>
          ))}
        </div>
        <div className="process" aria-labelledby="process-title">
          <h3 id="process-title"><Link href="/our-work">MORE WORK</Link></h3>
          <ol>
            {["VARIATION JEWELS", "MOISNY STOR", "METUSK DESIGN", "UPCOMING -"].map((title, index) => (
              <li key={title} data-reveal tabIndex={0} aria-labelledby={`process-step-${index + 1}`} aria-describedby={`process-description-${index + 1}`}>
                <h4 id={`process-step-${index + 1}`}>
                  <span>{index + 1} ]</span>
                  {title}
                </h4>
                <p id={`process-description-${index + 1}`}>{processSteps[index].description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="about grid-paper" id="about" aria-label="Know Sujal">
        <Divider className="boundary-top" />
        <Badge>KNOW ME</Badge>
        <div className="grid-squares" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="about-content">
          <div className="photo-stack">
            <Image
              src="/assets/about-back.jpg"
              width={245}
              height={293}
              sizes="(max-width: 767px) 200px, 245px"
              alt=""
            />
            <Image
              src="/assets/about-middle.jpg"
              width={245}
              height={293}
              sizes="(max-width: 767px) 200px, 245px"
              alt=""
            />
            <Image
              src="/assets/about-front.jpg"
              width={245}
              height={293}
              sizes="(max-width: 767px) 200px, 245px"
              alt="Sujal relaxing outdoors"
            />
          </div>
          <div className="about-copy">
            <p data-scroll-text>
              <TextWords>
                <strong>Hi, I’m Sujal</strong>, a UI/UX Designer | Product
                Designer with <strong>4+ years</strong> of experience creating
                clean, user-friendly, and meaningful digital experiences. I enjoy
                solving design problems, learning new technologies, and turning
                ideas into simple, intuitive interfaces.
              </TextWords>
            </p>
            <p data-scroll-text>
              <TextWords>
                I’m always looking for opportunities to grow, improve my skills,
                and build products that make a real impact.
              </TextWords>
            </p>
            <p data-scroll-text>
              <TextWords>
                Outside of design, I love traveling, listening to music, and
                cooking. These hobbies keep me inspired, creative, and always
                curious to explore new ideas.
              </TextWords>
            </p>
            <Link href="/know-me" className="about-button">
              More About me{" "}
              <span>
                <Image
                  src="/assets/arrow-black.svg"
                  width={28}
                  height={28}
                  alt=""
                />
              </span>
            </Link>
          </div>
        </div>
        <Divider className="boundary-bottom" />
      </section>
      <section
        className="expertise shell"
        id="expertise"
        aria-labelledby="expertise-title"
      >
        <SectionHeading
          id="expertise-title"
          label={
            <>
              THE MAGIC I CREATE [{" "}
              <span className="text-brand-blue">WHAT WE DO</span> ]
            </>
          }
          title="My Expertises & Super Power"
          description="From crafting seamless digital journeys to shipping brands that stick, these are the skill i use to turn ideas into impactful Experience"
        />
        <div className="expertise-grid">
          {expertise.map((item) => (
            <article
              key={item.name}
              className={`expertise-card ${item.className}`}
              data-reveal
            >
              <div className="expertise-card-heading">
                <div>
                  <Image
                    src={`/assets/${item.icon}`}
                    width={item.className === "expertise-visual" ? 32 : 28}
                    height={item.className === "expertise-visual" ? 32 : 28}
                    alt=""
                  />
                  <h3>{item.name}</h3>
                </div>
                <Image
                  className="expertise-chevron"
                  src="/assets/chevron.svg"
                  width={25}
                  height={25}
                  alt=""
                />
              </div>
              <p>{item.description}</p>
              {item.artwork && (
                <div className="expertise-artwork" aria-hidden="true" />
              )}
            </article>
          ))}
        </div>
      </section>
      <section
        className="booking grid-paper"
        id="booking"
        aria-labelledby="booking-title"
      >
        <Divider className="boundary-top" />
        <div className="booking-container" data-reveal>
          <BookingCalendar />
        </div>
        <Divider className="boundary-bottom" />
      </section>
      <section className="testimonials" aria-labelledby="testimonials-title">
        <div className="section-heading">
          <Badge>WHAT PEPOLE SAY!</Badge>
          <h2 id="testimonials-title" data-text-reveal>
            <TextWords>Working with me</TextWords>
          </h2>
        </div>
      </section>
      <ContactFooter />
    </main>
  );
}
