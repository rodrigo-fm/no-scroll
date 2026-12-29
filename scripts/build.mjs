import { mkdir, readFile, writeFile } from "node:fs/promises";
import { build } from "esbuild";

await mkdir("build/instagram", { recursive: true });
await mkdir("build/reddit", { recursive: true });
await mkdir("build/youtube_mobile", { recursive: true });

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
  build({
    entryPoints: ["src/reddit/main.ts"],
    bundle: true,
    platform: "browser",
    format: "iife",
    outfile: "build/reddit/content.js",
  }),
  build({
    entryPoints: ["src/reddit/request_interceptor.ts"],
    bundle: true,
    platform: "browser",
    format: "iife",
    outfile: "build/reddit/interceptor.js",
  }),
  build({
    entryPoints: ["src/youtube_mobile/main.ts"],
    bundle: true,
    platform: "browser",
    format: "iife",
    outfile: "build/youtube_mobile/content.js",
  }),
  build({
    entryPoints: ["src/youtube_mobile/request_interceptor.ts"],
    bundle: true,
    platform: "browser",
    format: "iife",
    outfile: "build/youtube_mobile/interceptor.js",
  }),
]);

const manifest = await readFile("manifest.json", "utf8");
await writeFile(
  "build/manifest.json",
  manifest.replaceAll("build/instagram/content.js", "instagram/content.js")
    .replaceAll("build/instagram/interceptor.js", "instagram/interceptor.js")
    .replaceAll("build/reddit/content.js", "reddit/content.js")
    .replaceAll("build/reddit/interceptor.js", "reddit/interceptor.js")
    .replaceAll("build/youtube_mobile/content.js", "youtube_mobile/content.js")
    .replaceAll("build/youtube_mobile/interceptor.js", "youtube_mobile/interceptor.js"),
);
