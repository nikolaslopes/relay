const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  const month = MONTHS[date.getUTCMonth()] ?? "Jan";
  return `${month} ${pad(date.getUTCDate())} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`;
}

export function formatCount(value: number): string {
  return value.toLocaleString("en-US");
}
