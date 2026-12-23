# Website options

Complete personal sites to choose between. `index.html` is the street that links them all; every folder next to it is one whole site.

Jasperpedia, the fridge, the instruction booklet and the card pack come first: they were done over around the paper, the projects, the thesis, the jobs and the bikes. The other eight are as they were.

They are plain HTML, CSS and JavaScript with no build step, so opening a folder on any web server is enough:

```bash
python3 -m http.server 8000
```

## Moving one in

1. Copy the contents of the chosen folder over the files at the top of the repository. Keep `CNAME`, `assets/`, `cv/`, `resume/`, `llmcompression/`, `robots.txt` and `sitemap.xml`.
2. In its HTML files, delete the script tag that loads `back.js`. That is the little house button, and it only exists for comparing.
3. Check the `og:image` tag, which is the picture shown when somebody shares the link. It needs a full address, `https://jaspersands.com/…`, and in `sentence/` it is still a short one, and some folders have none yet.
4. Jasperpedia only: its references cite the old jaspersands.com page. After the move the encyclopedia would be citing itself, so either drop that reference or leave it in as a joke.
5. Delete `options/`. Everything in it would otherwise be online too.

## Changing one

The camera roll, the long way, the fridge, the instruction booklet, the picnic blanket, the case study and Since 1994 are edited directly in their folders.

The card pack, the diner, the park map, the one-sentence site and Jasperpedia were generated from smaller pieces. The pieces and scripts are in `_sources/<folder>/`. The scripts still hold the paths of the machine they were written on, so change those at the top before running one. For a small correction it is easier to edit the finished page.
