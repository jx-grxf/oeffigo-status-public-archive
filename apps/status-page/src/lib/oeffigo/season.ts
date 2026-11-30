// Same window as the app's winter look: first Sunday of Advent up to and
// including Epiphany (6 January), counted in Vienna time.
function viennaDate(at: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Vienna",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(at);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value);
  return { year: get("year"), month: get("month"), day: get("day") };
}

/** First Sunday of Advent as [month, day]: four Sundays before Christmas. */
export function firstAdvent(year: number): [number, number] {
  const christmas = new Date(Date.UTC(year, 11, 25));
  const weekday = christmas.getUTCDay();
  const fourth = 25 - (weekday === 0 ? 7 : weekday);
  const first = new Date(Date.UTC(year, 11, fourth - 21));
  return [first.getUTCMonth() + 1, first.getUTCDate()];
}

export function isWinterSeason(at: Date): boolean {
  const { year, month, day } = viennaDate(at);
  if (month === 1) return day <= 6;
  if (month !== 11 && month !== 12) return false;
  const [adventMonth, adventDay] = firstAdvent(year);
  if (month > adventMonth) return true;
  return month === adventMonth && day >= adventDay;
}
