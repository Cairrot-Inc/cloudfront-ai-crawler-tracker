import { build } from "esbuild";

await build({
  entryPoints: ["src/index.ts"],
  bundle: true,
  platform: "node",
  target: "node20",
  outdir: "dist",
  format: "cjs",
  define: {
    "process.env.POST_URL": JSON.stringify(
      process.env.POST_URL || "https://api.cairrot.com/api/v1/ua/log",
    ),
    "process.env.API_TOKEN": JSON.stringify(process.env.API_TOKEN || ""),
  },
});

console.log("Build complete: dist/index.js");
