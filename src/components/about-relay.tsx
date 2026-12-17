import * as Dialog from "@radix-ui/react-dialog";
import { Cross2Icon, QuestionMarkCircledIcon } from "@radix-ui/react-icons";

export function AboutRelay() {
  return (
    <Dialog.Root>
      <Dialog.Trigger
        aria-label="About Relay"
        className="text-muted hover:text-ink inline-flex size-6 cursor-pointer items-center justify-center rounded-sm"
      >
        <QuestionMarkCircledIcon width={16} height={16} aria-hidden="true" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
        <Dialog.Content
          data-relay-about=""
          className="border-line bg-panel text-ink fixed top-1/2 left-1/2 z-50 w-[min(32rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-sm border p-5"
        >
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="text-base">What is Relay?</Dialog.Title>
            <Dialog.Close
              aria-label="Close"
              className="text-muted hover:text-ink inline-flex size-7 items-center justify-center rounded-sm"
            >
              <Cross2Icon aria-hidden="true" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="text-muted mt-3 text-sm leading-relaxed">
            Relay is an operational event board that runs in this browser. There is no account and
            no server behind the page.
          </Dialog.Description>
          <div className="text-ink mt-3 flex flex-col gap-3 text-sm leading-relaxed">
            <p>
              A fixed seed builds the same few thousand events whenever the board loads. Search,
              severity, status, source, and the time window narrow the list, the chart, and the
              counts together. The chart is the volume of that result, split by severity.
            </p>
            <p>
              Acknowledge and Resolve stay in this browser after a refresh. Live mode adds one event
              every few seconds until you pause it. On a narrow screen the detail opens over the
              list. Arrow keys move the selection.
            </p>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
