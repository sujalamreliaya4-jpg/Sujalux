import Image from "next/image";
import { FooterBanner } from "@/components/designer-word";
import { LiquidBackground } from "@/components/liquid-background";
import { TextWords } from "@/components/shared";
import { portfolio } from "@/lib/portfolio";

export function ContactFooter() {
  return (
    <>
      <section className="social-strip" aria-label="Get in touch">
        <div>
          <h2 data-text-reveal>
            <TextWords>GET IN TOUCH</TextWords>
          </h2>
          <p>
            Send an email or book a free session, and I&apos;ll get back to you
            asap.
          </p>
        </div>
        <div className="social-links">
          {portfolio.socialLinks.map((social) => {
            const content = (
              <>
                <Image
                  src={`/assets/${social.icon}`}
                  width={social.width}
                  height={24}
                  alt=""
                />
                <span>{social.label}</span>
              </>
            );
            return social.href ? (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
              >
                {content}
              </a>
            ) : (
              <button
                key={social.label}
                type="button"
                disabled
                title={`${social.label} profile link is not supplied yet`}
              >
                {content}
              </button>
            );
          })}
        </div>
      </section>
      <footer className="footer grid-paper" id="contact">
        <LiquidBackground />
        <FooterBanner />
        <div className="footer-content">
          <div>
            <p className="eyebrow">CONTACT</p>
            <h2 data-text-reveal>
              <TextWords>
                Let’s Build Hiring<span className="footer-headline-line">That Actually Works.</span>
              </TextWords>
            </h2>
          </div>
          <div className="footer-email">
            <div className="footer-email-intro">
              <a href={`mailto:${portfolio.email}`}>
                {portfolio.email}
                <Image
                  src="/assets/footer-arrow.svg"
                  width={28}
                  height={28}
                  alt=""
                />
              </a>
              <p>
                care about design, hiring, and products that ship? you know where
                to find me.
              </p>
            </div>
            <nav className="footer-navigation" aria-label="Footer navigation">
              {portfolio.footerLinks.map((link) => link.href ? (
                <a key={link.label} href={link.href}>{link.label}</a>
              ) : (
                <button key={link.label} type="button" disabled title={`${link.label} link is not supplied yet`}>
                  {link.label}
                </button>
              ))}
            </nav>
          </div>
        </div>
        <div className="footer-bottom">
          <p>All Rights reserved © 2026</p>
          <p>
            Design &amp; Developed by <span>Sujal Amreliya</span>
          </p>
        </div>
      </footer>
    </>
  );
}
