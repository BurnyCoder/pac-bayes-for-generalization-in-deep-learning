# Source review

The supplied PDF and [Benjamin Guedj’s Warwick slides](https://bguedj.github.io/files/bguedj-talk-2020-warwick.pdf) have the same SHA-256 digest. The [extractor](../../src/source.py) checks this before reading tables or cropping drawings. The [recording](https://www.youtube.com/watch?v=lvLpmWYVYDY) is linked for attribution only.

| Source | Check |
| --- | --- |
| [Title and opening slides](https://bguedj.github.io/files/bguedj-talk-2020-warwick.pdf#page=1) | The title and event name carry the source links. Personal material and announcements are excluded. The workshop reference and the technical takeaway remain. |
| [Primer](https://bguedj.github.io/files/bguedj-talk-2020-warwick.pdf#page=5) | Inputs and outputs precede their product space. The sample, hypotheses and learning algorithm precede the risk measures. The optimisation problem precedes the draw from its solution. |
| [Heavy tails and proofs](https://bguedj.github.io/files/bguedj-talk-2020-warwick.pdf#page=24) | The proof on slide 28 defines the absolute difference locally. The signed differences on slides 11 and 35 retain their own definitions. |
| [Self-bounding functions](https://bguedj.github.io/files/bguedj-talk-2020-warwick.pdf#page=33) | The clause defining coordinate removal precedes both inequalities. The definition of the class precedes its use in the exponential moment bound. |
| [Neural networks](https://bguedj.github.io/files/bguedj-talk-2020-warwick.pdf#page=37) | The one-layer examples preserve their distinct dimensions. The two-layer derivation keeps the indicator, products and underbraces. On slide 46, widening the temporary PDF page exposes the remaining branches of the original drawing. |
| [Numerical results](https://bguedj.github.io/files/bguedj-talk-2020-warwick.pdf#page=48) | Both tables retain the source order, labels, precision and emphasis. The setup table restores the subscript ell from the printed slide. |
| [Additional topics and references](https://bguedj.github.io/files/bguedj-talk-2020-warwick.pdf#page=49) | The reading page retains the list of additional topics and each group of bibliography entries. |

The manual review compared the rendered slides with the transcription. [Browser tests](../../tests/page.test.mjs) check selected dependency chains, slide coverage, citation targets, the rendered table rows and references against the extracted strings, figure decoding, internal navigation and overflow. A fresh build from a Git archive using the author's PDF produced byte-identical files under `docs/` on the same machine. The checks assess fidelity to the slides. They do not independently establish the lecture’s mathematical claims.
