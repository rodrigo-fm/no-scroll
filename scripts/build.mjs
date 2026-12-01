import { mkdir, readFile, writeFile } from "node:fs/promises";
import { build } from "esbuild";

await mkdir("build/instagram", { recursive: true });

await Promise.all([
  build({
    entryPoints: ["src/instagram/main.ts"],
    bundle: true,
    platform: "browser",
    format: "iife",
    outfile: "build/instagram/content.js",
  }),
  build({
    entryPoints: ["src/instagram/request_interceptor.ts"],
    bundle: true,
    platform: "browser",
    format: "iife",
    outfile: "build/instagram/interceptor.js",
  }),
]);

const manifest = await readFile("manifest.json", "utf8");
await writeFile(
  "build/manifest.json",
  manifest.replaceAll("build/instagram/content.js", "instagram/content.js")
    .replaceAll("build/instagram/interceptor.js", "instagram/interceptor.js"),
);
