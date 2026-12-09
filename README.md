# Instagram Feed Pagination

Firefox and Chrome (Manifest V3) extension that replaces Instagram's infinite feed loading with a **Load more posts** button.

## Source and build contents

- `src/` — TypeScript source code
- `manifest.json` — root development manifest
- `scripts/build.mjs` — reproducible JavaScript build script
- `scripts/clean.mjs` — removes the previous build output
- `package.json` — npm scripts and exact direct dependency versions
- `package-lock.json` — complete locked dependency tree
- `build/` — generated add-on files

The repository does not require a compiler or package-specific global installation. The build uses npm and esbuild.