/*
 * audio.js (Agent A): decode, segmentation, FFT, peak extraction, mode weights.
 * Loaded as a classic script. Sets window.ChladniAudio.
 * Math source of truth: sources/Chladni-plates/physics-spec.md (Sections 5 and 3).
 * Items marked DESIGN are not in the sources (physics-spec G3, G7).
 */
(function () {
  'use strict';

  var CONFIG = {
    REF_HZ: 432,          // DESIGN: reference pitch, A4 = 432. Used for ratios only.
    MAX_SEGMENTS: 5,      // DESIGN: tiles per song
    WINDOW_S: 2,          // DESIGN: scan window length; each tile is one window
    MAX_BOUNDARIES: 4,    // DESIGN: 4 boundaries give 5 segments
    FRAME: 2048,          // FFT size (power of two), Hann window
    HOP: 1024,
    MIN_DURATION_S: 15,   // DESIGN: shorter songs are rejected
    MIN_SEGMENT_S: 8,     // DESIGN: minimum spacing between boundaries and from song edges
    NOVELTY_WIN_S: 4,     // DESIGN: window on each side of a frame for the novelty curve
    FMIN_HZ: 50,
    FMAX_HZ: 4000,
    PEAKS_PER_SEGMENT: 24,
    SIGMA_OCT: 0.02,      // DESIGN (G7): kernel width in octaves (about 24 cents)
    BANDS: 64,            // log-spaced bands for the novelty features
    BAND_LO_HZ: 50,
    BAND_HI_HZ: 8000
  };

  /* ---------- decoding ---------- */

  function decodeFile(file) {
    if (!file) {
      return Promise.reject(new Error('No file was selected.'));
    }
    // OfflineAudioContext decodes without an audio output device, so it works
    // where no sound card is available (for example in headless browsers).
    var Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!Ctx) {
      return Promise.reject(new Error('This browser does not support the Web Audio API.'));
    }
    return file.arrayBuffer().then(function (buf) {
      if (!buf.byteLength) {
        throw new Error('The file is empty.');
      }
      var ctx = new Ctx(1, 1, 44100);
      return ctx.decodeAudioData(buf).then(
        function (audio) {
          return toMono(audio);
        },
        function () {
          throw new Error('Could not decode this file. Use an MP3 or WAV file.');
        }
      );
    });
  }

  function toMono(audio) {
    var n = audio.length;
    var chans = audio.numberOfChannels;
    var mono = new Float32Array(n);
    for (var c = 0; c < chans; c++) {
      var data = audio.getChannelData(c);
      for (var i = 0; i < n; i++) {
        mono[i] += data[i] / chans;
      }
    }
    return {
      sampleRate: audio.sampleRate,
      durationSec: n / audio.sampleRate,
      mono: mono
    };
  }

  /* ---------- FFT (iterative radix-2, in place) ---------- */

  function makeFFT(n) {
    var levels = Math.round(Math.log2(n));
    if (1 << levels !== n) throw new Error('FFT size must be a power of two.');
    var cosT = new Float64Array(n / 2);
    var sinT = new Float64Array(n / 2);
    for (var i = 0; i < n / 2; i++) {
      cosT[i] = Math.cos(2 * Math.PI * i / n);
      sinT[i] = Math.sin(2 * Math.PI * i / n);
    }
    var rev = new Uint32Array(n);
    for (var k = 0; k < n; k++) {
      var r = 0;
      for (var b = 0; b < levels; b++) r |= ((k >>> b) & 1) << (levels - 1 - b);
      rev[k] = r;
    }
    return function fft(re, im) {
      for (var a = 0; a < n; a++) {
        var j = rev[a];
        if (j > a) {
          var tr = re[a]; re[a] = re[j]; re[j] = tr;
          var ti = im[a]; im[a] = im[j]; im[j] = ti;
        }
      }
      for (var size = 2; size <= n; size *= 2) {
        var half = size / 2;
        var step = n / size;
        for (var start = 0; start < n; start += size) {
          for (var t = 0, idx = 0; t < half; t++, idx += step) {
            var cr = cosT[idx], ci = -sinT[idx];
            var p = start + t, q = p + half;
            var xr = re[q] * cr - im[q] * ci;
            var xi = re[q] * ci + im[q] * cr;
            re[q] = re[p] - xr; im[q] = im[p] - xi;
            re[p] += xr; im[p] += xi;
          }
        }
      }
    };
  }

  var FRAME = CONFIG.FRAME;
  var HALF = FRAME / 2;
  var fft = makeFFT(FRAME);
  var hann = new Float64Array(FRAME);
  for (var w = 0; w < FRAME; w++) hann[w] = 0.5 - 0.5 * Math.cos(2 * Math.PI * w / (FRAME - 1));

  /* Magnitude spectrum (bins 0..HALF) of the frame starting at sample `start`. */
  function frameMagnitude(mono, start, out, re, im) {
    for (var i = 0; i < FRAME; i++) {
      var s = start + i < mono.length ? mono[start + i] : 0;
      re[i] = s * hann[i];
      im[i] = 0;
    }
    fft(re, im);
    for (var k = 0; k <= HALF; k++) {
      out[k] = Math.sqrt(re[k] * re[k] + im[k] * im[k]) / FRAME;
    }
    return out;
  }

  /* ---------- analysis ---------- */

  /*
   * Visual-variation selection (DESIGN, current method). The song is scanned in full
   * WINDOW_S-second windows. Each window gets mode weights (same mapping as the tiles).
   * The MAX_SEGMENTS windows whose weight vectors are most spread out are kept, then
   * ordered by time. Each tile is one window. A trailing partial window is dropped.
   */
  function analyzeSong(decoded, modes) {
    var sr = decoded.sampleRate;
    var mono = decoded.mono;
    var duration = decoded.durationSec;
    if (duration < CONFIG.MIN_DURATION_S) {
      throw new Error('Song is too short (' + duration.toFixed(1) + ' s). At least ' +
        CONFIG.MIN_DURATION_S + ' s is needed.');
    }
    if (!modes || !modes.length) {
      throw new Error('A mode set is required for analysis.');
    }

    var frameCount = Math.max(1, Math.floor((mono.length - FRAME) / CONFIG.HOP) + 1);
    var framesPerWin = Math.max(1, Math.round(CONFIG.WINDOW_S * sr / CONFIG.HOP));
    var winCount = Math.floor(frameCount / framesPerWin);
    if (winCount < CONFIG.MAX_SEGMENTS) {
      throw new Error('Song is too short to pick ' + CONFIG.MAX_SEGMENTS + ' windows.');
    }

    var windows = [];
    for (var w = 0; w < winCount; w++) {
      var f0 = w * framesPerWin, f1 = f0 + framesPerWin;
      var peaks = segmentPeaks(mono, sr, f0, f1, frameCount);
      windows.push({
        w: w,
        peaks: peaks,
        weights: mapSegmentToModes({ peaks: peaks }, modes)
      });
    }

    var chosen = selectDistinct(windows.map(function (x) { return x.weights.map(function (m) { return m.weight; }); }),
      CONFIG.MAX_SEGMENTS);
    chosen.sort(function (a, b) { return a - b; });

    var segments = chosen.map(function (i, s) {
      var win = windows[i];
      var startSec = win.w * CONFIG.WINDOW_S;
      return {
        index: s,
        windowIndex: win.w,
        startSec: startSec,
        endSec: Math.min(duration, startSec + CONFIG.WINDOW_S),
        peaks: win.peaks,
        weights: win.weights
      };
    });

    return {
      durationSec: duration,
      method: 'visual-variation',
      windowSec: CONFIG.WINDOW_S,
      boundariesSec: [],
      segments: segments
    };
  }

  /*
   * Farthest-point selection on weight vectors. Start from the vector farthest from the mean,
   * then repeatedly add the vector whose nearest chosen vector is farthest away.
   * Ties go to the earlier window. Returns indices into `vecs`.
   */
  function selectDistinct(vecs, k) {
    var n = vecs.length;
    if (n <= k) {
      var all = [];
      for (var a = 0; a < n; a++) all.push(a);
      return all;
    }
    var dim = vecs[0].length;
    var mean = new Float64Array(dim);
    for (var i = 0; i < n; i++) for (var d = 0; d < dim; d++) mean[d] += vecs[i][d] / n;

    function dist2(x, y) {
      var s = 0;
      for (var q = 0; q < dim; q++) { var z = x[q] - y[q]; s += z * z; }
      return s;
    }

    var first = 0, best = -1;
    for (var j = 0; j < n; j++) {
      var dm = dist2(vecs[j], mean);
      if (dm > best) { best = dm; first = j; }
    }
    var chosen = [first];
    var minD = new Float64Array(n);
    for (var p = 0; p < n; p++) minD[p] = dist2(vecs[p], vecs[first]);

    while (chosen.length < k) {
      var pick = -1, far = -1;
      for (var c = 0; c < n; c++) {
        if (chosen.indexOf(c) !== -1) continue;
        if (minD[c] > far) { far = minD[c]; pick = c; }
      }
      if (pick < 0) break;
      chosen.push(pick);
      for (var r = 0; r < n; r++) {
        var nd = dist2(vecs[r], vecs[pick]);
        if (nd < minD[r]) minD[r] = nd;
      }
    }
    return chosen;
  }

  /*
   * Earlier novelty-based method (structural boundaries). Not called by the current pipeline;
   * kept as a fallback in case structure-based cuts are wanted again.
   */
  function analyzeSongNovelty(decoded) {
    var sr = decoded.sampleRate;
    var mono = decoded.mono;
    var duration = decoded.durationSec;
    if (duration < CONFIG.MIN_DURATION_S) {
      throw new Error('Song is too short (' + duration.toFixed(1) + ' s). At least ' +
        CONFIG.MIN_DURATION_S + ' s is needed.');
    }

    var frameCount = Math.max(1, Math.floor((mono.length - FRAME) / CONFIG.HOP) + 1);
    var bandOf = bandMap(sr);
    var NB = CONFIG.BANDS;

    // Pass 1: log-band features per frame.
    var feats = new Float64Array(frameCount * NB);
    var mag = new Float64Array(HALF + 1), re = new Float64Array(FRAME), im = new Float64Array(FRAME);
    var counts = new Float64Array(NB);
    for (var t = 0; t < frameCount; t++) {
      frameMagnitude(mono, t * CONFIG.HOP, mag, re, im);
      var base = t * NB;
      for (var b = 0; b < NB; b++) { counts[b] = 0; }
      for (var k = 1; k <= HALF; k++) {
        var band = bandOf[k];
        if (band < 0) continue;
        feats[base + band] += mag[k];
        counts[band] += 1;
      }
      for (var bb = 0; bb < NB; bb++) {
        feats[base + bb] = counts[bb] ? Math.log(1 + 100 * feats[base + bb] / counts[bb]) : 0;
      }
    }

    // Center each band over the song so cosine distance reacts to change, not level.
    for (var b2 = 0; b2 < NB; b2++) {
      var mean = 0;
      for (var t2 = 0; t2 < frameCount; t2++) mean += feats[t2 * NB + b2];
      mean /= frameCount;
      for (var t3 = 0; t3 < frameCount; t3++) feats[t3 * NB + b2] -= mean;
    }

    var boundaryFrames = findBoundaries(feats, frameCount, NB, sr);
    var method = 'novelty';
    if (boundaryFrames === null) {
      method = 'equal-split';
      boundaryFrames = [];
      for (var k2 = 1; k2 < CONFIG.MAX_SEGMENTS; k2++) {
        boundaryFrames.push(Math.round(k2 * frameCount / CONFIG.MAX_SEGMENTS));
      }
    }

    var edges = [0].concat(boundaryFrames, [frameCount]);
    var segments = [];
    for (var s = 0; s < edges.length - 1; s++) {
      var f0 = edges[s], f1 = edges[s + 1];
      var startSec = f0 * CONFIG.HOP / sr;
      var endSec = s === edges.length - 2 ? duration : f1 * CONFIG.HOP / sr;
      segments.push({
        index: s,
        startSec: startSec,
        endSec: endSec,
        peaks: segmentPeaks(mono, sr, f0, f1, frameCount)
      });
    }

    return {
      durationSec: duration,
      method: method,
      boundariesSec: boundaryFrames.map(function (f) { return f * CONFIG.HOP / sr; }),
      segments: segments
    };
  }

  /* Bin -> band index, or -1 when outside the band range. */
  function bandMap(sr) {
    var out = new Int32Array(HALF + 1);
    var lo = Math.log(CONFIG.BAND_LO_HZ), hi = Math.log(CONFIG.BAND_HI_HZ);
    for (var k = 0; k <= HALF; k++) {
      var f = k * sr / FRAME;
      if (f < CONFIG.BAND_LO_HZ || f > CONFIG.BAND_HI_HZ) { out[k] = -1; continue; }
      var b = Math.floor((Math.log(f) - lo) / (hi - lo) * CONFIG.BANDS);
      out[k] = Math.min(CONFIG.BANDS - 1, Math.max(0, b));
    }
    return out;
  }

  /*
   * Novelty-based boundaries (DESIGN). Returns an array of frame indices sorted in time,
   * of length MAX_BOUNDARIES, or null when fewer boundaries are found (caller uses equal split).
   * When more than MAX_BOUNDARIES candidates exist, the strongest are kept and the rest merged.
   */
  function findBoundaries(feats, T, NB, sr) {
    var W = Math.max(1, Math.round(CONFIG.NOVELTY_WIN_S * sr / CONFIG.HOP));
    var minSpacing = Math.max(1, Math.round(CONFIG.MIN_SEGMENT_S * sr / CONFIG.HOP));
    if (T < 2 * W + 2) return null;

    // Prefix sums for windowed means.
    var P = new Float64Array((T + 1) * NB);
    for (var t = 0; t < T; t++) {
      for (var b = 0; b < NB; b++) P[(t + 1) * NB + b] = P[t * NB + b] + feats[t * NB + b];
    }
    var left = new Float64Array(NB), right = new Float64Array(NB);

    var nov = new Float64Array(T);
    var lo = Math.max(W, minSpacing), hi = T - Math.max(W, minSpacing);
    for (var f = lo; f <= hi; f++) {
      var nl = 0, nr = 0;
      for (var bb = 0; bb < NB; bb++) {
        left[bb] = (P[f * NB + bb] - P[(f - W) * NB + bb]) / W;
        right[bb] = (P[(f + W) * NB + bb] - P[f * NB + bb]) / W;
        nl += left[bb] * left[bb];
        nr += right[bb] * right[bb];
      }
      var dot = 0;
      for (var b3 = 0; b3 < NB; b3++) dot += left[b3] * right[b3];
      var denom = Math.sqrt(nl * nr);
      nov[f] = denom > 1e-12 ? 1 - dot / denom : 0;
    }

    // Local maxima, strongest first, greedy spacing.
    var cands = [];
    for (var c = lo + 1; c < hi; c++) {
      if (nov[c] > nov[c - 1] && nov[c] >= nov[c + 1] && nov[c] > 0) {
        cands.push({ f: c, s: nov[c] });
      }
    }
    cands.sort(function (a, b) { return b.s - a.s; });

    var chosen = [];
    for (var i = 0; i < cands.length && chosen.length < CONFIG.MAX_BOUNDARIES; i++) {
      var ok = true;
      for (var j = 0; j < chosen.length; j++) {
        if (Math.abs(chosen[j] - cands[i].f) < minSpacing) { ok = false; break; }
      }
      if (ok) chosen.push(cands[i].f);
    }
    if (chosen.length < CONFIG.MAX_BOUNDARIES) return null;
    chosen.sort(function (a, b) { return a - b; });
    return chosen;
  }

  /* Average magnitude spectrum over a segment, then peak picking with parabolic interpolation. */
  function segmentPeaks(mono, sr, f0, f1, frameCount) {
    var avg = new Float64Array(HALF + 1);
    var mag = new Float64Array(HALF + 1), re = new Float64Array(FRAME), im = new Float64Array(FRAME);
    var n = 0;
    var last = Math.min(f1, frameCount);
    for (var t = f0; t < last; t++) {
      frameMagnitude(mono, t * CONFIG.HOP, mag, re, im);
      for (var k = 0; k <= HALF; k++) avg[k] += mag[k];
      n++;
    }
    if (n === 0) return [];
    for (var k2 = 0; k2 <= HALF; k2++) avg[k2] /= n;

    var kLo = Math.max(1, Math.ceil(CONFIG.FMIN_HZ * FRAME / sr));
    var kHi = Math.min(HALF - 1, Math.floor(CONFIG.FMAX_HZ * FRAME / sr));
    var peaks = [];
    for (var k3 = kLo; k3 <= kHi; k3++) {
      var a = avg[k3 - 1], b = avg[k3], g = avg[k3 + 1];
      if (b > a && b >= g && b > 0) {
        var denom = a - 2 * b + g;
        var p = denom !== 0 ? 0.5 * (a - g) / denom : 0;
        p = Math.max(-0.5, Math.min(0.5, p));
        peaks.push({
          freqHz: (k3 + p) * sr / FRAME,
          amp: b - 0.25 * (a - g) * p
        });
      }
    }
    peaks.sort(function (x, y) { return y.amp - x.amp; });
    peaks = peaks.slice(0, CONFIG.PEAKS_PER_SEGMENT);
    var maxAmp = peaks.length ? peaks[0].amp : 0;
    for (var i = 0; i < peaks.length; i++) {
      peaks[i].amp = maxAmp > 0 ? peaks[i].amp / maxAmp : 0;
    }
    return peaks;
  }

  /* ---------- peak-to-mode mapping (DESIGN, physics-spec Section 5) ---------- */

  function fold(x) {
    return x - Math.floor(x);
  }

  function circularDistance(a, b) {
    var d = Math.abs(a - b);
    return Math.min(d, 1 - d);
  }

  /*
   * Mode m sits at ratio sqrt(N_m) to the base mode (1,0), which is anchored to REF_HZ.
   * In octaves, that is 0.5 * log2(N_m). Peaks fold to octave position log2(f / REF_HZ).
   * Weight = sum over peaks of amp * Gaussian(circular octave distance; SIGMA_OCT).
   */
  function mapSegmentToModes(segment, modes, opts) {
    opts = opts || {};
    var sigma = opts.sigmaOct || CONFIG.SIGMA_OCT;
    var peaks = (segment && segment.peaks) || [];
    var ref = CONFIG.REF_HZ;
    var raw = modes.map(function (m) {
      var pos = fold(0.5 * Math.log2(m.N));
      var w = 0;
      for (var i = 0; i < peaks.length; i++) {
        var q = fold(Math.log2(peaks[i].freqHz / ref));
        var d = circularDistance(q, pos);
        w += peaks[i].amp * Math.exp(-(d * d) / (2 * sigma * sigma));
      }
      return w;
    });
    var total = raw.reduce(function (a, b) { return a + b; }, 0);
    return modes.map(function (m, i) {
      var weight = total > 0 ? raw[i] / total : 1 / modes.length;
      return { nx: m.nx, ny: m.ny, N: m.N, weight: weight };
    });
  }

  window.ChladniAudio = {
    CONFIG: CONFIG,
    decodeFile: decodeFile,
    analyzeSong: analyzeSong,
    mapSegmentToModes: mapSegmentToModes,
    // Exposed for tests only.
    _internal: { makeFFT: makeFFT, toMono: toMono, findBoundaries: findBoundaries, segmentPeaks: segmentPeaks, selectDistinct: selectDistinct }
  };
})();
