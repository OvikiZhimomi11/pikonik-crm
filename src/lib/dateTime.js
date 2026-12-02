export const DEFAULT_TIME_ZONE = "Asia/Kolkata";

function supportsTimeZone(timeZone) {
  try {
    Intl.DateTimeFormat(undefined, { timeZone }).format();
    return true;
  } catch {
    return false;
  }
}

/**
 * Settings display a friendly value such as "Asia/Kolkata (IST)". Intl needs
 * the IANA portion only, so keep the stored display value flexible while using
 * a safe, valid zone for every calculation.
 */
export function getTimeZone(setting) {
  const value = String(setting || "").trim();
  const candidate = value.match(/^[A-Za-z_]+(?:\/[A-Za-z_+-]+)+|^UTC/)?.[0];
  return candidate && supportsTimeZone(candidate) ? candidate : DEFAULT_TIME_ZONE;
}

function getParts(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: getTimeZone(timeZone),
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  return Object.fromEntries(
    parts
      .filter(({ type }) => type !== "literal")
      .map(({ type, value }) => [type, value]),
  );
}

export function getTodayISO(date = new Date(), timeZone = DEFAULT_TIME_ZONE) {
  const { year, month, day } = getParts(date, timeZone);
  return `${year}-${month}-${day}`;
}

export function getCurrentTime(date = new Date(), timeZone = DEFAULT_TIME_ZONE) {
  const { hour, minute, second } = getParts(date, timeZone);
  return `${hour}:${minute}:${second}`;
}

export function getCurrentTimeShort(date = new Date(), timeZone = DEFAULT_TIME_ZONE) {
  const { hour, minute } = getParts(date, timeZone);
  return `${hour}:${minute}`;
}

export function formatDate(date = new Date(), timeZone = DEFAULT_TIME_ZONE) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: getTimeZone(timeZone),
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatActivityTimestamp(date = new Date(), timeZone = DEFAULT_TIME_ZONE) {
  return `Today, ${getCurrentTimeShort(date, timeZone)}`;
}
