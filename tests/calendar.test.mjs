import assert from "node:assert/strict";
import test from "node:test";
import { calendarDays, consultationSlots } from "../src/lib/calendar.ts";

test("September 2026 starts on Tuesday and includes each date exactly once", () => {
  const days = calendarDays(2026, 8);
  assert.equal(days.length, 35);
  assert.equal(days[2].date, "2026-09-01");
  assert.equal(days.filter((day) => day.inMonth).length, 30);
  assert.deepEqual(
    days.filter((day) => day.inMonth).map((day) => day.day),
    Array.from({ length: 30 }, (_, index) => index + 1),
  );
});

test("leap years and year boundaries keep valid UTC dates", () => {
  assert.equal(calendarDays(2024, 1).filter((day) => day.inMonth).length, 29);
  assert.equal(calendarDays(2025, 1).filter((day) => day.inMonth).length, 28);
  const december = calendarDays(2026, 11);
  assert.ok(december.some((day) => day.date === "2027-01-01" && !day.inMonth));
  for (const day of december)
    assert.equal(Number.isNaN(Date.parse(day.date)), false);
});

test("consultations cover 9 AM–5 PM in India with sixteen consecutive half-hour slots", () => {
  const slots = consultationSlots("2026-09-23", "Asia/Kolkata");
  assert.equal(slots.length, 16);
  assert.equal(slots[0].label, "9:00 AM – 9:30 AM");
  assert.equal(slots.at(-1).label, "4:30 PM – 5:00 PM");
  assert.equal(slots[0].id, "2026-09-23T03:30:00.000Z");
  assert.ok(slots.every((slot) => slot.dateLabel === ""));
  for (let index = 1; index < slots.length; index++) {
    assert.equal(Date.parse(slots[index].id) - Date.parse(slots[index - 1].id), 30 * 60_000);
  }
});

test("time zones keep the same appointment instants and follow daylight saving time", () => {
  const winter = consultationSlots("2026-01-15", "America/New_York")[0];
  const summer = consultationSlots("2026-07-15", "America/New_York")[0];
  assert.equal(winter.label, "10:30 PM – 11:00 PM");
  assert.equal(winter.dateLabel, "Jan 14, 2026");
  assert.equal(summer.label, "11:30 PM – 12:00 AM");
  assert.equal(summer.dateLabel, "Jul 14, 2026 – Jul 15, 2026");
  assert.equal(summer.id, consultationSlots("2026-07-15", "Asia/Kolkata")[0].id);
});

test("fractional offsets and next-day slots show the correct local date", () => {
  assert.equal(consultationSlots("2026-09-23", "Asia/Kathmandu")[0].label, "9:15 AM – 9:45 AM");
  const last = consultationSlots("2026-12-31", "Pacific/Kiritimati").at(-1);
  assert.equal(last.label, "1:00 AM – 1:30 AM");
  assert.equal(last.dateLabel, "Jan 1, 2027");
});
