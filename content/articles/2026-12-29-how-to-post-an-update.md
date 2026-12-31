---
draft: true
---

# How to post a project update

Every project is one file in `content/projects`. To post an update, open it and add a heading with the date. Then write what happened.

```
## 2026-12-30

It took three steps before it fell over.
```

That is the whole job. The update appears on the project's page, and the project moves to the top of the rack.

## Finishing a project

Change `status: running` to `status: done`. Its lights go out and it moves down the rack, under the ones still running.

## Starting a new one

A project needs a status, a title and one sentence:

```
---
status: running
picture: ./photo.jpg
---

# My project

One sentence about it.
```

The picture is optional. A drawing or a photo with a clear background works best, and the page turns it into sand by itself. Without one, the sand writes the project's name.
