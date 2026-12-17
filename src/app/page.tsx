"use client";

import dynamic from "next/dynamic";

const Board = dynamic(() => import("@/components/board").then((mod) => mod.Board), {
  ssr: false,
  loading: () => (
    <main className="bg-bg text-muted grid h-dvh place-items-center text-sm">
      Assembling board…
    </main>
  ),
});

export default function HomePage() {
  return <Board />;
}
