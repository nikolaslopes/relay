import type { OperationalEvent, Severity, Status } from "@/data/types";
import { SEVERITIES, STATUSES } from "@/data/types";

export const TIME_WINDOWS = [
  { id: "15m", label: "15m" },
  { id: "1h", label: "1h" },
  { id: "6h", label: "6h" },
  { id: "24h", label: "24h" },
  { id: "all", label: "All" },
] as const;

export type TimeWindow = (typeof TIME_WINDOWS)[number]["id"];

export type BoardFilters = {
  query: string;
  severities: Severity[];
  statuses: Status[];
  sources: string[];
  window: TimeWindow;
};

export const DEFAULT_FILTERS: BoardFilters = {
  query: "",
  severities: [...SEVERITIES],
  statuses: [...STATUSES],
  sources: [],
  window: "all",
};

const WINDOW_MS: Record<Exclude<TimeWindow, "all">, number> = {
  "15m": 15 * 60 * 1000,
  "1h": 60 * 60 * 1000,
  "6h": 6 * 60 * 60 * 1000,
  "24h": 24 * 60 * 60 * 1000,
};

export type TimeBounds = {
  from: number;
  to: number;
};

export function timeWindowBounds(latestTimestamp: number, window: TimeWindow): TimeBounds | null {
  if (window === "all") return null;
  return {
    from: latestTimestamp - WINDOW_MS[window],
    to: latestTimestamp,
  };
}

export function timestampRange(events: readonly OperationalEvent[]): TimeBounds {
  const first = events[0];
  if (!first) {
    return { from: 0, to: 0 };
  }

  let from = first.timestamp;
  let to = first.timestamp;
  for (const event of events) {
    if (event.timestamp < from) from = event.timestamp;
    if (event.timestamp > to) to = event.timestamp;
  }
  return { from, to };
}

export function selectedDomain(range: TimeBounds, window: TimeWindow): TimeBounds {
  return timeWindowBounds(range.to, window) ?? range;
}

export function filterEvents(
  events: readonly OperationalEvent[],
  filters: BoardFilters,
  latestTimestamp: number,
): OperationalEvent[] {
  const bounds = timeWindowBounds(latestTimestamp, filters.window);
  const query = filters.query.trim().toLowerCase();

  return events.filter((event) => {
    if (bounds && (event.timestamp < bounds.from || event.timestamp > bounds.to)) return false;
    if (!filters.severities.includes(event.severity)) return false;
    if (!filters.statuses.includes(event.status)) return false;
    if (filters.sources.length > 0 && !filters.sources.includes(event.source)) return false;
    if (query.length === 0) return true;

    const haystack = `${event.id} ${event.source} ${event.title} ${event.message}`.toLowerCase();
    return haystack.includes(query);
  });
}

export type BoardSummary = {
  open: number;
  critical: number;
  resolved: number;
};

export function summarize(events: readonly OperationalEvent[]): BoardSummary {
  const summary: BoardSummary = { open: 0, critical: 0, resolved: 0 };
  for (const event of events) {
    if (event.status === "open") summary.open += 1;
    if (event.severity === "critical") summary.critical += 1;
    if (event.status === "resolved") summary.resolved += 1;
  }
  return summary;
}

export function listSources(events: readonly OperationalEvent[]): string[] {
  return [...new Set(events.map((event) => event.source))].sort();
}

export function relatedEvents(
  events: readonly OperationalEvent[],
  event: OperationalEvent,
  limit = 6,
): OperationalEvent[] {
  const related: OperationalEvent[] = [];
  for (const candidate of events) {
    if (candidate.id === event.id || candidate.source !== event.source) continue;
    related.push(candidate);
    if (related.length >= limit) break;
  }
  return related;
}
