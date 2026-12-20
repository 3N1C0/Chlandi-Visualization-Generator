# Source: 11.3 Chladni Plates (LibreTexts)

- **Title:** 11.3: Chladni Plates
- **Book:** The Physics of Waves (Goergi), Chapter 11 "Two and Three Dimensions"
- **URL:** https://phys.libretexts.org/Bookshelves/Waves_and_Acoustics/The_Physics_of_Waves_(Goergi)/11%3A_Two_and_Three_Dimensions/11.03%3A_Chladni_Plates
- **Author:** LibreTexts
- **Published:** 2021-03-23
- **Clipped:** 2026-12-20

> **Note on this copy:** this text was pasted from the web page. The equations
> (for example the boundary conditions (11.81), the mode forms (11.82) and the
> frequency relation) did not survive the paste, and the figures are only
> referenced by caption. The prose below is kept as written. Where an
> equation is missing it is marked `[equation missing from paste]`. Use the
> original page for the exact formulas.

---

Chladni plates are a very pretty and instructive example of a two-dimensional oscillating system. A Chladni plate is simply a square metal plate that is driven transversely at its center.

The dot in the center shows where the plate is driven in the transverse direction (out of the plane of the paper). The center, which we will take to have equilibrium position `z = 0`, moves up and down out of the plane of the paper at a frequency `ω`. Let us assume that the square sits in the `x`-`y` plane and has side `L`, and call the transverse displacement (in the `z` direction) `ψ(x, y, t)`.

In principle this is a forced oscillation problem. We could take the boundary condition at the origin to be `[equation missing from paste]` and try to find `ψ` everywhere else.

To find `ψ`, we must know the boundary condition at the edges of the plate. This depends on the details of the physics of the plate, because there are several ways that the plate can deform in response to the driving force. Just for simplicity, we will assume that the dominant deformation is **shear**, illustrated in Figure "Shear." For this kind of displacement, to avoid an infinite acceleration, the slope of the plate must go to zero on the boundary in the direction perpendicular to the boundary, or in mathematics:

`[equation (11.81) missing from paste]` on the edge, where `n̂` is a unit vector in the plane perpendicular to the edge.

While the general case is more complicated than this, we will use (11.81) for illustration. The instructive thing about Chladni plates, as we will see, is not what is happening at the edges, but what is happening in the middle!

The general solution to this forced oscillation problem is not easy to write down. However, we are primarily interested in the **resonances**. Those are the modes of free oscillation of the plate (subject to the boundary condition (11.81)) that can be excited by the driving force. These will be those modes that have nonzero values of the displacement at the origin.

The relevant free oscillation modes of the plate have the form `[equation (11.82) missing from paste]`, with `[frequency relation missing from paste]`.

If the frequencies of these modes were unique, (11.82) would be the whole story. But the interesting thing about this system is that the symmetry guarantees that there is **degeneracy**: if `n_x ≠ n_y`, there are two modes with the same frequency. We can get a physically equivalent mode by interchanging `n_x` and `n_y`, because this just corresponds to a rotation of the plate, which doesn't change the physics at all. When we have degenerate modes, then linear combinations of them are also modes, as shown in (3.117). Thus we have to ask: **which linear combinations are excited by the driving force?** Rotation invariance ensures that the response depends only on `ω`.

In particular, it is clear that the difference between the two degenerate modes `ψ_{n_x n_y} − ψ_{n_y n_x}` vanishes at the origin. **Only the sum couples to the driving force!**

These are the resonant modes of a Chladni plate.

One reason that this is amusing is that it is easy to see. If you excite the plate and sprinkle sand on it, the sand builds up in the regions where the plate is not moving, along the displacement nodes where `ψ = 0`. Thus we can get a visual picture of the zeros of `ψ`. Let's look at some of these modes (in order of increasing frequency) to see what to expect.

- **Mode (0,0):** not interesting. It corresponds to the whole plate going up and down as a block. The corresponding frequency is 0, because there is no restoring force.
- **First interesting mode:** `[mode label missing from paste]`. It vanishes along lines given by `[equation missing from paste]`, so the Chladni sand pattern looks like the diagram in Figure "The Chladni pattern for the mode" (the first pattern in the figure set).
- **Next mode:** `[mode label missing from paste]`. Because this mode is not degenerate, it does not give rise to a very interesting pattern. It vanishes at `[equation missing from paste]`, which gives the pattern shown in the next figure. "We won't consider any more of these boring modes with" (one index equal to zero).
- **Next mode:** `[mode label missing from paste]`, which vanishes along `[equation missing from paste]`, so the pattern looks like the next figure.
- **Mode (1,1):** vanishes along `[equation missing from paste]`. Figure: "The Chladni pattern for the mode (1,1)."
- **Mode (2,0):** Figure: "The Chladni pattern for the mode (2,0)."
- **Mode with indices running up to 9:** `[text partly missing from paste]`. The pattern is shown in figure 11.18.
- **Mode (2,1):** vanishes along `[equation missing from paste]`. Figure: "The Chladni pattern for the mode (2,1)."
- **Mode (3,1):** with pattern shown in figure 11.19. Figure: "The Chladni pattern for the mode (3,1)."

**Moral: When there is more than one mode with the same frequency, look at linear combinations to determine which are excited!**

---

**Footnote 5:** There are also modes proportional to `sin((n_x + 1/2)πx/L)` and/or `sin((n_y + 1/2)πy/L)`, but these vanish at the origin and are not excited by the driving force.
