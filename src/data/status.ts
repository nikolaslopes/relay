import type { OperationalEvent, Status } from "@/data/types";
import { STATUSES } from "@/data/types";

export type StatusAction = "acknowledge" | "resolve";

const STATUS_SET: ReadonlySet<string> = new Set(STATUSES);

export function transitionStatus(status: Status, action: StatusAction): Status {
  if (action === "acknowledge") {
    return status === "open" ? "acknowledged" : status;
  }
  return status === "resolved" ? status : "resolved";
}

export function applyStatusOverrides(
  events: readonly OperationalEvent[],
  overrides: Readonly<Record<string, Status>>,
): OperationalEvent[] {
  return events.map((event) => {
    const next = overrides[event.id];
    if (!next || next === event.status) return event;
    return { ...event, status: next };
  });
}

export function isStatus(value: unknown): value is Status {
  return typeof value === "string" && STATUS_SET.has(value);
}
