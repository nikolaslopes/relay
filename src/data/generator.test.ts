import { describe, expect, it } from "vitest";

import { assembleEvents } from "@/data/assemble";
import {
  EVENT_COUNT,
  RELAY_SEED,
  generateEvent,
  generateEvents,
  timestampForIndex,
} from "@/data/generator";

describe("deterministic generator", () => {
  it("returns the same list for the same seed", () => {
    expect(generateEvents(RELAY_SEED, EVENT_COUNT)).toEqual(
      generateEvents(RELAY_SEED, EVENT_COUNT),
    );
  });

  it("changes the list when the seed changes", () => {
    expect(generateEvents(RELAY_SEED, 40)).not.toEqual(generateEvents(RELAY_SEED + 1, 40));
  });

  it("builds five thousand complete events, newest first", () => {
    const events = generateEvents(RELAY_SEED, EVENT_COUNT);

    expect(events).toHaveLength(5000);
    expect(new Set(events.map((event) => event.id)).size).toBe(events.length);
    expect(events[0]?.timestamp).toBeGreaterThanOrEqual(events[1]?.timestamp ?? 0);

    for (const event of events) {
      expect(event.id).toMatch(/^EVT-\d{6}$/);
      expect(event.timestamp).toBeGreaterThan(0);
      expect(["info", "warning", "critical"]).toContain(event.severity);
      expect(["open", "acknowledged", "resolved"]).toContain(event.status);
      expect(event.source.length).toBeGreaterThan(0);
      expect(event.title.length).toBeGreaterThan(0);
      expect(event.message.length).toBeGreaterThan(0);
    }
  });

  it("keeps a single index stable when the timestamp is supplied", () => {
    const timestamp = timestampForIndex(4, 20);
    const direct = generateEvent(RELAY_SEED, 4, timestamp);
    const fromList = generateEvents(RELAY_SEED, 20).find((event) => event.id === direct.id);

    expect(direct).toEqual(generateEvent(RELAY_SEED, 4, timestamp));
    expect(fromList).toEqual(direct);
  });

  it("throws when assembly is forced to fail", () => {
    expect(() => assembleEvents({ fault: true })).toThrow(/failed to assemble/i);
  });
});
