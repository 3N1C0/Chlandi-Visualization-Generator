# Source: 11.3 Chladni Plates (LibreTexts)

- **Title:** 11.3: Chladni Plates
- **Book:** The Physics of Waves (Goergi), Chapter 11 "Two and Three Dimensions"
- **URL:** https://phys.libretexts.org/Bookshelves/Waves_and_Acoustics/The_Physics_of_Waves_(Goergi)/11%3A_Two_and_Three_Dimensions/11.03%3A_Chladni_Plates
- **Author:** LibreTexts
- **Published:** 2021-03-23
- **Clipped:** 2026-12-20
- **Equations recovered:** 2026-12-20, from the original page (the first paste had lost them)

> **Note on this copy:** the equations below are transcribed from the LibreTexts
> page's own LaTeX, so they are exact. Figures are referenced by caption only.
> Figure numbers are 11.13 to 11.19 on the original page.

---

Chladni plates are a very pretty and instructive example of a two-dimensional oscillating system. A Chladni plate is simply a square metal plate that is driven transversely at its center. It is illustrated in Figure 11.13.

The dot in the center shows where the plate is driven in the transverse direction (out of the plane of the paper). The center, which we will take to have equilibrium position $\vec{r} = 0$, moves up and down out of the plane of the paper at a frequency $\omega$. Let us assume that the square sits in the $x$-$y$ plane and has side $2L$, and call the transverse displacement (in the $z$ direction)

$$\psi(x, y, t) \quad \text{for} \quad |x|,|y| \le L.$$

In principle this is a forced oscillation problem. We could take the boundary condition at the origin to be

$$\psi(0,0,t) = A\cos\omega t$$

and try to find $\psi$ everywhere else.

To find $\psi$, we must know the boundary condition at the edges of the plate. This depends on the details of the physics of the plate, because there are several ways that the plate can deform in response to the driving force. Just for simplicity, we will assume that the dominant deformation is **shear**, illustrated in Figure 11.14. For this kind of displacement, to avoid an infinite acceleration, the slope of the plate must go to zero on the boundary in the direction perpendicular to the boundary, or in mathematics,

$$\hat{n} \cdot \vec{\nabla}\psi = 0 \qquad (11.81)$$

on the edge, where $\hat{n}$ is a unit vector in the plane perpendicular to the edge. In this case,

$$\left.\frac{\partial}{\partial x}\psi(x,y,t)\right|_{x=\pm L} = \left.\frac{\partial}{\partial y}\psi(x,y,t)\right|_{y=\pm L} = 0.$$

While the general case is more complicated than this, we will use (11.81) for illustration. The instructive thing about Chladni plates, as we will see, is not what is happening at the edges, but what is happening in the middle!

The general solution to this forced oscillation problem is not easy to write down. However, we are primarily interested in the **resonances**. Those are the modes of free oscillation of the plate (subject to the boundary condition (11.81)) that can be excited by the driving force. These will be those modes that have nonzero values of the displacement at the origin.

The relevant free oscillation modes of the plate have the form (footnote 5)

$$\psi_{(n_x,n_y)}(x,y,t) = A\cos\frac{n_x\pi x}{L}\,\cos\frac{n_y\pi y}{L}\,\cos\omega t \qquad (11.82)$$

with

$$\omega^2 \propto n_x^2 + n_y^2.$$

If the frequencies of these modes were unique, (11.82) would be the whole story. But the interesting thing about this system is that the symmetry guarantees that there is **degeneracy**: if $n_x \ne n_y$, there are two modes with the same frequency. We can get a physically equivalent mode by interchanging $n_x \leftrightarrow n_y$, because this just corresponds to a $90^\circ$ rotation of the plate, which doesn't change the physics at all. When we have degenerate modes, then linear combinations of them are also modes, as shown in (3.117). Thus we have to ask: **which linear combinations are excited by the driving force?** Another way of saying this is summarized in (11.83). Rotation invariance ensures that $\omega^2$ depends only on $n_x^2 + n_y^2$.

In particular, it is clear that the difference

$$\psi^-_{(n_x,n_y)}(x,y,t) = A\left(\cos\frac{n_x\pi x}{L}\cos\frac{n_y\pi y}{L} - \cos\frac{n_y\pi x}{L}\cos\frac{n_x\pi y}{L}\right)\cos\omega t$$

vanishes at the origin. **Only the sum couples to the driving force!**

$$\psi^+_{(n_x,n_y)}(x,y,t) = A\left(\cos\frac{n_x\pi x}{L}\cos\frac{n_y\pi y}{L} + \cos\frac{n_y\pi x}{L}\cos\frac{n_x\pi y}{L}\right)\cos\omega t$$

These are the resonant modes of a Chladni plate.

One reason that this is amusing is that it is easy to see. If you excite the plate and sprinkle sand on it, the sand builds up in the regions where the plate is not moving, along the displacement nodes where $\psi = 0$. Thus we can get a visual picture of the zeros of $\psi$. Let's look at some of these modes (in order of increasing frequency) to see what to expect.

**Mode $\psi^+_{(0,0)}$:** not interesting. It corresponds to the whole plate going up and down as a block. The corresponding frequency is 0, because there is no restoring force.

**First interesting mode, $(n_x,n_y) = (1,0)$** (Figure 11.15):

$$\psi^+_{(1,0)}(x,y,t) = A\left(\cos\frac{\pi x}{L} + \cos\frac{\pi y}{L}\right)\cos\omega t.$$

It vanishes for $y = \pm L \pm x$, so the Chladni sand pattern looks like the diagram in Figure 11.15.

**Next mode, $(1,1)$** (Figure 11.16):

$$\psi^+_{(1,1)}(x,y,t) = 2A\cos\frac{\pi x}{L}\cos\frac{\pi y}{L}\cos\omega t.$$

Because this mode is not degenerate, it does not give rise to a very interesting pattern. It vanishes at $x = \pm\frac{L}{2}$ or $y = \pm\frac{L}{2}$, which gives the pattern shown in Figure 11.16. We won't consider any more of these boring modes with $n_x = n_y$.

**Next mode, $(2,0)$** (Figure 11.17):

$$\psi^+_{(2,0)}(x,y,t) = A\left(\cos\frac{2\pi x}{L} + \cos\frac{2\pi y}{L}\right)\cos\omega t,$$

which vanishes for $y = \pm\frac{L}{2} \pm x$ or $y = \pm\frac{3L}{2} \pm x$, so the pattern looks like Figure 11.17.

**Next, mode $(2,1)$** (Figure 11.18):

$$\psi^+_{(2,1)}(x,y,t) = A\left(\cos\frac{\pi x}{L}\cos\frac{2\pi y}{L} + \cos\frac{2\pi x}{L}\cos\frac{\pi y}{L}\right)\cos\omega t.$$

This vanishes where, with $c_x \equiv \cos(\pi x/L)$ and $c_y \equiv \cos(\pi y/L)$,

$$c_x(2c_y^2 - 1) + c_y(2c_x^2 - 1) = (c_x + c_y)(2c_xc_y - 1) = 0.$$

The pattern is shown in Figure 11.18.

**Last mode, $(3,1)$** (Figure 11.19):

$$\psi^+_{(3,1)}(x,y,t) = A\left(\cos\frac{\pi x}{L}\cos\frac{3\pi y}{L} + \cos\frac{3\pi x}{L}\cos\frac{\pi y}{L}\right)\cos\omega t,$$

vanishing where

$$c_x(4c_y^3 - 3c_y) + c_y(4c_x^3 - c_x) = 0 \;\Rightarrow\; -c_xc_y\left(4c_x^2 + 4c_y^2 - 6\right) = 0,$$

with pattern shown in Figure 11.19.

The page says "We could go on, but you should have the idea by now."

**Moral: When there is more than one mode with the same frequency, look at linear combinations to determine which are excited!**

---

**Footnote 5:** There are also modes proportional to $\sin\big((n_x+\tfrac12)\pi x/L\big)$ and/or $\sin\big((n_y+\tfrac12)\pi y/L\big)$, but these vanish at the origin and are not excited by the driving force.
