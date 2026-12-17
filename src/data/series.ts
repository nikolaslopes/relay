import type { OperationalEvent, Severity } from "@/data/types";

export type VolumeBucket = {
  start: number;
  end: number;
  info: number;
  warning: number;
  critical: number;
};

export function bucketVolume(
  events: readonly OperationalEvent[],
  from: number,
  to: number,
  bucketCount: number,
): VolumeBucket[] {
  if (bucketCount < 1) return [];

  const span = to - from;
  if (span <= 0) {
    const bucket: VolumeBucket = { start: from, end: to, info: 0, warning: 0, critical: 0 };
    for (const event of events) {
      if (event.timestamp !== from) continue;
      bucket[event.severity] += 1;
    }
    return [bucket];
  }

  const buckets: VolumeBucket[] = Array.from({ length: bucketCount }, (_, index) => ({
    start: from + (span * index) / bucketCount,
    end: from + (span * (index + 1)) / bucketCount,
    info: 0,
    warning: 0,
    critical: 0,
  }));

  for (const event of events) {
    if (event.timestamp < from || event.timestamp > to) continue;
    const rawIndex = Math.floor(((event.timestamp - from) / span) * bucketCount);
    const index = Math.min(bucketCount - 1, Math.max(0, rawIndex));
    const bucket = buckets[index];
    if (!bucket) continue;
    bucket[event.severity] += 1;
  }

  return buckets;
}

export function bucketTotal(bucket: VolumeBucket): number {
  return bucket.info + bucket.warning + bucket.critical;
}

export const SEVERITY_SERIES: readonly Severity[] = ["info", "warning", "critical"];
