# seif-mazigh.com

The whole site is written in Markdown, in [`content/`](content). Change a file, push, and it is live a minute later. You never have to touch the code to change the words.

## Add something

| | |
|---|---|
| **An article** | [New file in `content/articles`](https://github.com/smazigh/smazigh.github.io/new/main/content/articles?filename=YYYY-MM-DD-my-title.md&value=%23%20My%20title%0A%0AFirst%20paragraph.%0A). The date is in the file's name. |
| **A project** | [New file in `content/projects`](https://github.com/smazigh/smazigh.github.io/new/main/content/projects?filename=my-project.md&value=---%0Astatus%3A%20running%0A---%0A%0A%23%20My%20project%0A%0AOne%20sentence%20about%20it.%0A). Optional lines: `picture: ./photo.jpg`, `year: 2026`, `order: 1` to put it first, and `links:` with a name and an address on each line under it. |
| **A project update** | Open the project's file and add `## 2026-12-30` with a few lines under it. |
| **A finished project** | In its file, change `status: running` to `status: done`. |
| **A job** | New file in `content/work`, and its logo in `src/assets/logos`. |

Articles and projects sort themselves, draw their own picture in sand, and get their own page. A project without a picture gets its name written in sand.

## Change something

| File | What it holds |
|---|---|
| `site.yaml` | the title, the address, the words offered next to grep, the GoatCounter code (delete the line to stop counting visits), and the order of the sections. Delete a line to hide a section |
| `home.md` | the name, the line under it, and what is next |
| `work/` | one file per job. `line` is the sentence under the chords, the text below is the deep dive, and the numbers under `fields` are the dots in the chart, 0 to 3 |
| `projects/`, `articles/` | one file each. `draft: true` keeps an article off the site: the two how-tos in there are drafts, for you |
| `music.md`, `scales.md` | the music panel, and a table with every scale: one row, one spoke |
| `about.md`, `road.md`, `things.md`, `things/` | the three panels of About |
| `contact.md` | the hello, the email address and the links |
| `end.md` | the last lines, the copyright and the disclaimer |

In `home.md`, a link such as `[violinist](sand:violin)` turns the sand into that picture. A typo stops the build with the name of the file and what is wrong, and the live site stays as it was.

## Run it

```
npm install
npm run dev
```

## How it is made

[Astro](https://astro.build) turns `content/` into plain pages. There is no framework in the browser.

```
content/          the words
src/sections/     one file per section: its markup and its look
src/pages/        the long page, the article page, the project page
src/client/       what moves. Each section loads its own script when you get near it
src/sand/         the engine, and one file of pictures per section
public/sand/      the shapes the grains fall into
```

To add a section: write `content/name.md`, make `src/sections/Name.astro`, and add `name` to the list in `site.yaml`.

Violin recordings from [tonejs-instruments](https://github.com/Makefully-Studios/tonejs-instruments), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), retuned.
