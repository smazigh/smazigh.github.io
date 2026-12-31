---
status: done
year: 2025
picture: suite
links:
  GitHub: https://github.com/smazigh/pytorch-testing-suite
---

# Testing suite

Seven small training jobs that check a GPU machine before a real one depends on it.

A new GPU machine can pass its health check and still be slow, hot or wrong under load. So I wrote seven short training loops, from a small CNN to runs across many GPUs. They make up their own data, so there's nothing to download, and they start from a shell script or SLURM.

More to come.
