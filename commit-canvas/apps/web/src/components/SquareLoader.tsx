"use client";

import { useEffect, useState } from "react";

const LEVEL_COLORS = ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"];

export function SquareLoader({ label }: { label?: string }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setStep((s) => (s + 1) % 5);
    }, 180);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="inline-flex items-center gap-2">
      <div className="flex items-center gap-[3px]" aria-label="Loading">
        {[0, 1, 2, 3, 4].map((idx) => {
          const active = idx <= step;
          const color = active ? LEVEL_COLORS[idx] : "#161b22";
          return (
            <span
              key={idx}
              className="h-3 w-3 rounded-[2px] border border-[#30363d] transition-colors duration-150"
              style={{ backgroundColor: color }}
            />
          );
        })}
      </div>
      {label ? <span className="text-xs text-[#8b949e]">{label}</span> : null}
    </div>
  );
}
