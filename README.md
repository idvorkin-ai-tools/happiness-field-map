# Trying to Measure Happiness

A field map of how researchers measure happiness: four kinds of happiness (in the moment, life evaluation, meaning and purpose, emotional health), the instruments for each, why one number fails, how to choose a few measures to track your own life, and an in-browser self-check.

Live: https://idvorkin-ai-tools.github.io/happiness-field-map/

- `index.html`: the spine (the four kinds, why one number fails, the three arcs, sources).
- `parts/p01.html` to `parts/p04.html`: two selves; in the moment; verdicts; meaning and flourishing.
- `parts/p05.html`: the comparison table and the cadence picker (`cadence.js`).
- `parts/p06.html`: the self-check (`selfcheck.js`). Answers are kept in the browser's localStorage under `happiness-selfcheck-v1` and are never sent anywhere; the page has no form submission and makes no requests of its own.
- `paper.css`, `nav.js`: the shared field-map stylesheet and page selector.

Static HTML, no build step. Not medical advice.

## Licences

This site is non-commercial.

- The WHO-5 statements and answer labels on `parts/p06.html` are from World Health Organization, *The World Health Organization-Five Well-Being Index (WHO-5)*, Geneva: WHO, 2024, licensed [CC BY-NC-SA 3.0 IGO](https://creativecommons.org/licenses/by-nc-sa/3.0/igo/). The page's adaptation of them is shared under the same licence. WHO does not endorse this site.
- The Satisfaction With Life Scale is © Diener, Emmons, Larsen & Griffin (1985), *Journal of Personality Assessment* 49(1), 71–75, https://doi.org/10.1207/s15327752jpa4901_13, free for non-commercial use with this credit.
- The PERMA-style questions were written for this site and are not the PERMA-Profiler.
- Everything else is original explanation that links to its sources.
