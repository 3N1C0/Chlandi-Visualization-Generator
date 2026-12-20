# Chladni Plates: Foundations Skill

**Purpose:** background physics for the Chladni visualization simulator. Read this before designing the solver, the mode selection, or the visual output.

**Primary source:** `source-libretexts-11.3-chladni-plates.md` in this folder (LibreTexts, *The Physics of Waves*, §11.3). Several equations were lost when the text was pasted, so check the original page for exact formulas.

---

## 1. What a Chladni plate is

- A thin square metal plate, side `L`, in the `x`–`y` plane.
- Driven **transversely** (out of plane) at its **center**, which is the origin.
- The transverse displacement is `ψ(x, y, t)`. The center oscillates at frequency `ω`.
- Visualized by sprinkling sand. Sand collects on **nodal lines**, where `ψ = 0` and the plate is still. Those lines are the visible pattern.

## 2. Problem setup

| Item | Choice in the source |
|---|---|
| Dimension | 2D, square of side `L` |
| Driving | Point-like transverse drive at origin, frequency `ω` |
| Edge condition | **Shear** boundary: slope normal to the edge is zero, `∂ψ/∂n = 0` on the edge (equation (11.81)) |
| Goal | Find `ψ` everywhere, but the physically important part is the **resonances** |

- Full forced solution is hard to write down. The practical route is to find **free-oscillation modes** that satisfy the boundary condition, then keep only those that are **nonzero at the origin**. Only those can be excited by the drive.
- The edge condition is a simplification. The source notes that the general case is more complicated.

## 3. Key ideas

1. **Resonant modes = free modes with nonzero displacement at the origin.** Modes with `ψ(0,0) = 0` are invisible to the driver.
2. **Degeneracy from symmetry.** Swapping the mode indices `(n_x, n_y) ↔ (n_y, n_x)` is a rotation of the plate and gives the same frequency. So for `n_x ≠ n_y` there are two modes at one frequency.
3. **Linear combinations matter.** Any combination of degenerate modes is also a mode. The drive selects which combination is excited.
4. **Only the sum couples.** The difference of the two degenerate modes vanishes at the origin, so only the symmetric sum is excited. Rotation invariance means the response depends only on `ω`.
5. **Moral:** when several modes share a frequency, form the linear combinations and check which ones the drive actually excites.

## 4. Mode catalogue (from the source)

Frequencies increase down the list.

| Mode | Physical meaning | Pattern in source |
|---|---|---|
| (0,0) | Whole plate moves up and down as a block | Frequency 0, no restoring force, not interesting |
| First non-trivial mode | Simple nodal cross or line pattern | Figure: first pattern |
| Next mode (not degenerate) | Boring | Figure: second pattern. Source drops modes with an index equal to 0 |
| (1,1) | Nodal pattern | Figure: Chladni pattern (1,1) |
| (2,0) | Nodal pattern | Figure: Chladni pattern (2,0) |
| indices up to 9 | Higher-order pattern | Figure 11.18 |
| (2,1) | Nodal pattern | Figure: Chladni pattern (2,1) |
| (3,1) | Nodal pattern | Figure 11.19 |

Note: the source's text for several modes was lost in the paste (the labels and the nodal-line equations). Recover them from the original page before using this table as a test case.

## 5. Excluded modes

- The source footnote says there are also modes proportional to `sin((n_x + 1/2)πx/L)` and/or `sin((n_y + 1/2)πy/L)`. These **vanish at the origin** and are never excited by the drive. Leave them out of the resonant-mode set.

## 6. Implications for the simulator

These are design notes derived from the source. They are not in the source itself.

- **Mode set:** enumerate `(n_x, n_y)` with the origin nonzero. Skip the `(0,0)` block mode and the sine-type modes from the footnote.
- **Degeneracy handling:** group modes by frequency. For each group, use the symmetric combination that is nonzero at the origin, not each mode alone. Otherwise the picture will show spurious patterns.
- **Frequency sweep:** the driven response peaks near each resonance. Sweeping `ω` through the resonances will show which pattern appears.
- **Visualization:** plot the nodal set `ψ = 0`, which is the sand pattern. Use the field magnitude `|ψ|` for the color map, and show the nodal lines on top.
- **Validation target:** the figure-referenced patterns (1,1), (2,0), (2,1), (3,1) are the reference outputs. Check the simulator against them.

## 7. Open items

- [ ] Recover the missing equations (11.81), (11.82), the frequency relation, and the nodal-line formulas from the original page.
- [ ] Confirm the coordinate convention. The source uses `x, y` with the origin at the center, but the boundary-condition expressions were lost.
- [ ] Decide whether the simulator uses the shear edge condition from the source or a free/clamped edge.
- [ ] Derive the closed-form modes for the square and check them numerically before building the solver.

## 8. Source list

1. LibreTexts, "11.3: Chladni Plates," *The Physics of Waves (Goergi)*, Ch. 11, published 2021-03-23. Local copy: `source-libretexts-11.3-chladni-plates.md`.
