---
status: done
year: 2026
picture: ring
---

# Ring all-reduce

How GPUs add up what they learned, without a middleman.

When several GPUs train one model, each works out its own correction, and every one of them needs the sum. Send it all through one GPU and that one becomes the bottleneck. Put them in a ring and each only ever talks to its neighbour. The catch: one slow link and the whole ring waits for it.

More to come.
