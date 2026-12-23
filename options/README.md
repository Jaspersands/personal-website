# Website options

Complete personal sites to choose between. `index.html` is the street that links them all; every folder next to it is one whole site.

They are plain HTML, CSS and JavaScript with no build step, so opening a folder on any web server is enough:

```bash
python3 -m http.server 8000
```

## Moving one in

1. Copy the contents of the chosen folder over the files at the top of the repository. Keep `CNAME`, `assets/`, `cv/`, `resume/`, `llmcompression/`, `robots.txt` and `sitemap.xml`.
2. In its HTML files, delete the script tag that loads `back.js`. That is the little house button, and it only exists for comparing.
3. Delete `options/`.

## Changing one

Most sites can be edited directly. Some pages were generated from smaller pieces; the scripts and pieces are in `_sources/<folder>/`, and edits made there have to be built again.
