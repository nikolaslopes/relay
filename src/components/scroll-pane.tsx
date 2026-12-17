import * as ScrollArea from "@radix-ui/react-scroll-area";
import type { ReactNode } from "react";

export function ScrollPane({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ScrollArea.Root type="auto" className={className}>
      <ScrollArea.Viewport className="h-full w-full">{children}</ScrollArea.Viewport>
      <ScrollArea.Scrollbar
        orientation="vertical"
        className="flex w-2 touch-none p-0.5 select-none"
      >
        <ScrollArea.Thumb className="bg-line relative flex-1 rounded-full" />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  );
}
