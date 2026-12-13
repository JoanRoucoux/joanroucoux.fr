# joanroucoux.fr

Joan Roucoux: Angular application generated from [angular-starter-web](https://github.com/JoanRoucoux/angular-starter-web) v1.6.0.

## Getting started

```bash
pnpm install    # installs dependencies
pnpm start      # dev server on http://localhost:4200
```

## Scripts

| Script                     | Description                                           |
| -------------------------- | ----------------------------------------------------- |
| `pnpm start`               | Dev server                                            |
| `pnpm run build`           | Production build into `dist/`                         |
| `pnpm test`                | Unit tests (Vitest)                                   |
| `pnpm run test:coverage`   | Unit tests with coverage report and thresholds        |
| `pnpm run e2e`             | End-to-end tests (Playwright)                         |
| `pnpm run lint`            | Lint (ESLint, includes Sheriff module boundaries)     |
| `pnpm run format`          | Format the whole project (Prettier)                   |
| `pnpm run check:prerender` | Check the prerendered HTML in `dist/` (after `build`) |
| `pnpm run cv`              | Regenerate the two CV PDFs in `public/cv/`            |

## Next steps

- Deploy: pushing to `main` runs `.github/workflows/deploy.yml` (image on GHCR, files in `deploy/` copied to the VPS, Caddy snippet installed in the shared proxy). Visit statistics are read on demand from the masked Caddy access log:

  ```bash
  ssh vps 'docker run --rm --network none --mount type=volume,src=proxy_caddy-data,dst=/data,volume-subpath=logs,readonly --entrypoint sh allinurl/goaccess:1.11@sha256:4772d048ad67c9480104a1e12c035e7cecdae1212f8ed503da5465d27773d6a7 -c "{ cat /data/joanroucoux.fr*.log; zcat /data/joanroucoux.fr*.log.gz 2>/dev/null; } | goaccess - --log-format=CADDY --no-progress -o html"' > report.html
  ```

- Pages live in `src/app/features/site/`: the home page at its root and the legal notice in `legal/`. Route paths come from `SITE_PATHS` in `contract/site-paths.ts`; copy lives in `src/i18n/site/<lang>.json`, and every key exists in both languages. See "Adding a page to a feature" in [AGENTS.md](AGENTS.md).
- UI components come from the [`@joanroucoux/jr-ui`](https://github.com/JoanRoucoux/jr-ui) library (`@joanroucoux/jr-ui/<entry>` imports): the home page only holds copy, routes and layout. It ships the technology icons as SVG files, copied to `/tech/` by an `angular.json` assets entry. Bump it with `pnpm add @joanroucoux/jr-ui@<version>`, then run the full pipeline and compare the screenshots. `provideJrNavigate` in `app-config.ts` routes library links through the Router, the site keeps its own `@font-face` rules (same family names, never the library `fonts.css`), and library CSS is unlayered, so site CSS never restyles a component.
- Fonts: Bricolage Grotesque (opsz, wght) and Geist (wght) variable woff2 files plus Rubik 700 in `public/fonts/` (subsetted to the glyphs the copy needs), from the `@fontsource-variable/bricolage-grotesque` 5.3.0, `@fontsource-variable/geist` 5.3.0 and `@fontsource/rubik` 5.3.0 packages (OFL licences alongside).
- Icons: square crop of `background.webp` (7680x4320), run once from the folder holding the source image, no script:

```bash
pnpm dlx sharp-cli@5.3.0 -i background.webp -o public/favicon-32.png extract 192 4032 1536 1536 -- resize 32 32
pnpm dlx sharp-cli@5.3.0 -i background.webp -o public/apple-touch-icon.png extract 192 4032 1536 1536 -- resize 180 180 --palette --compressionLevel 9
```

`public/favicon-48.png`, `icon-192.png` and `icon-512.png` are palette PNGs scaled from `apple-touch-icon.png` (the 192 and 512 are upscales: regenerate them from the source image with the same crop for crisper icons), and `favicon.ico` embeds the 16, 32 and 48 px versions.

- Images: the Cairn screenshots are converted from the PNG files of the Cairn repository, run once from the folder holding them, no script:

```bash
pnpm dlx sharp-cli@5.3.0 -i dashboard-dark.png -o public/images/cairn/dashboard-desktop.webp --quality 82
pnpm dlx sharp-cli@5.3.0 -i mobile-dashboard-dark.png -o public/images/cairn/dashboard-mobile.webp --quality 82
```

The other screens follow the same pattern (`allocation-dark` and `mobile-holdings-dark`, `holding-dark` and `mobile-holding-dark`).

See [AGENTS.md](AGENTS.md) for the architecture, conventions and testing guidelines.
