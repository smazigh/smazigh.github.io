# Notes

Plain HTML, CSS and one script. No build step, no packages, nothing loaded from another site.

## Preview

```
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Links start with `/`, so opening the files directly does not work.

Check links, meta tags, contrast, page weight, sitemap and feed:

```
node tools/check.mjs
```

It also lists every open TODO.

## Publish

1. Fill in or delete the TODOs below. They show in yellow on the pages.
2. Merge this branch into `main`.
3. The Pages workflow that is already in the repo runs the check and uploads the files as they are. No settings change.

If the old site still shows up, reload once more. The old theme installed a service worker that answers from its own cache. `sw.min.js` replaces it, clears that cache and removes itself. Keep that file for a year or so.

To go back, revert the merge. The old theme and posts are untouched in the history.

## Facts still missing

| Page | What |
| --- | --- |
| About | Current role, in one line |
| About | How you got from front ends to GPUs, in two or three sentences |
| Contact | An email address, if you want one here |
| Contact | What people should write to you about |
| PyTorch testing suite | One real run with the GPU model and the numbers |
| A ring all-reduce | The table of times from real GPUs |
| Energy schedules | What happened to it after the thesis, and who used it |
| Both outline drafts | Measurements from a real GPU |

## Read these before you publish

They are written in your voice, but they come from reading the public repos:

- **"What I would change"** on all three project pages. Each point is something the code really does, but the opinion is a proposal.
- **"My bachelor's thesis at KIT."** Taken from the repo name (BA), a commit message and the start page of the app, which names the institute.
- **The two outline drafts.** They are listed under Writing, marked as drafts and hidden from search engines. Delete them if you would not write them.

Two things to decide:

- `LICENSE` still names the author of the old theme's starter kit. Put your own name there or remove the file.
- The old site's tagline, "Solving problems, one at a time.", now sits in the footer.

## Where the facts come from

| Fact | Source |
| --- | --- |
| Name, Ireland, LinkedIn | public GitHub profile |
| X account, article, photo | the site as it was |
| 7 workloads, three ways to start them | `workloads/` and `deployment/` in pytorch-testing-suite |
| 279 test functions | counted in `tests/` of the same repo |
| Timer stops before the GPU is done | `gpu_burnin.py` and the FP32 loop in `mixed_precision.py`: `end_iteration()` comes before `loss.item()` |
| AMP waits inside the step | `scaler.step()` calls `.item()` in PyTorch's `grad_scaler.py` (read at v2.1.0) |
| The 95% target is never read | `target_utilization` appears in `config.yaml` and in no Python file |
| Only GPU 0 reports in distributed runs | `ddp_training.py`, `fsdp_training.py`: metrics are kept on rank 0 |
| Six prototypes, June to August 2019 | folders and commits in BA_webdev |
| 3.5 second wait, timed progress bar | `App.vue` and `Home.vue` in IAI_Framework_BA_Mazigh |
| Bar chart of one resource | `sp.json` in BA_webdev |
| Ring costs, slow link costs | worked out in the model, then run with real processes: `python3 tools/ring_test.py`, 25 December 2026, two-core machine, no GPU |

## How the type works

Weight shows how much has arrived. On the home page a thin letter holds one GPU's share and a black one holds all of them. The same rule runs through the site: titles get heavier as you read, finished articles are black, and drafts are thin.

It works because Azeret Mono gives every letter the same width at every weight, so nothing moves when a letter gets heavier. The font files hold only the characters used here (basic Latin and common punctuation), and the vertical metrics are set so capitals sit in the middle of a line. Azeret Mono and Atkinson Hyperlegible Next are both under the SIL Open Font License 1.1.

The colours are those of fibre cable jackets: aqua, yellow and heather violet. They sit at the top of `assets/site.css`.

## Add an article

1. Copy `posts/the-reality-of-llms-today/` to `posts/your-title/` and edit it: title, description, canonical and `og:` tags, date, text.
2. Add it to `writing/index.html` and `index.html`.
3. Add it to `feed.xml` and `sitemap.xml`.
4. Run `node tools/check.mjs`. It says what you forgot.

To finish a draft, move its folder to `posts/`, remove the `noindex` line and the "Outline draft" label, and drop `class="thin"` from its list entries.
