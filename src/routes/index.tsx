import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CryptoRain } from "@/components/CryptoRain";
import { Terminal } from "@/components/Terminal";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "root@ctf:~$ — Encrypted Terminal" },
      {
        name: "description",
        content: "An immersive encrypted CLI terminal with live binary rain and decryption tools.",
      },
    ],
  }),
});

function Index() {
  const [rain, setRain] = useState(true);

  return (
    <main
      className="scanlines vignette relative h-screen w-screen overflow-hidden"
      style={{ background: "#000" }}
    >
      {rain && <CryptoRain columns={48} />}
      <div className="pointer-events-none absolute inset-0 z-[2] bg-black/55" />
      <div className="relative z-10 h-full w-full">
        <header className="flex items-center justify-between border-b border-cyan-400/20 px-4 py-2 font-mono text-xs">
          <span style={{ color: "#22D3EE" }} className="terminal-glow">
            ◉ secure-shell // 256-bit
          </span>
          <span style={{ color: "#22D3EE", opacity: 0.6 }} suppressHydrationWarning>
            session: {typeof window === "undefined" ? "--------" : Math.random().toString(16).slice(2, 10)}
          </span>

        </header>
        <div className="h-[calc(100%-2.25rem)]">
          <Terminal onToggleMatrix={() => setRain((r) => !r)} />
        </div>
      </div>
    </main>
  );
}
