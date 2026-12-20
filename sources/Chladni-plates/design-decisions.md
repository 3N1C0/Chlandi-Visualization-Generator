# Chladni art generator: design decisions

Status: brainstorming. No code yet.

## Decided

- **Input:** a full-length, real (lyrical, human-made) song uploaded as MP3 or WAV.
- **Mapping rule:** superposition. Each segment's spectrum sets weights over resonant plate modes, and the plate displacement is the weighted sum of those modes.
- **Segments:** cut at song structure (verse, chorus, and so on), capped at 5 per song. Each song produces 5 PNG tiles, one per segment.
- **Plate:** 12 × 12 in square (304.8 mm side, `L` = 152.4 mm, domain `|x|, |y| ≤ L`), 3 mm thick. Thin-plate model, so thickness sets frequencies, not mode shapes.
- **Material:** steel or aluminum. Affects frequencies only. We map audio ratios, not absolute Hz.
- **Drive:** point drive at the center, as in the LibreTexts source.
- **Sand rendering:** each pixel is a sand-density proxy, dark near nodal lines where `|ψ|` is near zero. Individual grains are not simulated.
- **Output:** 5 PNG tiles per song, then one strip PNG from a chosen layout.
- **Layouts to offer:**
  - horizontal
  - vertical
  - double-chain: alternating big and small tiles, the big ones the same size as the first

## Assumed (say so if you disagree)

- When a song has more than 5 structural sections, keep the 4 strongest boundaries and merge the rest. Segments will not be equal in length.
- The LibreTexts shear edge condition (`∂ψ/∂n = 0`) is the starting model. A free-edge model for a real steel plate is a later option.

## Open

- **Edge condition:** keep the LibreTexts shear model, or switch to free edges?
- **Double-chain ratio:** for example big = 1.0, small = 0.6. Gaps or labels on tiles?
- **Output size:** pixels per tile and file format for the strip.
