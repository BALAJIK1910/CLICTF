import { useEffect, useState } from "react";

const CHARS = "01ABCDEF0123456789xX$#%*<>/\\";

function randStream(len: number) {
  let s = "";
  for (let i = 0; i < len; i++) s += CHARS[Math.floor(Math.random() * CHARS.length)];
  return s;
}

export function CryptoRain({ columns = 60 }: { columns?: number }) {
  const [cols, setCols] = useState<
    { left: number; delay: number; duration: number; text: string; opacity: number }[]
  >([]);

  useEffect(() => {
    setCols(
      Array.from({ length: columns }, (_, i) => ({
        left: (i / columns) * 100,
        delay: -Math.random() * 8,
        duration: 6 + Math.random() * 10,
        text: randStream(60),
        opacity: 0.25 + Math.random() * 0.4,
      })),
    );
  }, [columns]);


  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {cols.map((c, i) => (
        <div
          key={i}
          className="rain-col absolute top-0 whitespace-pre text-[12px] leading-[14px] font-mono"
          style={{
            left: `${c.left}%`,
            animationDelay: `${c.delay}s`,
            animationDuration: `${c.duration}s`,
            color: "#00FF66",
            opacity: c.opacity,
            textShadow: "0 0 6px rgba(0,255,100,0.6)",
            writingMode: "vertical-rl",
          }}
        >
          {c.text}
        </div>
      ))}
    </div>
  );
}
