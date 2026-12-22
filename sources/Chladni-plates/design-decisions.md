# Chladni art generator: design decisions

Status: design phase. Agent plan written, not yet deployed. No code yet.

## Decided

- **Input:** a full-length, real (lyrical, human-made) song uploaded as MP3 or WAV.
- **Mapping rule:** superposition. Each segment's spectrum sets weights over resonant plate modes, and the plate displacement is the weighted sum of those modes.
- **Segment selection (replaces the song-structure cut):** the whole song is scanned in 2-second windows. Each window gets mode weights, and the 5 windows whose weight vectors are most spread out are chosen, so the tiles show different shapes and sizes. Each tile is one window. Chosen windows are shown in time order. Each song produces 5 PNG tiles.
- **Difference measure:** distance between mode-weight vectors (Euclidean, squared). Selection is farthest-point: start from the window farthest from the mean, then repeatedly add the window whose nearest chosen window is farthest away.
- **Plate:** 12 × 12 in square (304.8 mm side, `L` = 152.4 mm, domain `|x|, |y| ≤ L`), 3 mm thick. Thin-plate model, so thickness sets frequencies, not mode shapes.
- **Material:** steel or aluminum. Affects frequencies only. We map audio ratios, not absolute Hz.
- **Drive:** point drive at the center, as in the LibreTexts source.
- **Edge condition:** LibreTexts shear model, `∂ψ/∂n = 0` on the edges. A free-edge model for a real steel plate is a possible later change.
- **Sand rendering:** each pixel is a sand-density proxy, dark near nodal lines where `|ψ|` is near zero. Individual grains are not simulated.
- **Output:** 5 PNG tiles per song, then one strip PNG from a chosen layout. All PNGs are sand only on a transparent background. Double-chain is the default and most important layout.
- **Reference pitch:** 432 Hz (A4 = 432) for beta testing. Input audio is measured against it. We map ratios, not absolute Hz, so this sets the reference and does not change the physics.
- **Approval gate:** the orchestrator shows the full change list and waits for the user's approval before any code is pushed or deployed.
- **Layouts to offer:**
  - horizontal
  - vertical
  - double-chain: alternating big and small tiles, the big ones the same size as the first

## Assumed (say so if you disagree)

- No minimum spacing between picks. Spacing comes from the difference measure, since neighboring windows are usually similar. Not confirmed.
- A trailing partial window (under 2 s) is dropped.
- The earlier structural-boundary (novelty) code is kept in `web/js/audio.js` as `analyzeSongNovelty`, unused. Not confirmed as a fallback.
- **Stack:** plain HTML, CSS, and JavaScript, with the Web Audio API for decoding and FFT. No Next.js, since the app is client-side with drag and drop.
- **Beta scope:** upload, five visually distinct 2-second windows, five sand tiles, the three layouts, and PNG export.
- **Code location:** branch `claude/tender-curie-l1g7jo`.

## Agent plan (for review, not deployed)

- **Orchestrator:** owns the plan, sequences the agents, and reports to the user. It shows the full change list and waits for approval before pushing or deploying.
- **Physics agent:** reads only `sources/Chladni-plates/`. It gives the equations, the engineering basis, and the mapping from each equation to the simulator. It reviews the code after both coders finish.
- **Coding agents A and B:** each writes code from the physics agent's spec and the agreed workflow.
- **Review loop:** coders → physics review → orchestrator summary → user approval.

## Open

- **Double-chain ratio:** for example big = 1.0, small = 0.6. Gaps or labels on tiles?
- **Output size:** pixels per tile and file format for the strip.
