import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#0d1117",
        surface: "#161b22",
        border: "#30363d",
        "gh-0": "#161b22",
        "gh-1": "#0e4429",
        "gh-2": "#006d32",
        "gh-3": "#26a641",
        "gh-4": "#39d353",
        "text-primary": "#e6edf3",
        "text-muted": "#8b949e",
      },
      fontFamily: {
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        square: "2px",
      },
    },
  },
  plugins: [],
};

export default config;
