# Journal entries

Add entries beside this file using:

`YYYY-MM-DD_<slug>_<topic-slug>_vNN.md`

Dates and versions go in the file name. Do not create date folders or version folders. Each entry needs front matter:

```
---
date: YYYY-MM-DD
title: What changed
topic: <topic-slug>
evidence: Drive file id, or none
generated: false
unverified: What is not confirmed
---
```

State what changed, the evidence, what is unverified, and the next step. Set `generated: true` for renders, CAD, simulations, and generated images. Delete this README once a real entry exists. The site generator rejects unexpected files inside a published project's `Journal/` folder.
