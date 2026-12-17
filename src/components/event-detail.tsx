import { formatTimestamp } from "@/data/format";
import type { OperationalEvent, Severity, Status } from "@/data/types";

const SEVERITY_TEXT: Record<Severity, string> = {
  info: "text-info",
  warning: "text-warning",
  critical: "text-critical",
};

type EventDetailProps = {
  event: OperationalEvent | null;
  related: readonly OperationalEvent[];
  showId?: boolean;
  onSelect: (id: string) => void;
  onAcknowledge: (id: string) => void;
  onResolve: (id: string) => void;
};

export function EventDetail({
  event,
  related,
  showId = true,
  onSelect,
  onAcknowledge,
  onResolve,
}: EventDetailProps) {
  if (!event) {
    return (
      <div className="text-muted grid h-full place-items-center px-6 text-center text-sm">
        Select an event from the list.
      </div>
    );
  }

  return (
    <article className="flex flex-col gap-4 px-4 py-4">
      <header className="flex flex-col gap-2">
        {showId ? <p className="text-faint font-mono text-[11px]">{event.id}</p> : null}
        <h2 className="text-ink text-base leading-snug">{event.title}</h2>
        <p className={`text-[11px] tracking-wide uppercase ${SEVERITY_TEXT[event.severity]}`}>
          {event.severity}
        </p>
      </header>
      <dl className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-y-2 text-[13px]">
        <dt className="text-muted">Time</dt>
        <dd className="text-ink font-mono text-[12px]">{formatTimestamp(event.timestamp)} UTC</dd>
        <dt className="text-muted">Source</dt>
        <dd className="text-ink truncate font-mono text-[12px]">{event.source}</dd>
        <dt className="text-muted">Status</dt>
        <dd className="text-ink capitalize">{event.status}</dd>
      </dl>
      <p className="text-ink text-sm leading-relaxed">{event.message}</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onAcknowledge(event.id)}
          disabled={event.status !== "open"}
          className="border-line text-ink disabled:text-faint h-8 rounded-sm border px-3 text-xs"
        >
          Acknowledge
        </button>
        <button
          type="button"
          onClick={() => onResolve(event.id)}
          disabled={event.status === "resolved"}
          className="bg-accent text-bg h-8 rounded-sm px-3 text-xs disabled:opacity-40"
        >
          Resolve
        </button>
      </div>
      <section>
        <h3 className="text-muted text-[11px] tracking-wide uppercase">More from {event.source}</h3>
        {related.length === 0 ? (
          <p className="text-faint mt-2 text-xs">No other events from this source.</p>
        ) : (
          <ul className="mt-2 flex flex-col">
            {related.map((item) => (
              <li key={item.id} className="border-line border-t">
                <button
                  type="button"
                  onClick={() => onSelect(item.id)}
                  className="flex w-full flex-col gap-1 py-2 text-left"
                >
                  <span className="text-ink truncate text-[13px]">{item.title}</span>
                  <span className="text-muted flex gap-2 font-mono text-[10px]">
                    <span>{formatTimestamp(item.timestamp)}</span>
                    <span className={SEVERITY_TEXT[item.severity]}>{item.severity}</span>
                    <StatusLabel status={item.status} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}

function StatusLabel({ status }: { status: Status }) {
  return <span className="uppercase">{status}</span>;
}
