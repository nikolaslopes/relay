import { describe, expect, it } from "vitest";

import { DEFAULT_FILTERS, filterEvents, timeWindowBounds, type BoardFilters } from "@/data/filters";
import type { OperationalEvent } from "@/data/types";

const LATEST = 1_800_000_000_000;

function event(
  overrides: Partial<OperationalEvent> & Pick<OperationalEvent, "id">,
): OperationalEvent {
  return {
    timestamp: LATEST,
    severity: "info",
    status: "open",
    source: "auth-service",
    title: "Queue depth is still climbing",
    message: "Depth is climbing on the primary.",
    ...overrides,
  };
}

const events: OperationalEvent[] = [
  event({
    id: "EVT-000001",
    timestamp: LATEST,
    severity: "critical",
    status: "open",
    source: "auth-service",
    title: "Connection pool is near capacity",
    message: "Pool pressure on auth-service.",
  }),
  event({
    id: "EVT-000002",
    timestamp: LATEST - 30 * 60 * 1000,
    severity: "warning",
    status: "acknowledged",
    source: "billing-api",
    title: "Replication lag exceeded five seconds",
    message: "Lag on billing-api.",
  }),
  event({
    id: "EVT-000003",
    timestamp: LATEST - 2 * 60 * 60 * 1000,
    severity: "info",
    status: "resolved",
    source: "auth-service",
    title: "Cache hit rate fell under the floor",
    message: "Cache recovered.",
  }),
];

function filters(overrides: Partial<BoardFilters> = {}): BoardFilters {
  return { ...DEFAULT_FILTERS, ...overrides };
}

describe("filter composition", () => {
  it("keeps an event only when every active filter matches", () => {
    const matched = filterEvents(
      events,
      filters({
        query: "pool",
        severities: ["critical"],
        statuses: ["open"],
        sources: ["auth-service"],
        window: "all",
      }),
      LATEST,
    );

    expect(matched.map((item) => item.id)).toEqual(["EVT-000001"]);
  });

  it("drops the event when any one dimension misses", () => {
    expect(filterEvents(events, filters({ query: "pool", severities: ["info"] }), LATEST)).toEqual(
      [],
    );
    expect(
      filterEvents(events, filters({ query: "pool", statuses: ["acknowledged"] }), LATEST),
    ).toEqual([]);
    expect(
      filterEvents(events, filters({ query: "pool", sources: ["billing-api"] }), LATEST),
    ).toEqual([]);
    expect(filterEvents(events, filters({ query: "missing-phrase" }), LATEST)).toEqual([]);
  });

  it("matches the query without case sensitivity across id, source, title, and message", () => {
    expect(
      filterEvents(events, filters({ query: "EVT-000002" }), LATEST).map((item) => item.id),
    ).toEqual(["EVT-000002"]);
    expect(
      filterEvents(events, filters({ query: "BILLING-API" }), LATEST).map((item) => item.id),
    ).toEqual(["EVT-000002"]);
  });
});

describe("time window", () => {
  it("describes a closed range ending at the latest timestamp", () => {
    expect(timeWindowBounds(LATEST, "15m")).toEqual({
      from: LATEST - 15 * 60 * 1000,
      to: LATEST,
    });
    expect(timeWindowBounds(LATEST, "1h")).toEqual({
      from: LATEST - 60 * 60 * 1000,
      to: LATEST,
    });
    expect(timeWindowBounds(LATEST, "all")).toBeNull();
  });

  it("keeps events inside the window, including the lower bound", () => {
    const windowed = [
      event({ id: "EVT-000010", timestamp: LATEST }),
      event({ id: "EVT-000011", timestamp: LATEST - 60 * 60 * 1000 }),
      event({ id: "EVT-000012", timestamp: LATEST - 60 * 60 * 1000 - 1 }),
    ];

    expect(
      filterEvents(windowed, filters({ window: "1h" }), LATEST).map((item) => item.id),
    ).toEqual(["EVT-000010", "EVT-000011"]);
  });
});
