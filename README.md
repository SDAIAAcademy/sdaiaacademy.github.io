# SDAIA Academy course catalog: public site

This folder is the built public site of the SDAIA Academy course catalog, in English (`en/`) and Arabic (`ar/`).

**It is generated. Do not edit it by hand.** Every file here is written by a build tool from the Academy's private catalog data, and the next build overwrites any manual change and removes any file it did not write. To change a page, change the catalog data or the tool, then build again.

- `index.html` opens the language used last; `en/` and `ar/` hold the same pages at the same paths.
- `llms.txt` and `llms-full.txt` (and `ar/llms.txt`, `ar/llms-full.txt`) describe the learning paths for AI assistants; every course page and the paths page have a Markdown twin (`.md`) next to it.
- `courses/` holds the AthkaX entry of every course as JSON, in both languages, and `metadata/meta.json` its labels. The metadata page reads these files, so it needs a web server; every other page also works from disk.
- Links between pages are relative, and nothing is loaded from another host.
- The pages under `tracks/` and `extras/` are the addresses of earlier versions of the site; each sends the visitor to the learning paths or to the course.
- `404.html` is the page shown for an unknown address, and `.nojekyll` makes the host serve the files as they are.
