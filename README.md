# jongyunhur.github.io — personal site and interactive research portfolio

Static site built with [Astro](https://astro.build) 6. It replaces the earlier al-folio (Jekyll) site and keeps its URLs
(`/`, `/cv/`, `/projects/armv8-locks/`, `/assets/pdf/cv.pdf`).

| Page | Path |
|---|---|
| About | `/` |
| CV | `/cv/` |
| Projects | `/projects/` |
| Interactive portfolio: reconfigurable systolic array (EN / KO) | `/projects/reconfig-systolic/`, `/ko/projects/reconfig-systolic/` |

## Data and provenance

- The portfolio's numbers live in `src/data/reconfig/*.json`. They are written by `tools/export_portfolio_data.py` in the
  research repository (`jongyunhur/gaudi-mme-sim`) from validated result files.
- `src/data/reconfig/provenance.json` lists every source file with its sha256 and the repository commit.
- Page text never types numbers by hand; `src/lib/reconfigFacts.ts` computes them from the data.
- `src/lib/systolic.js` is a JavaScript port of the project's C++ register-level array model. `npm test` checks it against
  the C++ golden trace (`systolic_demo.json`). It also checks that the fabric links drawn per configuration equal the RTL
  generator's 25-link inventory.

## Develop

```bash
npm ci
npm run dev          # local server
npm run ci           # tests + type check + build
SITE_BASE=/newpage/ npx astro build   # build for a project-site preview path
```

Node 22 (≥ 22.12) is required. Deployment: `.github/workflows/deploy.yml` builds on every push to `main` and deploys to
GitHub Pages; the base path is `/` for the user site and `/<repo>/` otherwise.

## Notes

- The reconfigurable-array project is independent research, not affiliated with Intel; Gaudi is a trademark of Intel.
- Placement images are rendered from the routed DEF files by `tools/plot_placement.py` in the research repository.
