import type { OperationalEvent, Severity, Status } from "@/data/types";

export const RELAY_SEED = 0x52454c41;
export const EVENT_COUNT = 5000;
export const TIMELINE_START = Date.UTC(2026, 2, 1, 0, 0, 0);
export const TIMELINE_END = Date.UTC(2026, 2, 2, 18, 0, 0);
export const LIVE_INTERVAL_MS = 4000;

const SOURCES = [
  "edge-gateway",
  "auth-service",
  "billing-api",
  "payments-worker",
  "search-indexer",
  "cdn-pop",
  "notify-mail",
  "queue-consumer",
  "profile-service",
  "inventory-sync",
  "session-store",
  "audit-trail",
] as const;

const ZONES = ["iad-1", "iad-2", "sfo-1", "fra-1", "gru-1", "lhr-2"] as const;

const TITLES = [
  "Latency crossed the page budget",
  "Error rate is above the burn threshold",
  "Queue depth is still climbing",
  "Connection pool is near capacity",
  "Disk latency spiked on the primary",
  "Cache hit rate fell under the floor",
  "Replication lag exceeded five seconds",
  "CPU saturation on the hot shard",
  "Retry volume is higher than baseline",
  "Upstream timeouts clustered in one zone",
] as const;

const DETAILS = [
  "Customer traffic is still being served from the fallback pool.",
  "The spike is limited to one availability zone.",
  "No data loss was observed on the primary path.",
  "The condition started during the hourly batch.",
  "A follow-up check is scheduled with the owning team.",
  "The last config push is the first place to look.",
] as const;

function mix(seed: number, index: number): number {
  let value = (seed + Math.imul(index + 1, 0x9e3779b1)) >>> 0;
  value ^= value >>> 16;
  value = Math.imul(value, 0x7feb352d) >>> 0;
  value ^= value >>> 15;
  value = Math.imul(value, 0x846ca68b) >>> 0;
  value ^= value >>> 16;
  return value >>> 0;
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let next = Math.imul(state ^ (state >>> 15), 1 | state);
    next = (next + Math.imul(next ^ (next >>> 7), 61 | next)) ^ next;
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, values: readonly T[]): T {
  const value = values[Math.floor(rng() * values.length)];
  if (value === undefined) {
    throw new Error("Cannot pick from an empty list");
  }
  return value;
}

function pickSeverity(rng: () => number): Severity {
  const roll = rng();
  if (roll < 0.08) return "critical";
  if (roll < 0.3) return "warning";
  return "info";
}

function pickStatus(rng: () => number, severity: Severity): Status {
  const roll = rng();
  if (severity === "critical") {
    if (roll < 0.7) return "open";
    if (roll < 0.9) return "acknowledged";
    return "resolved";
  }
  if (roll < 0.5) return "open";
  if (roll < 0.75) return "acknowledged";
  return "resolved";
}

export function timestampForIndex(index: number, count: number): number {
  if (count <= 1) return TIMELINE_END;
  const span = TIMELINE_END - TIMELINE_START;
  return TIMELINE_START + Math.floor((index / (count - 1)) * span);
}

export function generateEvent(seed: number, index: number, timestamp: number): OperationalEvent {
  const rng = mulberry32(mix(seed, index));
  const source = pick(rng, SOURCES);
  const zone = pick(rng, ZONES);
  const title = pick(rng, TITLES);
  const detail = pick(rng, DETAILS);
  const severity = pickSeverity(rng);
  const status = pickStatus(rng, severity);

  return {
    id: `EVT-${String(index).padStart(6, "0")}`,
    timestamp,
    severity,
    status,
    source,
    title: `${title} (${zone})`,
    message: `${detail} Affected path: ${source} in ${zone}.`,
  };
}

export function generateEvents(
  seed: number = RELAY_SEED,
  count: number = EVENT_COUNT,
): OperationalEvent[] {
  const events: OperationalEvent[] = [];
  for (let index = 0; index < count; index += 1) {
    events.push(generateEvent(seed, index, timestampForIndex(index, count)));
  }
  events.sort((left, right) => right.timestamp - left.timestamp || right.id.localeCompare(left.id));
  return events;
}

export function listKnownSources(): readonly string[] {
  return SOURCES;
}
