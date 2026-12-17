import * as ScrollArea from "@radix-ui/react-scroll-area";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useEffect, useRef } from "react";

import { formatCount, formatTimestamp } from "@/data/format";
import type { OperationalEvent, Severity } from "@/data/types";

const ROW_HEIGHT = 60;

const SEVERITY_TEXT: Record<Severity, string> = {
  info: "text-info",
  warning: "text-warning",
  critical: "text-critical",
};

type EventListProps = {
  events: readonly OperationalEvent[];
  selectedId: string | null;
  total: number;
  onSelect: (id: string) => void;
  onClear: () => void;
};

export function EventList({ events, selectedId, total, onSelect, onClear }: EventListProps) {
  const parentRef = useRef<HTMLDivElement>(null);
  const selectedIndex = events.findIndex((event) => event.id === selectedId);
  // TanStack Virtual returns functions the React Compiler cannot memoize safely.
  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: events.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
    getItemKey: (index) => events[index]?.id ?? index,
  });

  useEffect(() => {
    if (selectedIndex < 0) return;
    virtualizer.scrollToIndex(selectedIndex, { align: "auto" });
    // Follow the chosen event only. A live insert shifts indexes and should not yank the scroll position.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  return (
    <section className="flex min-h-0 flex-1 flex-col" aria-label="Event list">
      <div className="text-muted flex items-center justify-between px-3 py-1.5 text-[11px]">
        <span>
          {formatCount(events.length)} shown
          <span className="text-faint"> / {formatCount(total)}</span>
        </span>
        <span>Arrows move selection</span>
      </div>
      {events.length === 0 ? (
        <div className="grid flex-1 place-items-center px-6 text-center">
          <div>
            <p className="text-ink text-sm">No events match these filters.</p>
            <button
              type="button"
              onClick={onClear}
              className="border-line text-ink mt-3 h-8 rounded-sm border px-3 text-xs"
            >
              Clear filters
            </button>
          </div>
        </div>
      ) : (
        <ScrollArea.Root type="auto" className="min-h-0 flex-1">
          <ScrollArea.Viewport
            ref={parentRef}
            disableImplicitContentElement
            role="listbox"
            aria-label="Operational events"
            aria-activedescendant={selectedId ? `event-${selectedId}` : undefined}
            tabIndex={0}
            className="h-full outline-none"
          >
            <div className="relative w-full" style={{ height: virtualizer.getTotalSize() }}>
              {virtualizer.getVirtualItems().map((item) => {
                const event = events[item.index];
                if (!event) return null;
                const selected = event.id === selectedId;
                return (
                  <div
                    key={item.key}
                    id={`event-${event.id}`}
                    role="option"
                    aria-selected={selected}
                    className={`border-line absolute top-0 left-0 box-border w-full border-b ${
                      selected ? "bg-accent/10" : "bg-bg"
                    }`}
                    style={{ height: ROW_HEIGHT, transform: `translateY(${item.start}px)` }}
                  >
                    <button
                      type="button"
                      onClick={() => onSelect(event.id)}
                      className="flex h-full w-full items-start gap-3 px-3 py-2 text-left"
                    >
                      <span
                        className={`w-10 pt-0.5 font-mono text-[10px] tracking-wide uppercase ${SEVERITY_TEXT[event.severity]}`}
                      >
                        {event.severity === "critical"
                          ? "crit"
                          : event.severity === "warning"
                            ? "warn"
                            : "info"}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="text-ink block truncate text-[13px]">{event.title}</span>
                        <span className="text-muted mt-1 flex min-w-0 gap-2 font-mono text-[10px]">
                          <span>{formatTimestamp(event.timestamp)}</span>
                          <span className="truncate">{event.source}</span>
                          <span className="uppercase">{event.status}</span>
                        </span>
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </ScrollArea.Viewport>
          <ScrollArea.Scrollbar
            orientation="vertical"
            className="flex w-2 touch-none p-0.5 select-none"
          >
            <ScrollArea.Thumb className="bg-line relative flex-1 rounded-full" />
          </ScrollArea.Scrollbar>
        </ScrollArea.Root>
      )}
    </section>
  );
}
