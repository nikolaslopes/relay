import { useMemo } from "react";

import { formatCount, formatTimestamp } from "@/data/format";
import { bucketTotal, bucketVolume, type VolumeBucket } from "@/data/series";
import type { OperationalEvent, Severity } from "@/data/types";

const SERIES: { id: Severity; label: string; color: string }[] = [
  { id: "info", label: "Info", color: "var(--color-info)" },
  { id: "warning", label: "Warning", color: "var(--color-warning)" },
  { id: "critical", label: "Critical", color: "var(--color-critical)" },
];

type VolumeChartProps = {
  events: readonly OperationalEvent[];
  from: number;
  to: number;
};

export function VolumeChart({ events, from, to }: VolumeChartProps) {
  const buckets = useMemo(() => bucketVolume(events, from, to, 36), [events, from, to]);
  const totals = useMemo(() => {
    return buckets.reduce(
      (sum, bucket) => ({
        info: sum.info + bucket.info,
        warning: sum.warning + bucket.warning,
        critical: sum.critical + bucket.critical,
      }),
      { info: 0, warning: 0, critical: 0 },
    );
  }, [buckets]);
  const peak = Math.max(1, ...buckets.map(bucketTotal));
  const described = `Event volume. ${formatCount(totals.info)} info, ${formatCount(totals.warning)} warning, ${formatCount(totals.critical)} critical.`;

  return (
    <section className="border-line border-b px-3 py-2" aria-label="Event volume">
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-muted text-[11px] tracking-wide uppercase">Volume</h2>
        <ul className="text-muted flex gap-3 text-[11px]">
          {SERIES.map((series) => (
            <li key={series.id} className="flex items-center gap-1.5">
              <span
                className="inline-block size-1.5 rounded-full"
                style={{ background: series.color }}
              />
              <span>{series.label}</span>
              <span className="text-ink font-mono">{formatCount(totals[series.id])}</span>
            </li>
          ))}
        </ul>
      </div>
      <svg viewBox="0 0 640 112" className="h-28 w-full" role="img" aria-label={described}>
        <line x1="0" x2="640" y1="96" y2="96" stroke="var(--color-line)" strokeWidth="1" />
        {buckets.map((bucket, index) => (
          <BucketBar
            key={bucket.start}
            bucket={bucket}
            index={index}
            count={buckets.length}
            peak={peak}
          />
        ))}
      </svg>
      <div className="text-faint flex justify-between font-mono text-[10px]">
        <span>{formatTimestamp(from)} UTC</span>
        <span>{formatTimestamp(to)} UTC</span>
      </div>
    </section>
  );
}

function BucketBar({
  bucket,
  index,
  count,
  peak,
}: {
  bucket: VolumeBucket;
  index: number;
  count: number;
  peak: number;
}) {
  const slot = 640 / count;
  const barWidth = Math.max(1, slot - 1.5);
  const x = index * slot + (slot - barWidth) / 2;
  const heights = SERIES.map((series) => (bucket[series.id] / peak) * 88);
  const parts = SERIES.map((series, seriesIndex) => {
    const height = heights[seriesIndex] ?? 0;
    const offset = heights.slice(0, seriesIndex).reduce((sum, item) => sum + item, 0);
    return { ...series, height, y: 96 - offset - height };
  });

  return (
    <g>
      {parts.map((part) =>
        part.height <= 0 ? null : (
          <rect
            key={part.id}
            x={x}
            y={part.y}
            width={barWidth}
            height={part.height}
            fill={part.color}
          >
            <title>
              {part.label}: {bucket[part.id]}
            </title>
          </rect>
        ),
      )}
    </g>
  );
}
