import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  target: "node18",
  dts: false,
  clean: true,
  noExternal: ["@commit-canvas/core"],
  banner: {
    js: "#!/usr/bin/env node",
  },
});
