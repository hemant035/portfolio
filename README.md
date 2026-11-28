# Hemant Adhikari — Graphic & Brand Design Portfolio

A modular **React 19 + Vite** portfolio built on the [hailee-portfolio-website](https://github.com/S44WN/hailee-portfolio-website) layout with **Cloudinary** media hosting and sync scripts.

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Cloudinary Workflow

Your Cloudinary credentials and source work folder path (`WORK_SOURCE_DIR`) are stored locally in `.env` (gitignored). See `.env.example` for the variable template.

- **Push local work to Cloudinary + refresh manifest:**
  ```bash
  npm run cloudinary:push
  ```
  Uploads any new files from `WORK_SOURCE_DIR` (or pass `--dir=/path/to/folder`, plus `--overwrite` to replace existing files) into `hemant-portfolio/` on Cloudinary, automatically compresses images above 9.5 MB, and refreshes `src/data/cloudinaryManifest.json`.

- **Pull latest assets uploaded directly to Cloudinary:**
  ```bash
  npm run cloudinary:pull
  ```
  Syncs all assets under `hemant-portfolio/` (`profile`, `case-study`, `print-collateral`, `freelancing`, `documents`) from Cloudinary into `src/data/cloudinaryManifest.json`. Any newly added images in those folders automatically appear in the portfolio Work section.

## Customize Details

Edit `src/data/portfolioData.js` to update your bio, social links, contact info, testimonials, or accent color preset (`Purple`, `Blue`, `Pink`, `Teal`).
