import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { CheckIcon, ChevronDownIcon, Cross2Icon } from "@radix-ui/react-icons";
import * as Separator from "@radix-ui/react-separator";
import * as ToggleGroup from "@radix-ui/react-toggle-group";

import { TIME_WINDOWS, type BoardFilters, type TimeWindow } from "@/data/filters";
import { SEVERITIES, STATUSES, type Severity, type Status } from "@/data/types";

const SEVERITY_DOT: Record<Severity, string> = {
  info: "bg-info",
  warning: "bg-warning",
  critical: "bg-critical",
};

const WINDOW_ITEM =
  "border-line text-muted hover:text-ink data-[state=on]:border-accent data-[state=on]:text-accent h-8 rounded-sm border px-2 font-mono text-[11px]";

const FILTER_ITEM =
  "text-faint data-[state=on]:border-line data-[state=on]:bg-panel-2 data-[state=on]:text-ink h-7 rounded-sm border border-transparent px-2 text-[11px] capitalize";

type FilterBarProps = {
  filters: BoardFilters;
  sources: readonly string[];
  onChange: (filters: BoardFilters) => void;
};

function isTimeWindow(value: string): value is TimeWindow {
  return TIME_WINDOWS.some((window) => window.id === value);
}

function isSeverity(value: string): value is Severity {
  return (SEVERITIES as readonly string[]).includes(value);
}

function isStatus(value: string): value is Status {
  return (STATUSES as readonly string[]).includes(value);
}

export function FilterBar({ filters, sources, onChange }: FilterBarProps) {
  function patch(partial: Partial<BoardFilters>) {
    onChange({ ...filters, ...partial });
  }

  return (
    <div className="border-line flex flex-col gap-2 border-b px-3 py-2">
      <div className="flex flex-wrap items-center gap-2">
        <input
          id="event-search"
          type="search"
          value={filters.query}
          aria-label="Search events"
          placeholder="Search title, source, id"
          onChange={(event) => patch({ query: event.target.value })}
          className="border-line bg-panel text-ink placeholder:text-faint h-8 min-w-48 flex-1 rounded-sm border px-2 text-sm"
        />
        <ToggleGroup.Root
          type="single"
          value={filters.window}
          aria-label="Time window"
          className="flex items-center gap-1"
          onValueChange={(value) => {
            if (isTimeWindow(value)) patch({ window: value });
          }}
        >
          {TIME_WINDOWS.map((window) => (
            <ToggleGroup.Item key={window.id} value={window.id} className={WINDOW_ITEM}>
              {window.label}
            </ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <ToggleGroup.Root
          type="multiple"
          value={filters.severities}
          aria-label="Severity"
          className="flex flex-wrap items-center gap-1.5"
          onValueChange={(value) => patch({ severities: value.filter(isSeverity) })}
        >
          {SEVERITIES.map((severity) => (
            <ToggleGroup.Item key={severity} value={severity} className={FILTER_ITEM}>
              <span
                className={`mr-1.5 inline-block size-1.5 rounded-full ${SEVERITY_DOT[severity]}`}
              />
              {severity}
            </ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>
        <Separator.Root orientation="vertical" decorative className="bg-line mx-1 h-4 w-px" />
        <ToggleGroup.Root
          type="multiple"
          value={filters.statuses}
          aria-label="Status"
          className="flex flex-wrap items-center gap-1.5"
          onValueChange={(value) => patch({ statuses: value.filter(isStatus) })}
        >
          {STATUSES.map((status) => (
            <ToggleGroup.Item key={status} value={status} className={FILTER_ITEM}>
              {status}
            </ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>
        <Separator.Root orientation="vertical" decorative className="bg-line mx-1 h-4 w-px" />
        <SourceFilter
          sources={sources}
          selected={filters.sources}
          onChange={(next) => patch({ sources: next })}
        />
      </div>
    </div>
  );
}

function SourceFilter({
  sources,
  selected,
  onChange,
}: {
  sources: readonly string[];
  selected: readonly string[];
  onChange: (sources: string[]) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <DropdownMenu.Root>
        <DropdownMenu.Trigger
          aria-label="Filter by source"
          className="border-line bg-panel text-ink inline-flex h-7 items-center gap-1 rounded-sm border px-2 text-[11px]"
        >
          Source
          <ChevronDownIcon aria-hidden="true" />
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="start"
            sideOffset={4}
            className="border-line bg-panel text-ink z-40 min-w-44 rounded-sm border p-1"
          >
            {sources.map((source) => (
              <DropdownMenu.CheckboxItem
                key={source}
                checked={selected.includes(source)}
                onCheckedChange={(checked) => {
                  onChange(
                    checked === true
                      ? [...selected, source]
                      : selected.filter((item) => item !== source),
                  );
                }}
                className="data-[highlighted]:bg-panel-2 flex h-7 items-center gap-2 rounded-sm px-2 font-mono text-[11px] outline-none"
              >
                <DropdownMenu.ItemIndicator>
                  <CheckIcon aria-hidden="true" />
                </DropdownMenu.ItemIndicator>
                {source}
              </DropdownMenu.CheckboxItem>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      {selected.map((source) => (
        <button
          key={source}
          type="button"
          onClick={() => onChange(selected.filter((item) => item !== source))}
          className="border-line bg-panel-2 text-ink inline-flex h-7 items-center gap-1 rounded-sm border px-2 font-mono text-[11px]"
          aria-label={`Remove ${source}`}
        >
          {source}
          <Cross2Icon aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
