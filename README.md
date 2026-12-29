# Exact Cover Mosaic Register

An independent recreational geometry puzzle for a three-row, four-column symbolic mosaic. Block any cells and choose allowable horizontal/vertical two-cell dominoes. The register enumerates every complete cover and displays one deterministic actual witness with no gaps or overlap. No physical material, cutting, resource allocation, navigation or real-world claims.

![Original domino mosaic illustration](site/art/register.svg)

[Open the register](https://brajesh31-dev.github.io/exact-cover-mosaic-register/) · [Model](docs/MODEL.md) · [Sources](docs/PROVENANCE.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Testing](docs/TESTING.md)

## Compose a puzzle

The grid contains twelve cells in row-major order. Each native checkbox blocks exactly one cell; unchecking makes that cell available. The orientation selector allows both, horizontal only, vertical only, or no dominoes. Apply accepts a distinct draft; Undo restores the previous applied board and mode; Reset returns to the full board with both orientations. The draft result updates immediately and does not change applied state. History is limited to32 in-memory snapshots.

| Preset | Free cells | Allowed orientation | Complete covers |
|---|---:|---|---:|
| Full board | 12 | Both | 11 |
| One hole | 11 | Both | 0 |
| Horizontal | 12 | Horizontal | 1 |
| Vertical | 12 | Vertical | 0 |
| All blocked | 0 | None | 1 |
| Two holes R1C1 and R1C2 | 10 | Both | 7 |

The full board has eleven distinct placement covers, counting fixed-grid orientations and positions rather than identifying board symmetries. The initial witness places six horizontal dominoes. The one-hole board cannot be completely covered because a domino covers two cells; vertical-only mode cannot cover the full three-row board because each column has odd length. The all-blocked board has exactly one empty cover even with no allowed tile types. An impossible nonempty board has zero covers and no witness. These are mathematically different states.

## Actual exact-cover search

Represent blocked cells by a twelve-bit mask, free cells by 4095 XOR that mask. The mode bits independently permit horizontal or vertical placement. For a nonempty remaining mask, choose its least-index free cell. Because earlier cells are unavailable, the legal candidate dominoes occupying it can only use the immediate right neighbor if in the same row, or the immediate lower neighbor if within the grid. Require both bits free and the corresponding orientation permitted. Recurse after removing both cells. At an empty mask, count one complete cover and retain that witness if no earlier witness exists. Every complete cover chooses exactly one candidate at each first free cell, eliminating order permutations.

The independent oracle creates every adjacent two-cell placement by comparing Manhattan distances between all unordered pairs of cells. There are seventeen possible placements. Exhaust all 2^17 placement subsets once; discard overlapping subsets and record their exact combined cell mask and orientations. For each of 4096 possible blocked masks and four orientation modes, count subsets with exactly the free-cell mask and no disallowed orientation. Cross-check complete count, free count, actual chosen witness adjacency and permitted mode, no duplicate coverage, no blocked or omitted cells.

SVG uses viewBox208×164, cell origin x=16+44(column), y=16+44(row). Each horizontal witness rectangle is84×40 inset two units, vertical40×84 inset two units. The underlying cell grid remains visible; blocked cells have an X mark, complete witness rectangles span exactly adjacent cell pairs. The point-pair witness table provides exact symbolic positions. No-cover boards show free and blocked cells without partial placements.

```mermaid
flowchart TD
 A[Draft blocked cells and orientations] --> B[Free-cell mask]
 B --> C{All free cells covered?}
 C -- Yes --> D[Count cover and store first witness]
 C -- No --> E[First free cell]
 E --> F[Permitted adjacent domino]
 F --> B
 D --> G[Exact count and actual mosaic]
 G --> H[Apply / undo / reset]
```

## Run and verify

Serve site directory over HTTP; runtime has no dependencies. Node24 npm test enumerates all 16,384 states against the independent 131,072-placement-subset oracle, asserts actual witness partition and exact fixtures, invalid input and transaction history. Hosted browser checks actual horizontal and vertical SVG rectangles, blocked cells, witness table, native keyboard checkbox and touch, draft isolation, impossible and empty boards, all presets, Apply/Undo/Reset, four widths × two motion settings, strict viewport/local table scroll, custom404 and no errors. These are intended gates until actual hosted evidence.

## Sources and limits

MIT mathematics [combinatorics notes on tilings](https://math.mit.edu/~rstan/papers/comb.pdf), section on domino tilings, factual adjacent-square and counting concept. All examples, independently written model, UI and artwork are original. No copied figures or code. NASA broad independent educational inspiration only, no official entry or affiliation. Symbolic puzzle, no actual measurements, resources, users, data persistence, external runtime or audio.

[Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Support](SUPPORT.md) · [Notice](NOTICE.md). Public source availability does not grant a distribution license.

## Observed hosted verification (2026-12-29 UTC)
Exact source commit `ede7b03582aed0acaa8c809ab87327c9262e1bcd` passed [GitHub Pages](https://github.com/brajesh31-dev/exact-cover-mosaic-register/actions/runs/52557736322) including all three Node suites, the hosted Chromium fixture and deployment. [CodeQL](https://github.com/brajesh31-dev/exact-cover-mosaic-register/actions/runs/52557736246) scanned four of four JavaScript files, two of two Actions files and one of one HTML file, with results uploaded. A second independent model used row-profile dynamic programming: enumerate incoming/outgoing vertical masks per row, determine whether remaining runs admit horizontal dominoes, and transfer counts across rows. All 16,384 board and orientation states, 409,568 transitions, 2,365 real witness tiles and 66,464 assertions passed. Sum of solution counts over all blocked masks for none/horizontal/vertical/both orientations was 1/125/81/823.

Direct deployed browser observed full board twelve free cells, eleven covers and six real horizontal witness rectangles; first pair0–1 at (18,18,84,40). Native Space on cell0 retained focus and created draft eleven free/zero covers, actual blocker mark `M 28 28 l20 20 m0 -20 l-20 20` while applied remained full. Apply updated the null-witness table; Undo restored. Horizontal-only returned one cover, vertical-only full returned zero, all-blocked returned one empty cover and two-hole returned seven covers. Blocking the entire last row and selecting vertical produced eight free cells/one cover/four actual vertical dominoes, first pair0–4 at (18,18,40,84). Reset restored initial state, zero history. Artwork loaded, no application console errors or document overflow observed. At inspection main only, zero open PRs/issues and zero open code-scanning, Dependabot, malware and secret-scanning alerts. This is a checkpoint observation, not a guarantee of future security.
