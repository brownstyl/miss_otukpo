const numberFormat = new Intl.NumberFormat("en-NG");

const dateFormat = new Intl.DateTimeFormat("en-NG", {
  timeZone: "Africa/Lagos",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const dateTimeFormat = new Intl.DateTimeFormat("en-NG", {
  timeZone: "Africa/Lagos",
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** Formats minor currency units (kobo) as Nigerian naira. */
export function formatNaira(minor: number): string {
  return `₦${numberFormat.format(Math.round(minor) / 100)}`;
}

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "Date to be confirmed";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "Date to be confirmed" : dateFormat.format(date);
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "Date to be confirmed";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "Date to be confirmed" : `${dateTimeFormat.format(date)} WAT`;
}

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}
