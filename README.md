# jongyunhur.github.io

Source of my personal website: <https://jongyunhur.github.io/>

A small Jekyll site with a hand-written layout and stylesheet. It uses no theme and no JavaScript framework.

| Page | Source |
|---|---|
| About (`/`) | `_pages/about.md` |
| CV (`/cv/`, PDF at `/assets/pdf/cv.pdf`) | `_pages/cv.md`, `assets/pdf/cv.pdf` |
| Projects (home page `#projects`, one page each at `/projects/<name>/`) | `_projects/*.md` |
| 404 | `_pages/404.md` |

## Where things are

- `_data/profile.yml` holds the content: contact details, education, publications, experience and awards. The About and CV pages render it through `_includes/profile-entries.liquid` and `_includes/profile-publications.liquid`.
- `_layouts/default.liquid` is the page frame: header, navigation, dark-mode toggle and footer. `_layouts/page.liquid` is used for simple pages.
- `assets/css/profile.css` is the only stylesheet. It defines light and dark colour tokens.
- `_cv/cv.tex` is the LaTeX source of the CV PDF.
- `_projects/*.md` hold the project pages. `importance` sets their order on the home page, and `_includes/project-list.liquid` renders the list.
- `_data/placement_maps.yml` lists the layout images used on the reconfigurable-array project page.

## Build locally

```bash
bundle install
bundle exec jekyll serve   # http://localhost:4000
```

## Deployment

`.github/workflows/deploy.yml` builds the site on every pull request. A push to `main` builds it and deploys it to GitHub Pages.
