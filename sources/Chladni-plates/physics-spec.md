# Physics spec: Chladni plate superposition renderer

Status: spec for coding agents A and B. Written by the physics agent from the files in `sources/Chladni-plates/` only. No outside equations are used.

Tags used below:
- **[SRC]** stated in a source file (cite the file).
- **[DERIVED]** follows from a [SRC] result by algebra. The check is shown.
- **[DESIGN]** a choice taken from `design-decisions.md` or the orchestrator plan. Not in the sources.
- **[GAP]** the sources are silent. Do not fill it from memory. The coders must use the stated placeholder, and it stays an open question.

---

## 1. Geometry and domain

- **[SRC]** Square plate in the `x`-`y` plane, side `2L`, domain `|x|, |y| <= L`, origin at the center. (`source-libretexts-11.3-chladni-plates.md`)
- **[DESIGN]** Side is 12 in = 304.8 mm, so `L = 152.4 mm`. Thickness 3 mm.
- **[DERIVED]** Work in normalized coordinates `u = x/L`, `v = y/L`, on `|u|, |v| <= 1`. The mode functions then depend only on integers and `pi*u`, `pi*v`. The physical length only enters the frequencies and the PNG scale.

## 2. Equations

### 2.1 Edge (boundary) condition
- **[SRC]** Shear condition, eq. (11.81): `n · grad(psi) = 0` on the edge. Equivalently `d(psi)/dx = 0` at `x = ±L` and `d(psi)/dy = 0` at `y = ±L`.
- **[DESIGN]** Use this condition. A free-edge model for a real steel or aluminum plate is a later change, not in beta.

### 2.2 Free modes (drive is a center point)
- **[SRC]** Free-oscillation modes, eq. (11.82):
  `psi_(nx,ny)(x,y,t) = A cos(nx*pi*x/L) cos(ny*pi*y/L) cos(omega t)`
  with `omega^2 ∝ nx^2 + ny^2`, nx and ny non-negative integers.
- **[SRC]** Proportionality constant `f` in `omega^2 = f (nx^2 + ny^2)` depends on the plate. The sources do not give it.
- **[GAP G1]** `f` (plate stiffness over density, depends on thickness, material, Poisson ratio and density) is not in the sources. Steel vs aluminum has no numbers in the sources. Consequence: no absolute frequency. The design already maps ratios only, so this gap does not block beta. Do not compute `f` from memory.

### 2.3 Degenerate pair and the resonant mode (drive selects the combination)
- **[SRC]** For `nx != ny` the two modes `psi_(nx,ny)` and `psi_(ny,nx)` share one frequency.
- **[SRC]** The sum is the only resonant combination:
  `psi+_(nx,ny)(x,y,t) = A [cos(nx pi x/L) cos(ny pi y/L) + cos(ny pi x/L) cos(nx pi y/L)] cos(omega t)`
- **[SRC]** The difference `psi-` vanishes at the origin and is not excited.
- **[DERIVED]** `psi+_(nx,ny)(0,0) = 2A` for every `(nx, ny)`, so every `psi+` is resonant.
- **[DERIVED]** For `nx = ny`, `psi+` reduces to `2A cos(nx pi x/L) cos(nx pi y/L)`. It is still nonzero at the origin, so it is a resonant mode (see Section 4, mode set).

### 2.4 Nodal lines (what the sand shows)
- **[SRC]** Sand collects where `psi = 0` (nodal lines), since the plate is still there.
- **[SRC]** Closed-form nodal sets (catalogue, LibreTexts Figs 11.15 to 11.19), with `c_x = cos(pi x/L)`, `c_y = cos(pi y/L)`:
  - (1,0): `psi+/A = c_x + c_y`. Nodal set `y = ±L ± x` (within the domain).
  - (1,1): `psi+/A = 2 c_x c_y`. Nodal set `x = ±L/2` or `y = ±L/2`.
  - (2,0): `psi+/A = cos(2 pi x/L) + cos(2 pi y/L)`. Nodal set `y = ±L/2 ± x`, or `±3L/2 ± x`.
  - (2,1): `psi+/A = c_x(2c_y^2 - 1) + c_y(2c_x^2 - 1)`. Nodal set `(c_x + c_y)(2 c_x c_y - 1) = 0`.
  - (3,1): `psi+/A = c_x(4c_y^3 - 3c_y) + (4c_x^3 - 3c_x) c_y`. Nodal set `c_x c_y (4c_x^2 + 4c_y^2 - 6) = 0`.

- **[DERIVED, source typo found]** The LibreTexts page prints the (3,1) middle line as `c_x(4c_y^3 - 3c_y) + c_y(4c_x^3 - c_x)`. The second term should be `(4c_x^3 - 3c_x) c_y`, because `cos(3 pi x/L) = 4c_x^3 - 3c_x`. The factored zero set on the page is still correct. Check: at `c_x = c_y = 1` both forms give `2`, and `c_x c_y (4c_x^2 + 4c_y^2 - 6) = 2`. Use the corrected form in any code comment. Use the page's factored form for the nodal test.
- **[DERIVED]** The (2,1) line in the source, `c_x(2c_y^2 - 1) + c_y(2c_x^2 - 1)`, checks out: expanding gives `2 c_x c_y (c_x + c_y) - (c_x + c_y) = (c_x + c_y)(2 c_x c_y - 1)`.

### 2.5 Edge condition check (for the verifier)
- **[DERIVED]** Each term has `sin(n pi x/L)` at `x = ±L`, which is `sin(±n pi) = 0` for integer n. So `d/dx psi = 0` on `x = ±L`, and by symmetry `d/dy psi = 0` on `y = ±L`. The integer-mode set satisfies (11.81) exactly.

### 2.6 Excluded functions
- **[SRC]** Footnote 5: modes proportional to `sin((nx + 1/2) pi x/L)` and/or `sin((ny + 1/2) pi y/L)` vanish at the origin. Exclude them.

## 3. Superposition (the mapping the design uses)

- **[DESIGN]** Modal superposition: the displacement is the weighted sum of the resonant modes,
  `psi(u, v) = sum over modes m of w_m * psi_hat_m(u, v)`,
  where `psi_hat_m` is a `psi+` mode normalized as in Section 3.1, and `w_m >= 0` are weights from the segment's spectrum.
- **[GAP G2b]** Time dependence. The sources write each mode with `cos(omega t)`. With modes of different `omega_m`, the sum is time-dependent, so its nodal set moves over time. The design renders a static tile by setting every `cos(omega_m t)` to 1 (a t = 0 snapshot). That is a design choice, not in the sources. Review finding R2.
- **[GAP G2]** The sources do not state that the forced response is a linear superposition of modes with independent amplitudes. They give the free modes and say the resonant ones are the only ones excited (`source-libretexts`, "resonances"). They do not give the per-mode forced amplitude, damping, or how to weight modes. The design's superposition rule is therefore an engineering assumption. The coders must implement it as stated and mark it as an assumption in the code.
- **[GAP G3]** The sources do not say how an audio frequency maps to a mode. The only usable fact is `omega^2 ∝ nx^2 + ny^2`, so a mode's frequency ratio to the base mode is `sqrt(nx^2 + ny^2)`. The base mode and its ratio to 432 Hz are design choices (Section 5).

### 3.1 Normalization of each mode (for comparing weights)
- **[GAP G4]** The sources do not normalize `psi+`. Mode maxima differ (for example `2A` for `nx = ny` and `2A` for `nx != ny` at the origin, but different maxima over the domain).
- **[DESIGN]** Normalize each mode by its own maximum `|psi+|` over a fine grid on the domain, so `psi_hat_m` has max absolute value 1. Document this as a choice.

## 4. Mode set

- **[SRC]** Include `(nx, ny)` with `psi+(0,0) != 0`. Exclude `(0,0)` (a rigid block, frequency zero, no nodal lines).
- **[SRC]** Unordered pairs: `(nx, ny)` and `(ny, nx)` give the same `psi+`, so use `nx <= ny` only.
- **[SRC, conflicting]** The source drops the `nx = ny` modes as "boring", but this is a presentation choice. By its own criterion they are resonant.
- **[DESIGN]** Beta default: include `nx = ny` modes. Flag this as an open question for the user, since the source and the physics disagree on whether they are worth showing.
- **[GAP G5]** The sources do not give a cutoff. The design has none. Beta default: unordered pairs `1 <= nx <= ny <= MAX_N` plus `(0, n)` for `1 <= n <= MAX_N`, with `MAX_N = 3`. That is 9 modes: (0,1), (0,2), (0,3), (1,1), (1,2), (1,3), (2,2), (2,3), (3,3). The source catalogue covers five of them: (1,0), (1,1), (2,0), (2,1), (3,1). Adjust with a config value. The cutoff choice is open.
- **[GAP G6]** Accidental degeneracy (different `(nx, ny)` with the same `nx^2 + ny^2`, for example (4,3) and (5,0)) is not addressed in the sources. Treat such modes as separate modes with the same frequency. Flag as open.

## 5. Mapping audio to modes (design, not sources)

- **[DESIGN]** Reference pitch 432 Hz (A4 = 432). We map ratios, not absolute Hz.
- **[DESIGN]** Base mode `(1,0)` (`N = 1`) is anchored to the reference frequency 432 Hz. Mode `m` with `N_m = nx^2 + ny^2` sits at ratio `sqrt(N_m)` to the base mode, so its anchored frequency is `432 * sqrt(N_m)`.
- **[DESIGN]** Octave folding: for an audio peak at `f`, let `q = log2(f / 432)` and fold to `[0, 1)`. For a mode, `r_m = (1/2) log2(N_m)` folded to `[0, 1)`. Use circular distance on `[0, 1)` in octaves.
- **[DESIGN]** Kernel: `w_m = sum over peaks i of a_i * exp(-d_i,m^2 / (2 sigma^2))`, with `d` the circular octave distance and `sigma = 0.02` octave (about 24 cents, tunable). `a_i` is the peak's spectral amplitude in the segment. Then normalize `sum w_m = 1`. If the total is zero (silent segment), use equal weights over the modes.
- **[GAP G7]** The sources give no basis for the kernel, sigma, the folding, or the anchor. These are design choices and must be marked as such in code and in the summary.

## 6. Nodal-line rendering rule (sand proxy)

- **[SRC]** Sand appears on nodal lines (`psi = 0`). The darkest/brightest parts follow `|psi|`.
- **[DESIGN]** Sand-density proxy: `density(u, v) = exp(-(psi(u,v) / sigma_r)^2)`, with `sigma_r` a fixed fraction of the normalized amplitude (default `0.03`, tunable). The grains are not simulated. The result is brighter near nodal lines.
- **[GAP G8]** The sources give no grain or sand model. The density function is a choice. Mark it as a proxy.

## 7. Outputs and sizes

- **[DESIGN]** 5 PNG tiles per song, one per segment, each a square tile.
- **[DESIGN]** Layouts: horizontal (5 in a row), vertical (5 in a column), double-chain (a vertical column, alternating big = 1.0 and small = 0.6 times the tile width, big-small-big-small-big).
- **[GAP G9]** Pixel size per tile and strip file format are open. Default for beta: 1024 px per tile side, PNG.

## 8. Items that do not block beta

- Material and thickness (G1) only affect frequencies, which the design maps as ratios. Not needed.
- Edge model: shear only (design).

## 9. Physics review checklist (for step 3)

The physics agent will check the code against:
1. Mode function `psi+` matches Section 2.3 exactly (with the `nx = ny` case).
2. Excluded modes in Section 2.6 and `(0,0)` are not in the set.
3. Modes are unordered pairs, and `psi-` is not used.
4. Nodal sets for (1,0), (1,1), (2,0), (2,1), (3,1) match Section 2.4 numerically.
5. Shear edge condition (Section 2.5) holds numerically on a grid.
6. Normalization and the density proxy are as stated, and the code marks them as design choices.
7. The audio-to-mode mapping matches Section 5 and is marked as an assumption.
8. The code does not use `psi-`, does not imply absolute Hz for the plate, and does not use the Enginyr single-oscillator formula.

## 10. Source reliability notes

- `source-libretexts-11.3-chladni-plates.md` is the primary source for all equations above.
- `chladni-plates-skill.md` is a summary. Its statements match the LibreTexts page, except it does not mention the (3,1) typo (Section 2.4).
- `source-enginyr-chladni-plate-experiment.md` is secondary. Its formula `f_n = (1/2 pi) sqrt(k/m)` is a single-oscillator formula. It is NOT used. Its qualitative claims (particles drift to nodes, thickness and material affect modes) are background only, and they support but do not supply G1.
