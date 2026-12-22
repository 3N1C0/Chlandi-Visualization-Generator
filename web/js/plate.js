/*
 * plate.js (Agent B): mode set, modal superposition, sand-density render, layouts, PNG export.
 * Loaded as a classic script. Sets window.ChladniPlate.
 * Math source of truth: sources/Chladni-plates/physics-spec.md (Sections 2, 3, 4, 6, 7).
 * Coordinates: u = x/L, v = y/L on [-1, 1]. Plate side 2L = 304.8 mm, L = 152.4 mm.
 * Items marked DESIGN are not in the sources (physics-spec G4, G5, G8, G9).
 */
(function () {
  'use strict';

  var DEFAULTS = {
    maxN: 3,              // DESIGN (G5): mode cutoff
    size: 1024,           // DESIGN (G9): pixels per tile side
    sigmaR: 0.04,         // DESIGN (G8): sand-density width, fraction of normalized amplitude
    grainPx: 2,           // DESIGN: side length of one sand grain in pixels
    grainFill: 0.92,      // DESIGN: max grain coverage at a node, so even nodes keep some white
    sandColor: '#111111',
    smallRatio: 0.6       // DESIGN: double-chain small tile ratio
  };

  /* ---------- mode set and shape ---------- */

  /* Unordered pairs nx <= ny, excluding (0,0). Includes nx = ny (physics-spec Section 4). */
  function buildModeSet(opts) {
    var maxN = (opts && opts.maxN) || DEFAULTS.maxN;
    var modes = [];
    for (var nx = 0; nx <= maxN; nx++) {
      for (var ny = nx; ny <= maxN; ny++) {
        if (nx === 0 && ny === 0) continue;
        modes.push({ nx: nx, ny: ny, N: nx * nx + ny * ny });
      }
    }
    modes.sort(function (a, b) {
      return a.N - b.N || a.nx - b.nx;
    });
    return modes;
  }

  /* Resonant psi+ (unnormalized, A = 1). Physics-spec Section 2.3. */
  function modeValue(nx, ny, u, v) {
    var pu = Math.PI * u, pv = Math.PI * v;
    if (nx === ny) {
      return 2 * Math.cos(nx * pu) * Math.cos(nx * pv);
    }
    return Math.cos(nx * pu) * Math.cos(ny * pv) + Math.cos(ny * pu) * Math.cos(nx * pv);
  }

  /* DESIGN (G4): each mode normalized by its max |psi+| on a grid, so max |psiHat| = 1. */
  var normCache = {};
  function modeMax(nx, ny) {
    var key = nx + ',' + ny;
    if (normCache[key]) return normCache[key];
    var G = 401, m = 0;
    for (var i = 0; i < G; i++) {
      var u = -1 + 2 * i / (G - 1);
      for (var j = 0; j < G; j++) {
        var v = -1 + 2 * j / (G - 1);
        var a = Math.abs(modeValue(nx, ny, u, v));
        if (a > m) m = a;
      }
    }
    normCache[key] = m > 0 ? m : 1;
    return normCache[key];
  }

  /* ---------- colors ---------- */

  function hexToRgb(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  /* ---------- tile render ---------- */

  /* Deterministic hash of a grain cell to [0, 1). Same seed and cell give the same value. */
  function hashUnit(bx, by, seed) {
    var h = Math.imul(bx, 374761393) ^ Math.imul(by, 668265263) ^ Math.imul(seed, 2147483647);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h = h ^ (h >>> 16);
    return (h >>> 0) / 4294967296;
  }

  /*
   * psi(u,v) = sum_m weight_m * psiHat_m(u,v). DESIGN (physics-spec G2): the per-mode time
   * factor cos(omega_m t) is taken as 1 for every mode, so the tile is a t = 0 snapshot. The sources
   * give psi with cos(omega t) per mode; with different omega_m the true nodal set changes in time.
   * Sand density = exp(-(psi / sigmaR)^2),
   * so sand sits near psi = 0 (nodal lines) and the plate shows where it is moving.
   * Separable cosine tables keep the per-pixel work small.
   */
  function renderTile(modeWeights, opts) {
    opts = opts || {};
    var S = opts.size || DEFAULTS.size;
    var sigmaR = opts.sigmaR || DEFAULTS.sigmaR;
    var sand = hexToRgb(opts.sandColor || DEFAULTS.sandColor);
    var grainPx = opts.grainPx || DEFAULTS.grainPx;
    var grainFill = opts.grainFill != null ? opts.grainFill : DEFAULTS.grainFill;
    var seed = opts.seed || 1;

    var maxIdx = 0;
    modeWeights.forEach(function (mw) {
      maxIdx = Math.max(maxIdx, mw.nx, mw.ny);
    });
    // Pixel centers on [-1, 1]. Square grid, so the same table serves u (x) and v (y).
    var cos = [];
    for (var n = 0; n <= maxIdx; n++) cos.push(new Float64Array(S));
    for (var i = 0; i < S; i++) {
      var c = -1 + 2 * (i + 0.5) / S;
      for (var k = 0; k <= maxIdx; k++) cos[k][i] = Math.cos(k * Math.PI * c);
    }
    var cu = cos, cv = cos;

    // Per-mode scale: weight / max|psi+|.
    var terms = modeWeights.map(function (mw) {
      return { nx: mw.nx, ny: mw.ny, w: mw.weight / modeMax(mw.nx, mw.ny) };
    });

    var canvas = document.createElement('canvas');
    canvas.width = S;
    canvas.height = S;
    var ctx = canvas.getContext('2d');
    var img = ctx.createImageData(S, S);
    var px = img.data;
    var psiRow = new Float64Array(S);

    for (var y = 0; y < S; y++) {
      // Row index y maps to v; the table lookup uses cv indexed by the same sample grid.
      var vIdx = y;
      for (var x = 0; x < S; x++) psiRow[x] = 0;
      for (var t = 0; t < terms.length; t++) {
        var tm = terms[t];
        if (tm.w === 0) continue;
        var nx = tm.nx, ny = tm.ny, wgt = tm.w;
        if (nx === ny) {
          var cyy = cv[nx][vIdx];
          for (var xa = 0; xa < S; xa++) psiRow[xa] += wgt * 2 * cu[nx][xa] * cyy;
        } else {
          var cyx = cv[nx][vIdx], cyy2 = cv[ny][vIdx];
          for (var xb = 0; xb < S; xb++) {
            psiRow[xb] += wgt * (cu[nx][xb] * cyy2 + cu[ny][xb] * cyx);
          }
        }
      }
      for (var xc = 0; xc < S; xc++) {
        // Grain coverage: near a node sand piles up, away from it the plate is bare.
        var cover = grainFill * Math.exp(-Math.pow(psiRow[xc] / sigmaR, 2));
        var bx = Math.floor(xc / grainPx), by = Math.floor(y / grainPx);
        // Only sand is painted. Every other pixel stays fully transparent.
        if (hashUnit(bx, by, seed) < cover) {
          var o = (y * S + xc) * 4;
          px[o] = sand[0];
          px[o + 1] = sand[1];
          px[o + 2] = sand[2];
          px[o + 3] = 255;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  /* ---------- layouts ---------- */

  function layoutStrip(tiles, layout, opts) {
    opts = opts || {};
    if (!tiles || !tiles.length) throw new Error('No tiles to lay out.');
    var smallRatio = opts.smallRatio || DEFAULTS.smallRatio;
    var S = tiles[0].width;

    var sizes = tiles.map(function (t, i) {
      if (layout === 'double-chain' && i % 2 === 1) {
        return Math.round(S * smallRatio);
      }
      return S;
    });

    var W, H, place;
    if (layout === 'horizontal') {
      W = S * tiles.length;
      H = S;
      place = function (i) { return { x: i * S, y: 0 }; };
    } else if (layout === 'vertical') {
      W = S;
      H = S * tiles.length;
      place = function (i) { return { x: 0, y: i * S }; };
    } else if (layout === 'double-chain') {
      W = S;
      H = sizes.reduce(function (a, b) { return a + b; }, 0);
      var offsets = [];
      var acc = 0;
      for (var i = 0; i < sizes.length; i++) {
        offsets.push(acc);
        acc += sizes[i];
      }
      place = function (idx) {
        return {
          x: Math.round((S - sizes[idx]) / 2),
          y: offsets[idx]
        };
      };
    } else {
      throw new Error('Unknown layout: ' + layout);
    }

    var out = document.createElement('canvas');
    out.width = W;
    out.height = H;
    var ctx = out.getContext('2d');
    tiles.forEach(function (tile, idx) {
      var p = place(idx);
      ctx.drawImage(tile, p.x, p.y, sizes[idx], sizes[idx]);
    });
    return out;
  }

  /* ---------- export ---------- */

  function canvasToPngBlob(canvas) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) {
        if (blob) resolve(blob);
        else reject(new Error('PNG encoding failed.'));
      }, 'image/png');
    });
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  window.ChladniPlate = {
    DEFAULTS: DEFAULTS,
    buildModeSet: buildModeSet,
    modeValue: modeValue,
    renderTile: renderTile,
    layoutStrip: layoutStrip,
    canvasToPngBlob: canvasToPngBlob,
    downloadBlob: downloadBlob
  };
})();
