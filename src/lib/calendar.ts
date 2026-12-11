export function calendarDays(year: number, month: number) {
  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cellCount = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;
  return Array.from({ length: cellCount }, (_, index) => {
    const date = new Date(Date.UTC(year, month, index - firstWeekday + 1));
    return {
      date: date.toISOString().slice(0, 10),
      day: date.getUTCDate(),
      inMonth: date.getUTCMonth() === month,
    };
  });
}

export function consultationSlots(date: string, timeZone: string) {
  const start = Date.parse(`${date}T09:00:00+05:30`);
  const timeFormat = new Intl.DateTimeFormat("en-US", {
    timeZone, hour: "numeric", minute: "2-digit", hour12: true,
  });
  const dayFormat = new Intl.DateTimeFormat("en-US", { timeZone, dateStyle: "medium" });
  const bookingDay = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata", dateStyle: "medium",
  }).format(start);

  return Array.from({ length: 16 }, (_, index) => {
    const from = new Date(start + index * 30 * 60_000);
    const to = new Date(from.getTime() + 30 * 60_000);
    const fromDay = dayFormat.format(from);
    const toDay = dayFormat.format(to);
    return {
      id: from.toISOString(),
      label: `${timeFormat.format(from)} – ${timeFormat.format(to)}`,
      dateLabel: fromDay === bookingDay && toDay === bookingDay
        ? ""
        : fromDay === toDay ? fromDay : `${fromDay} – ${toDay}`,
    };
  });
}
