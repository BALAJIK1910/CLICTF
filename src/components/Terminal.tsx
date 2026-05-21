import { useEffect, useRef, useState, KeyboardEvent } from "react";

type Line = { kind: "input" | "output" | "error" | "sys"; text: string };

const PROMPT = "root@ctf:~$";

const BANNER = [
  "  ╔═══════════════════════════════════════════════╗",
  "  ║   ENCRYPTED SHELL v3.14 — SECURE CHANNEL OK   ║",
  "  ║   AES-256-GCM • TLS 1.3 • TOR RELAY ACTIVE    ║",
  "  ╚═══════════════════════════════════════════════╝",
  "  Type 'help' to list available commands.",
  "",
];

const HELP = [
  "Available commands:",
  "  help          show this message",
  "  whoami        identify current operator",
  "  ls            list files in current directory",
  "  cat <file>    print file contents",
  "  decrypt       initiate decryption sequence",
  "  scan          scan local network",
  "  matrix        toggle the rain",
  "  clear         clear the terminal",
  "  exit          terminate session",
];

const FILES: Record<string, string[]> = {
  "readme.txt": ["You shouldn't be here.", "But since you are... welcome."],
  "flag.enc": ["Y29ja3JvYWNo [encrypted]"],
  ".secret": ["The cake is a lie."],
};

function exec(cmd: string): Line[] {
  const trimmed = cmd.trim();
  if (!trimmed) return [];
  const [name, ...args] = trimmed.split(/\s+/);
  switch (name) {
    case "help":
      return HELP.map((t) => ({ kind: "output", text: t }));
    case "whoami":
      return [{ kind: "output", text: "root (uid=0, gid=0) — operator clearance: ★★★★★" }];
    case "ls":
      return [{ kind: "output", text: Object.keys(FILES).join("   ") }];
    case "cat": {
      const f = args[0];
      if (!f) return [{ kind: "error", text: "cat: missing operand" }];
      const content = FILES[f];
      if (!content) return [{ kind: "error", text: `cat: ${f}: No such file or directory` }];
      return content.map((t) => ({ kind: "output", text: t }));
    }
    case "decrypt":
      return [
        { kind: "sys", text: "[*] Loading keyring..." },
        { kind: "sys", text: "[*] Brute-forcing rotor positions..." },
        { kind: "sys", text: "[+] Match found: 0xDEADBEEF" },
        { kind: "output", text: "Decryption complete. Payload: 'cockroach'" },
      ];
    case "scan":
      return [
        { kind: "sys", text: "Scanning 192.168.1.0/24..." },
        { kind: "output", text: "192.168.1.1   gateway       OPEN  22,80,443" },
        { kind: "output", text: "192.168.1.42  unknown-host  OPEN  22,1337" },
        { kind: "output", text: "192.168.1.99  honeypot?     OPEN  21,23,80" },
      ];
    case "clear":
      return [{ kind: "sys", text: "__CLEAR__" }];
    case "matrix":
      return [{ kind: "sys", text: "__MATRIX__" }];
    case "exit":
      return [{ kind: "output", text: "Connection closed by remote host." }];
    case "sudo":
      return [{ kind: "error", text: "nice try." }];
    default:
      return [{ kind: "error", text: `${name}: command not found` }];
  }
}

export function Terminal({ onToggleMatrix }: { onToggleMatrix: () => void }) {
  const [lines, setLines] = useState<Line[]>(
    BANNER.map((t) => ({ kind: "sys" as const, text: t })),
  );
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  const submit = () => {
    const cmd = input;
    const result = exec(cmd);
    const newLines: Line[] = [{ kind: "input", text: cmd }];
    let clear = false;
    for (const r of result) {
      if (r.kind === "sys" && r.text === "__CLEAR__") {
        clear = true;
      } else if (r.kind === "sys" && r.text === "__MATRIX__") {
        onToggleMatrix();
      } else {
        newLines.push(r);
      }
    }
    setLines((prev) => (clear ? [] : [...prev, ...newLines]));
    if (cmd.trim()) {
      setHistory((h) => [...h, cmd]);
    }
    setInput("");
    setHistIdx(null);
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const next = histIdx === null ? history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(next);
      setInput(history[next]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx === null) return;
      const next = histIdx + 1;
      if (next >= history.length) {
        setHistIdx(null);
        setInput("");
      } else {
        setHistIdx(next);
        setInput(history[next]);
      }
    }
  };

  return (
    <div
      className="relative z-10 flex h-full w-full flex-col"
      onClick={() => inputRef.current?.focus()}
    >
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-4 font-mono text-[13px] leading-relaxed sm:text-sm"
        style={{ color: "#E6FFE6" }}
      >
        {lines.map((l, i) => {
          if (l.kind === "input") {
            return (
              <div key={i} className="whitespace-pre-wrap break-words">
                <span style={{ color: "#22D3EE" }} className="terminal-glow">
                  {PROMPT}
                </span>{" "}
                <span>{l.text}</span>
              </div>
            );
          }
          if (l.kind === "error") {
            return (
              <div key={i} className="whitespace-pre-wrap break-words" style={{ color: "#ff5577" }}>
                {l.text}
              </div>
            );
          }
          if (l.kind === "sys") {
            return (
              <div
                key={i}
                className="whitespace-pre-wrap break-words"
                style={{ color: "#22D3EE", opacity: 0.85 }}
              >
                {l.text}
              </div>
            );
          }
          return (
            <div key={i} className="whitespace-pre-wrap break-words">
              {l.text}
            </div>
          );
        })}

        {/* Active prompt line */}
        <div className="flex flex-wrap items-center whitespace-pre-wrap break-words">
          <span style={{ color: "#22D3EE" }} className="terminal-glow">
            {PROMPT}
          </span>
          <span className="ml-2 inline-flex flex-1 items-center">
            <span style={{ color: "#E6FFE6" }}>{input}</span>
            <span
              className="cursor-blink ml-[1px] inline-block h-[1.1em] w-[0.55em] align-middle"
              style={{ background: "#00FF00", boxShadow: "0 0 8px #00FF00" }}
              aria-hidden
            />
          </span>
        </div>
      </div>

      <input
        ref={inputRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={onKey}
        className="absolute -z-10 h-0 w-0 opacity-0"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label="terminal input"
      />
    </div>
  );
}
