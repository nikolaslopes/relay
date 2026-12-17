import type { Status } from "@/data/types";
import { isStatus } from "@/data/status";

export const STATUS_STORAGE_KEY = "relay.event-status";

type KeyValueStore = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function isOverrideMap(value: unknown): value is Record<string, Status> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  return Object.entries(value).every(([key, status]) => key.length > 0 && isStatus(status));
}

export function readStatusOverrides(storage: Pick<Storage, "getItem">): Record<string, Status> {
  const raw = storage.getItem(STATUS_STORAGE_KEY);
  if (raw === null || raw.trim() === "") return {};

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Stored status overrides are unreadable");
  }

  if (!isOverrideMap(parsed)) {
    throw new Error("Stored status overrides are unreadable");
  }

  return parsed;
}

export function writeStatusOverrides(
  storage: Pick<Storage, "setItem">,
  overrides: Readonly<Record<string, Status>>,
): void {
  storage.setItem(STATUS_STORAGE_KEY, JSON.stringify(overrides));
}

export function clearStatusOverrides(storage: Pick<Storage, "removeItem">): void {
  storage.removeItem(STATUS_STORAGE_KEY);
}

export type { KeyValueStore };
