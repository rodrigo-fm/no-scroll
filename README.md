# Social media feed pagination

Firefox and Chrome (Manifest V3) extension that replaces Instagram's and Reddit's infinite feed loading with a **Load more posts** button.

## Source and build contents

- `src/instagram/` and `src/reddit/` — TypeScript source code
- `manifest.json` — root development manifest
- `scripts/build.mjs` — reproducible JavaScript build script
- `scripts/clean.mjs` — removes the previous build output
- `package.json` — npm scripts and exact direct dependency versions
- `package-lock.json` — complete locked dependency tree
- `build/` — generated add-on files

The repository does not require a compiler or package-specific global installation. The build uses npm and esbuild.

## Operating system and environment requirements

A POSIX-like shell is not required: the build script is implemented with Node.js APIs.

- Operating systems: Linux, macOS, or Windows
- Node.js: 20.0.0 or newer
- npm: 8.0.0 or newer
- Internet access for the initial `npm ci` dependency download

The build was tested in Linux with Node.js 26.13.1 and npm 12.2.3. The direct build dependencies are pinned exactly:

- `esbuild` 0.28.2
- `web-ext` 10.8.0

`package-lock.json` pins the full transitive dependency tree. Run the commands from the repository root (the directory containing `package.json`).

## Step-by-step build instructions

1. Install Node.js 20 or newer.

   Using nvm on Linux or macOS:

   ```sh
   nvm install 20
   nvm use 20
   node --version
   ```

   Otherwise, install Node.js from https://nodejs.org/ and confirm it is available:

   ```sh
   node --version
   npm --version
   ```

2. Install the exact locked dependencies:

   ```sh
   npm ci
   ```

   Do not use `npm install` for the submission build; `npm ci` uses `package-lock.json` and rejects mismatched dependency manifests.

3. Create a clean build:

   ```sh
   npm run build
   ```

   This executes `scripts/clean.mjs` and `scripts/build.mjs`, bundles the Instagram and Reddit content scripts and request interceptors, and generates a standalone extension in `build/`, including the installable `build/archive.xpi` package.

## Generated files

After a successful build:

```text
build/
  manifest.json
  instagram/
    content.js
    interceptor.js
  reddit/
    content.js
    interceptor.js
  archive.xpi
```

The generated `build/manifest.json` is a standalone copy of the manifest with paths relative to `build/`. The submitted source, generated bundle, and `build/archive.xpi` package can be reconstructed exactly by running the steps above.

## Create an installable XPI

The build command creates the installable package automatically. You can also run:

```sh
npm run package
```

This cleans and rebuilds the extension, then uses `web-ext` 10.8.0 to write `build/archive.xpi`.

## Troubleshooting

- Delete `node_modules/` and repeat `npm ci` if dependencies are in an inconsistent state.
- Ensure Node.js 20 or newer is first in `PATH`.
- On Windows, run the commands in PowerShell or Command Prompt from the repository root.
