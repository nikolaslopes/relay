import { describe, expect, it } from "vitest";

import { readStatusOverrides } from "@/data/storage";
import { applyStatusOverrides, transitionStatus } from "@/data/status";
import type { OperationalEvent } from "@/data/types";

const openEvent: OperationalEvent = {
  id: "EVT-000001",
  timestamp: 1_800_000_000_000,
  severity: "critical",
  status: "open",
  source: "auth-service",
  title: "Connection pool is near capacity",
  message: "Pool pressure.",
};

describe("status transition", () => {
  it("acknowledges an open event and leaves the other statuses in place", () => {
    expect(transitionStatus("open", "acknowledge")).toBe("acknowledged");
    expect(transitionStatus("acknowledged", "acknowledge")).toBe("acknowledged");
    expect(transitionStatus("resolved", "acknowledge")).toBe("resolved");
  });

  it("resolves open and acknowledged events", () => {
    expect(transitionStatus("open", "resolve")).toBe("resolved");
    expect(transitionStatus("acknowledged", "resolve")).toBe("resolved");
    expect(transitionStatus("resolved", "resolve")).toBe("resolved");
  });

  it("applies a stored status without mutating the source event", () => {
    const next = transitionStatus(openEvent.status, "acknowledge");
    const [updated] = applyStatusOverrides([openEvent], { [openEvent.id]: next });

    expect(updated?.status).toBe("acknowledged");
    expect(openEvent.status).toBe("open");
  });

  it("rejects stored statuses that cannot be read", () => {
    expect(() => readStatusOverrides({ getItem: () => "{" })).toThrow(/unreadable/i);
    expect(() =>
      readStatusOverrides({ getItem: () => JSON.stringify({ "EVT-1": "closed" }) }),
    ).toThrow(/unreadable/i);
    expect(readStatusOverrides({ getItem: () => null })).toEqual({});
  });
});
