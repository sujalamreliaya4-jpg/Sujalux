"use client";

import { useState, type FormEvent } from "react";
import { portfolio } from "@/lib/portfolio";

export function ContactForm() {
  const [draftUrl, setDraftUrl] = useState<string | null>(null);
  const prepareEmail = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name")).trim();
    const business = String(data.get("business")).trim();
    const email = String(data.get("email")).trim();
    const message = String(data.get("message")).trim();
    if (!message) {
      const field = form.elements.namedItem("message") as HTMLTextAreaElement;
      field.setCustomValidity("Please describe what you need.");
      field.reportValidity();
      return;
    }
    const subject = encodeURIComponent(`Project enquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nBusiness: ${business}\nEmail: ${email}\n\n${message}`);
    const url = `mailto:${portfolio.email}?subject=${subject}&body=${body}`;
    setDraftUrl(url);
    window.location.assign(url);
  };

  return (
    <form className="contact-form" action={`mailto:${portfolio.email}`} method="post" encType="text/plain" onSubmit={prepareEmail}>
      <h2 className="contact-section-label" id="contact-write-title">WRITE TO ME</h2>
      <div className="contact-fields">
        <div className="contact-field">
          <label htmlFor="contact-name">NAME*</label>
          <input id="contact-name" name="name" autoComplete="name" required maxLength={100} pattern={".*\\S.*"} title="Please enter your name." />
        </div>
        <div className="contact-field">
          <label htmlFor="contact-business">BUSINESS NAME*</label>
          <input id="contact-business" name="business" autoComplete="organization" required maxLength={100} pattern={".*\\S.*"} title="Please enter your business name." />
        </div>
        <div className="contact-field">
          <label htmlFor="contact-email">EMAIL*</label>
          <input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} />
        </div>
        <div className="contact-field">
          <label htmlFor="contact-message">WHAT DO YOU NEED? TWO OR THREE SENTENCES IS PLENTY.*</label>
          <textarea id="contact-message" name="message" required maxLength={2000} onInput={(event) => event.currentTarget.setCustomValidity("")} />
        </div>
      </div>
      <button className="contact-send" type="submit">SEND</button>
      {draftUrl && <p className="contact-form-status" role="status">Your email draft is ready. <a href={draftUrl}>Open it in your email app</a> to send your message.</p>}
    </form>
  );
}
