"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { calendarDays, consultationSlots } from "@/lib/calendar";
import { portfolio } from "@/lib/portfolio";

const configuredBookingUrl = process.env.NEXT_PUBLIC_CALCOM_URL;
const calUrl = configuredBookingUrl?.startsWith("https://cal.com/")
  ? configuredBookingUrl
  : undefined;

export function BookingCalendar({ earliestDate }: { earliestDate?: string }) {
  // shortcut: calendar interactions are a design preview; connect Cal.com for real availability.
  const [month, setMonth] = useState(new Date(Date.UTC(2026, 8, 1)));
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [timeZone, setTimeZone] = useState("Asia/Kolkata");
  const [timeZones, setTimeZones] = useState(["Asia/Kolkata", "UTC"]);
  const [timeZoneOpen, setTimeZoneOpen] = useState(false);
  const timeZoneRef = useRef<HTMLDivElement>(null);
  const timeZoneButtonRef = useRef<HTMLButtonElement>(null);
  const timeZoneListRef = useRef<HTMLSelectElement>(null);
  const timeZoneListId = useId();
  const closeTimeZones = () => {
    setTimeZoneOpen(false);
    timeZoneButtonRef.current?.focus({ preventScroll: true });
  };
  useEffect(() => {
    setTimeZones(Array.from(new Set([
      "Asia/Kolkata", "UTC", ...Intl.supportedValuesOf("timeZone"),
    ])).sort());
  }, []);
  useEffect(() => {
    if (!timeZoneOpen) return;
    timeZoneListRef.current?.focus({ preventScroll: true });
    const closeOutside = (event: PointerEvent) => {
      if (!timeZoneRef.current?.contains(event.target as Node)) setTimeZoneOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [timeZoneOpen]);
  const timeSlots = consultationSlots(selectedDate || month.toISOString().slice(0, 10), timeZone);
  const selectedSlot = timeSlots.find((slot) => slot.id === selectedTime);
  const consultationEmail = `mailto:${portfolio.email}?subject=Free%2030-minute%20consultation` + (
    selectedSlot ? `&body=${encodeURIComponent(
      `Calendar date (Asia/Kolkata): ${selectedDate}\nTime: ${selectedSlot.label}\nLocal date: ${selectedSlot.dateLabel || selectedDate}\nTime zone: ${timeZone}`,
    )}` : ""
  );
  const monthLabel = month.toLocaleDateString("en-US", {
    month: "long",
    timeZone: "UTC",
  });
  const moveMonth = (direction: number) => {
    setMonth(
      new Date(
        Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + direction, 1),
      ),
    );
    setSelectedDate("");
    setSelectedTime("");
  };

  return (
    <>
      <div className="booking-widget" aria-describedby="booking-preview-note">
        <div className="booking-intro booking-panel">
          <div className="booking-brand">
            <Image
              src="/assets/sujal-logo.svg"
              width={71}
              height={35}
              alt="Sujal"
            />
            <p>Sujal Amreliya</p>
          </div>
          <h2 id="booking-title">
            Book a 30 Minute
            <br />
            consultation For Free
          </h2>
          <div className="booking-description">
            <p>
              Have a UX challenge, a product idea, or a design problem you’re
              trying to solve?
            </p>
            <p>
              Book a free 30-minute conversation with me. We can explore your
              challenge together, uncover opportunities, and discuss practical
              design approaches that can create a better experience for your
              users.
            </p>
          </div>
          <img
            className="booking-line"
            src="/assets/divider.svg"
            width="252"
            height="1"
            alt=""
          />
          <ul className="booking-facts">
            {[
              ["tick-square.svg", "Awaiting Confirmation"],
              ["timer.svg", "30m Call Consultation"],
              ["video.svg", "Normal Call / Zoom Meeting"],
            ].map(([icon, label]) => (
              <li key={label}>
                <Image src={`/assets/${icon}`} width={16} height={16} alt="" />
                {label}
              </li>
            ))}
          </ul>
          <img
            className="booking-line"
            src="/assets/divider.svg"
            width="252"
            height="1"
            alt=""
          />
          <div
            className="booking-timezone"
            ref={timeZoneRef}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setTimeZoneOpen(false);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                closeTimeZones();
              }
            }}
          >
            <Image src="/assets/globe.svg" width={16} height={16} alt="" />
            <button
              className="time-zone-toggle"
              type="button"
              ref={timeZoneButtonRef}
              aria-label="Time zone"
              aria-haspopup="listbox"
              aria-expanded={timeZoneOpen}
              aria-controls={timeZoneListId}
              onClick={() => setTimeZoneOpen(!timeZoneOpen)}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  event.preventDefault();
                  setTimeZoneOpen(true);
                }
              }}
            >
              {timeZone.replaceAll("_", " ")}
            </button>
            <Image
              src="/assets/chevron-down.svg"
              width={16}
              height={16}
              alt=""
            />
            {timeZoneOpen && <select
              className="time-zone-list"
              id={timeZoneListId}
              ref={timeZoneListRef}
              size={7}
              aria-label="Time zones"
              value={timeZone}
              data-lenis-prevent
              onChange={(event) => setTimeZone(event.target.value)}
              onClick={closeTimeZones}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  closeTimeZones();
                }
              }}
            >
              {timeZones.map((zone) => <option key={zone} value={zone}>{zone.replaceAll("_", " ")}</option>)}
            </select>}
          </div>
        </div>
        <div className="calendar booking-panel">
          <div className="calendar-toolbar">
            <h3 aria-live="polite">
              {monthLabel.toUpperCase()} - <span>{month.getUTCFullYear()}</span>
            </h3>
            <div>
              <button
                type="button"
                onClick={() => moveMonth(-1)}
                aria-label="Previous month"
              >
                <Image
                  src="/assets/calendar-prev.svg"
                  width={25}
                  height={25}
                  alt=""
                />
              </button>
              <button
                type="button"
                onClick={() => moveMonth(1)}
                aria-label="Next month"
              >
                <Image
                  src="/assets/calendar-next.svg"
                  width={25}
                  height={25}
                  alt=""
                />
              </button>
            </div>
          </div>
          <div className="calendar-weekdays" aria-hidden="true">
            {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>
          <div
            className="calendar-days"
            aria-label={`Preview dates for ${monthLabel} ${month.getUTCFullYear()}`}
          >
            {calendarDays(month.getUTCFullYear(), month.getUTCMonth()).map(
              (day) => (
                <button
                  type="button"
                  key={day.date}
                  disabled={!day.inMonth || (earliestDate !== undefined && day.date < earliestDate)}
                  className={selectedDate === day.date ? "is-selected" : ""}
                  aria-label={new Date(
                    day.date + "T00:00:00Z",
                  ).toLocaleDateString("en-US", {
                    dateStyle: "full",
                    timeZone: "UTC",
                  })}
                  aria-pressed={selectedDate === day.date}
                  onClick={() => {
                    setSelectedDate(day.date);
                    setSelectedTime("");
                  }}
                >
                  {day.day}
                </button>
              ),
            )}
          </div>
        </div>
        <div className="booking-times booking-panel">
          <div className="time-options" aria-label="Example consultation times" data-lenis-prevent>
            {timeSlots.map((slot) => (
              <button
                className={selectedTime === slot.id ? "is-selected" : ""}
                type="button"
                key={slot.id}
                aria-pressed={selectedTime === slot.id}
                onClick={() => setSelectedTime(slot.id)}
                disabled={!selectedDate}
              >
                <Image
                  src="/assets/timer-dark.svg"
                  width={16}
                  height={16}
                  alt=""
                />
                <span>{slot.label}{slot.dateLabel && <small className="time-option-date">{slot.dateLabel}</small>}</span>
              </button>
            ))}
          </div>
          {selectedTime || calUrl ? (
            <a
              className="booking-action"
              href={
                calUrl ?? consultationEmail
              }
              target={calUrl ? "_blank" : undefined}
              rel={calUrl ? "noreferrer" : undefined}
            >
              Submit
            </a>
          ) : (
            <button className="booking-action" type="button" disabled>
              Submit
            </button>
          )}
        </div>
      </div>
      <p className="booking-preview-note" id="booking-preview-note">
        {calUrl ? (
          "Choose your live availability on Cal.com."
        ) : (
          <>
            Calendar preview ·{" "}
            <a
              href={consultationEmail}
            >
              Email to confirm availability.
            </a>
          </>
        )}
        {timeZone !== "Asia/Kolkata" && <> · Times in {timeZone.replaceAll("_", " ")}; calendar dates in Asia/Kolkata.</>}
      </p>
    </>
  );
}
