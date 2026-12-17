import * as Dialog from "@radix-ui/react-dialog";
import * as Toggle from "@radix-ui/react-toggle";
import { useEffect, useMemo, useRef, useState } from "react";

import { AboutRelay } from "@/components/about-relay";
import { RelayMark } from "@/components/relay-mark";
import { EventDetail } from "@/components/event-detail";
import { EventList } from "@/components/event-list";
import { FilterBar } from "@/components/filter-bar";
import { ScrollPane } from "@/components/scroll-pane";
import { VolumeChart } from "@/components/volume-chart";
import { assembleEvents } from "@/data/assemble";
import {
  DEFAULT_FILTERS,
  filterEvents,
  listSources,
  relatedEvents,
  selectedDomain,
  summarize,
  timestampRange,
  type BoardFilters,
} from "@/data/filters";
import { formatCount } from "@/data/format";
import { EVENT_COUNT, LIVE_INTERVAL_MS, RELAY_SEED, generateEvent } from "@/data/generator";
import { transitionStatus, type StatusAction } from "@/data/status";
import { clearStatusOverrides, readStatusOverrides, writeStatusOverrides } from "@/data/storage";
import type { OperationalEvent, Status } from "@/data/types";

type BoardModel = {
  events: OperationalEvent[];
  overrides: Record<string, Status>;
  error: string | null;
};

function loadBoard(): BoardModel {
  try {
    const fault = new URLSearchParams(window.location.search).get("fault") === "1";
    const overrides = readStatusOverrides(window.localStorage);
    return {
      events: assembleEvents({ fault, overrides }),
      overrides,
      error: null,
    };
  } catch (caught) {
    const message =
      caught instanceof Error ? caught.message : "Operational data failed to assemble";
    return { events: [], overrides: {}, error: message };
  }
}

function initialSelection(events: readonly OperationalEvent[]): string | null {
  if (window.matchMedia("(max-width: 767px)").matches) return null;
  return events[0]?.id ?? null;
}

function useNarrowScreen() {
  const [narrow, setNarrow] = useState(() => window.matchMedia("(max-width: 767px)").matches);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return narrow;
}

export function Board() {
  const [model, setModel] = useState(loadBoard);
  const [filters, setFilters] = useState<BoardFilters>(DEFAULT_FILTERS);
  const [live, setLive] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(() => initialSelection(model.events));
  const sequenceRef = useRef(EVENT_COUNT);
  const narrow = useNarrowScreen();

  const range = useMemo(() => timestampRange(model.events), [model.events]);
  const filtered = useMemo(
    () => filterEvents(model.events, filters, range.to),
    [model.events, filters, range.to],
  );
  const summary = useMemo(() => summarize(filtered), [filtered]);
  const sources = useMemo(() => listSources(model.events), [model.events]);
  const domain = selectedDomain(range, filters.window);
  const selected = model.events.find((event) => event.id === selectedId) ?? null;
  const related = selected ? relatedEvents(model.events, selected) : [];

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "TEXTAREA" || target.closest("[role='dialog'], [role='menu']"))
      ) {
        return;
      }
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      if (filtered.length === 0) return;
      event.preventDefault();
      setSelectedId((current) => {
        const index = filtered.findIndex((item) => item.id === current);
        if (event.key === "ArrowDown") {
          const next = index < 0 ? 0 : Math.min(filtered.length - 1, index + 1);
          return filtered[next]?.id ?? null;
        }
        const next = index < 0 ? filtered.length - 1 : Math.max(0, index - 1);
        return filtered[next]?.id ?? null;
      });
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [filtered]);

  useEffect(() => {
    if (!live || model.error) return;
    const timer = window.setInterval(() => {
      const sequence = sequenceRef.current;
      sequenceRef.current += 1;
      setModel((current) => {
        const latest = current.events.reduce(
          (max, event) => Math.max(max, event.timestamp),
          range.to,
        );
        const next = generateEvent(RELAY_SEED, sequence, latest + LIVE_INTERVAL_MS);
        const status = current.overrides[next.id];
        const event = status ? { ...next, status } : next;
        return { ...current, events: [event, ...current.events] };
      });
    }, LIVE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [live, model.error, range.to]);

  function applyAction(id: string, action: StatusAction) {
    const event = model.events.find((item) => item.id === id);
    if (!event) return;
    const nextStatus = transitionStatus(event.status, action);
    if (nextStatus === event.status) return;
    const overrides = { ...model.overrides, [id]: nextStatus };
    writeStatusOverrides(window.localStorage, overrides);
    setModel((current) => ({
      ...current,
      overrides,
      events: current.events.map((item) =>
        item.id === id ? { ...item, status: nextStatus } : item,
      ),
    }));
  }

  function retry() {
    clearStatusOverrides(window.localStorage);
    const url = new URL(window.location.href);
    url.searchParams.delete("fault");
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    sequenceRef.current = EVENT_COUNT;
    const next = loadBoard();
    setModel(next);
    setSelectedId(initialSelection(next.events));
  }

  if (model.error) {
    return (
      <main className="bg-bg flex h-dvh flex-col">
        <header className="border-line flex shrink-0 items-center gap-2 border-b px-3 py-2">
          <Brand />
        </header>
        <section
          role="alert"
          className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-6"
        >
          <h1 className="text-ink text-lg">Could not assemble the board</h1>
          <p className="text-muted mt-2 text-sm">{model.error}</p>
          <p className="text-ink mt-3 text-sm">
            Open the page with <span className="text-accent font-mono">?fault=1</span> to force this
            state, or retry after clearing unreadable status data saved in this browser.
          </p>
          <button
            type="button"
            onClick={retry}
            className="bg-accent text-bg mt-5 h-8 w-fit rounded-sm px-3 text-xs"
          >
            Retry
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="bg-bg flex h-dvh flex-col">
      <BoardHeader live={live} summary={summary} onLiveChange={setLive} />
      <div className="flex min-h-0 flex-1">
        <section className="flex min-h-0 min-w-0 flex-1 flex-col">
          <FilterBar filters={filters} sources={sources} onChange={setFilters} />
          <VolumeChart events={filtered} from={domain.from} to={domain.to} />
          <EventList
            events={filtered}
            selectedId={selectedId}
            total={model.events.length}
            onSelect={setSelectedId}
            onClear={() => setFilters(DEFAULT_FILTERS)}
          />
        </section>
        <aside className="border-line hidden min-h-0 w-[24rem] shrink-0 border-l md:block">
          <ScrollPane className="h-full">
            <EventDetail
              event={selected}
              related={related}
              onSelect={setSelectedId}
              onAcknowledge={(id) => applyAction(id, "acknowledge")}
              onResolve={(id) => applyAction(id, "resolve")}
            />
          </ScrollPane>
        </aside>
      </div>
      <Dialog.Root
        modal={false}
        open={narrow && selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="bg-bg fixed inset-0 z-30" />
          <Dialog.Content className="bg-bg fixed inset-0 z-30 flex flex-col outline-none">
            {selected ? (
              <>
                <div className="border-line flex shrink-0 items-center justify-between border-b px-3 py-2">
                  <Dialog.Title className="text-muted font-mono text-[11px]">
                    {selected.id}
                  </Dialog.Title>
                  <Dialog.Close className="border-line text-ink h-8 rounded-sm border px-3 text-xs">
                    Close
                  </Dialog.Close>
                </div>
                <Dialog.Description className="sr-only">{selected.title}</Dialog.Description>
                <ScrollPane className="min-h-0 flex-1">
                  <EventDetail
                    event={selected}
                    related={related}
                    showId={false}
                    onSelect={setSelectedId}
                    onAcknowledge={(id) => applyAction(id, "acknowledge")}
                    onResolve={(id) => applyAction(id, "resolve")}
                  />
                </ScrollPane>
              </>
            ) : null}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </main>
  );
}

function GitHubMark() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path
        fill="currentColor"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"
      />
    </svg>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-2">
      <RelayMark className="size-4" />
      <span className="text-ink text-sm tracking-wide">Relay</span>
      <AboutRelay />
      <a
        href="https://github.com/nikolaslopes/relay"
        target="_blank"
        rel="noreferrer"
        aria-label="Relay source on GitHub"
        className="text-muted hover:text-accent inline-flex size-6 cursor-pointer items-center justify-center rounded-sm"
      >
        <GitHubMark />
      </a>
    </div>
  );
}

function BoardHeader({
  live,
  summary,
  onLiveChange,
}: {
  live: boolean;
  summary: { open: number; critical: number; resolved: number };
  onLiveChange: (live: boolean) => void;
}) {
  return (
    <header className="border-line flex shrink-0 flex-wrap items-center gap-x-6 gap-y-2 border-b px-3 py-2">
      <div className="mr-auto">
        <Brand />
      </div>
      <dl className="flex gap-5">
        <Count label="Open" value={summary.open} />
        <Count label="Critical" value={summary.critical} tone="text-critical" />
        <Count label="Resolved" value={summary.resolved} />
      </dl>
      <Toggle.Root
        pressed={live}
        onPressedChange={onLiveChange}
        className="border-line text-ink inline-flex h-8 items-center rounded-sm border px-3 text-xs"
      >
        <span
          className={`mr-2 inline-block size-1.5 rounded-full ${live ? "bg-accent" : "bg-faint"}`}
        />
        {live ? "Pause" : "Resume"}
      </Toggle.Root>
    </header>
  );
}

function Count({
  label,
  value,
  tone = "text-ink",
}: {
  label: string;
  value: number;
  tone?: string;
}) {
  return (
    <div>
      <dt className="text-muted text-[10px] tracking-wider uppercase">{label}</dt>
      <dd className={`font-mono text-base tabular-nums ${tone}`}>{formatCount(value)}</dd>
    </div>
  );
}
