const SHOP_TIME_ZONE = "Africa/Casablanca";
const DAY_MS = 24 * 60 * 60 * 1000;

/** Offer dates are whole days, saved as midnight UTC of the chosen day. */
function utcDay(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

/** The shop's wall-clock time at the given moment, expressed as a UTC timestamp. */
function shopClock(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SHOP_TIME_ZONE,
    calendar: "gregory",
    numberingSystem: "latn",
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second")
  );
}

/** Today's date in the shop, in the same form as saved offer dates. */
function shopToday(now: Date): Date {
  return new Date(utcDay(new Date(shopClock(now))));
}

/**
 * Filter for offers customers can see now: enabled, started, and not past the
 * end of their last day (Morocco time)
 */
export function runningOfferWhere(now = new Date()) {
  const today = shopToday(now);
  const tomorrow = new Date(today.getTime() + DAY_MS);
  return { isActive: true, startDate: { lt: tomorrow }, endDate: { gte: today } };
}

/** True once the offer's last day is over */
export function isOfferExpired(endDate: Date | string, now = new Date()): boolean {
  return new Date(endDate) < shopToday(now);
}

/** True until the offer's first day begins */
export function isOfferScheduled(startDate: Date | string, now = new Date()): boolean {
  return new Date(startDate).getTime() >= shopToday(now).getTime() + DAY_MS;
}

/** The moment an offer ends: midnight in the shop at the end of its last day */
export function offerEndsAt(endDate: Date | string): Date {
  const midnight = utcDay(new Date(endDate)) + DAY_MS;
  const offset = shopClock(new Date(midnight)) - midnight;
  return new Date(midnight - offset);
}
