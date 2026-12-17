import { generateEvents, EVENT_COUNT, RELAY_SEED } from "@/data/generator";
import { applyStatusOverrides } from "@/data/status";
import type { OperationalEvent, Status } from "@/data/types";

export function assembleEvents(
  options: {
    seed?: number;
    count?: number;
    fault?: boolean;
    overrides?: Readonly<Record<string, Status>>;
  } = {},
): OperationalEvent[] {
  if (options.fault) {
    throw new Error("Operational data failed to assemble");
  }

  const events = generateEvents(options.seed ?? RELAY_SEED, options.count ?? EVENT_COUNT);
  return applyStatusOverrides(events, options.overrides ?? {});
}
