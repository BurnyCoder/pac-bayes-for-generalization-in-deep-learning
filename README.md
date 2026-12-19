# A (condensed) primer on PAC-Bayesian Learning followed by News from the PAC-Bayes frontline

[![PAC-Bayesian lecture page showing the generalisation plot, section navigation and opening of Part I](assets/lecture.png)](https://burnycoder.github.io/pac-bayes-for-generalization-in-deep-learning/)

[Read the lecture on GitHub Pages](https://burnycoder.github.io/pac-bayes-for-generalization-in-deep-learning/) · [Original slides](https://bguedj.github.io/files/bguedj-talk-2020-warwick.pdf) · [Warwick CS Colloquium recording](https://www.youtube.com/watch?v=lvLpmWYVYDY)

Benjamin Guedj gave this talk on October 29, 2020. The page draws its technical content entirely from the slides. It brings definitions forward to where readers need them and keeps each proof’s notation with that proof. The title links to the PDF and the event name links to the recording.

## Rebuild and check the page

The checked-in [page](docs/index.html) works directly in a browser. To rebuild it, use [Node.js](https://nodejs.org/) 24, [uv](https://docs.astral.sh/uv/) with Python 3.13 or newer, and [Poppler](https://poppler.freedesktop.org/) with `pdftotext` and `pdftoppm` on your path. The original build used Poppler 26.11.0.

```sh
npm ci
npx playwright install chromium --only-shell
npm run build
npm test
npm run serve
```

Open [the local preview](http://127.0.0.1:4187/). To run the same browser checks on a deployment, set `PAGE_URL` to its address before running `npm test`.

## Source and publication

- [The extractor](src/source.py) verifies the PDF against a SHA-256 digest before reading it. It looks for a matching PDF in the project root and downloads the author’s copy to `tmp/` if needed. Poppler extracts the figures, result rows and bibliography.
- [Part I](src/primer.html), [Part II bounds](src/bounds.html) and [neural networks](src/networks.html) contain the transcribed material. The `data-slide` attributes identify its source. See the [source review](reports/reviews/source-fidelity.md) for the checks.
- [The build](src/build.mjs) renders the equations to HTML and MathML with [KaTeX](https://katex.org/docs/api). The fonts, styles and figures use relative paths. Reading the lecture requires no client-side math renderer.
- [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) publishes `/docs` from `main`. Rebuild after changing source files and commit the resulting page and assets with the source.
