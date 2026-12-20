# Chladni Plates: Foundations Skill

**Purpose:** background physics for the Chladni visualization simulator. Read this before designing the solver, the mode selection, or the visual output.

**Primary source:** `source-libretexts-11.3-chladni-plates.md` in this folder (LibreTexts, *The Physics of Waves*, §11.3). The equations there were recovered from the original page's LaTeX, so they are exact.

---

## 1. What a Chladni plate is

- A thin square metal plate in the `x`–`y` plane, side **2L**, occupying `|x|, |y| ≤ L`. The origin is the center.
- Driven **transversely** (out of plane) at its **center**: `ψ(0,0,t) = A cos ωt`.
- The transverse displacement is `ψ(x, y, t)`.
- Visualized by sprinkling sand. Sand collects on **nodal lines**, where `ψ = 0` and the plate is still. Those lines are the visible pattern.

## 2. Problem setup

| Item | Choice in the source |
|---|---|
| Dimension | 2D square, side `2L`, domain `\|x\|, \|y\| ≤ L` |
| Driving | Point-like transverse drive at origin, `ψ(0,0,t) = A cos ωt` |
| Edge condition (11.81) | **Shear** boundary: `n̂·∇ψ = 0` on the edge, i.e. `∂ψ/∂x = 0` at `x = ±L` and `∂ψ/∂y = 0` at `y = ±L` |
| Goal | Find `ψ` everywhere, but the physically important part is the **resonances** |

- The full forced solution is hard to write down. The practical route is to find **free-oscillation modes** that satisfy (11.81), then keep only those that are **nonzero at the origin**. Only those can be excited by the drive.
- The edge condition is a simplification. The source notes that the general case is more complicated.

## 3. Key formulas

**Free modes (11.82):**

$$\psi_{(n_x,n_y)}(x,y,t) = A\cos\frac{n_x\pi x}{L}\,\cos\frac{n_y\pi y}{L}\,\cos\omega t$$

**Frequency relation:** `ω² ∝ n_x² + n_y²`. The page writes this as `ω² = f(n_x² + n_y²)` with `f` a constant that depends on the plate.

**Degenerate pair and resonant (symmetric) combination:**

$$\psi^{\pm}_{(n_x,n_y)} = A\left(\cos\tfrac{n_x\pi x}{L}\cos\tfrac{n_y\pi y}{L} \pm \cos\tfrac{n_y\pi x}{L}\cos\tfrac{n_x\pi y}{L}\right)\cos\omega t$$

- `ψ⁻` vanishes at the origin, so it is **not** excited.
- `ψ⁺` is the resonant mode. Only this one couples to the drive.

## 4. Key ideas

1. **Resonant modes = free modes with nonzero displacement at the origin.** Modes with `ψ(0,0) = 0` are invisible to the driver.
2. **Degeneracy from symmetry.** Swapping `n_x ↔ n_y` is a `90°` rotation of the plate and gives the same frequency. So for `n_x ≠ n_y` there are two modes at one frequency.
3. **Linear combinations matter.** Any combination of degenerate modes is also a mode. The drive selects which combination is excited.
4. **Only the sum couples.** Rotation invariance means the response depends only on `n_x² + n_y²`.
5. **Moral:** when several modes share a frequency, form the linear combinations and check which ones the drive actually excites.

## 5. Mode catalogue (from the source, with exact forms)

Nodal lines are where `ψ⁺ = 0`. Figure numbers are from the original page.

| Mode | Resonant form `ψ⁺` | Nodal lines | Figure |
|---|---|---|---|
| (0,0) | constant in space | none; the whole plate moves as a block, frequency 0 | not shown |
| (1,0) | `A(cos(πx/L) + cos(πy/L))` | `y = ±L ± x` | 11.15 |
| (1,1) | `2A cos(πx/L) cos(πy/L)` | `x = ±L/2` or `y = ±L/2`. Not degenerate, so boring | 11.16 |
| (2,0) | `A(cos(2πx/L) + cos(2πy/L))` | `y = ±L/2 ± x` or `y = ±3L/2 ± x` | 11.17 |
| (2,1) | `A(cos(πx/L)cos(2πy/L) + cos(2πx/L)cos(πy/L))` | `(c_x + c_y)(2c_x c_y − 1) = 0`, with `c_x = cos(πx/L)`, `c_y = cos(πy/L)` | 11.18 |
| (3,1) | `A(cos(πx/L)cos(3πy/L) + cos(3πx/L)cos(πy/L))` | `c_x c_y (4c_x² + 4c_y² − 6) = 0` | 11.19 |

The source drops modes with `n_x = n_y` as uninteresting, since those are not degenerate.

## 6. Excluded modes

- Footnote 5: there are also modes proportional to `sin((n_x + 1/2)πx/L)` and/or `sin((n_y + 1/2)πy/L)`. These **vanish at the origin** and are never excited by the drive. Leave them out of the resonant-mode set.

## 7. Implications for the simulator

These are design notes derived from the source. They are not in the source itself.

- **Mode set:** enumerate `(n_x, n_y)` with `ψ⁺(0,0) ≠ 0`. Skip `(0,0)` as a block mode and the sine-type modes from footnote 5.
- **Degeneracy handling:** for `n_x ≠ n_y`, use `ψ⁺` only, never `ψ⁻` alone. Otherwise the picture shows spurious patterns.
- **Frequency sweep:** the driven response peaks near each resonance. Sweeping `ω` through the resonances shows which pattern appears.
- **Visualization:** plot the nodal set `ψ = 0`, which is the sand pattern. Use `|ψ|` for the color map and overlay the nodal lines.
- **Validation target:** the closed-form nodal lines in section 5 are the test cases. Check the simulator's nodal lines for (1,0), (1,1), (2,0), (2,1), (3,1) against them.
- **Note on the (1,1) case:** the source calls it boring because it is not degenerate. It is still a valid resonant mode and a good first test.

## 8. Open items

- [x] Recover the equations (11.81), (11.82), the frequency relation, and the nodal-line formulas from the original page. Done 2026-12-20.
- [ ] Decide whether the simulator uses the shear edge condition from the source or a free or clamped edge.
- [ ] Decide whether to keep the square at side `2L` (as the source has it) or rescale to side `L`.
- [ ] Verify the closed-form modes numerically (for example, check that `∇ψ · n̂ = 0` on the edges) before building the solver.

## 9. Source list

1. LibreTexts, "11.3: Chladni Plates," *The Physics of Waves (Goergi)*, Ch. 11, published 2021-03-23. https://phys.libretexts.org/Bookshelves/Waves_and_Acoustics/The_Physics_of_Waves_(Goergi)/11%3A_Two_and_Three_Dimensions/11.03%3A_Chladni_Plates. Local copy: `source-libretexts-11.3-chladni-plates.md`.
