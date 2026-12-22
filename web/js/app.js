/* app.js: wiring only. The math lives in audio.js and plate.js. */
(function () {
  'use strict';

  var A = window.ChladniAudio;
  var P = window.ChladniPlate;
  var $ = function (id) { return document.getElementById(id); };
  var el = {
    file: $('file'), status: $('status'), controls: $('controls'), layout: $('layout'),
    exportStrip: $('export-strip'), tiles: $('tiles'), strip: $('strip')
  };
  var state = { tiles: [], name: 'song', run: 0 };

  /* Inside a claude.ai artifact, files can only be saved through the downloads capability. */
  var downloads = window.claude && window.claude.use ? window.claude.use('downloads') : null;

  function setStatus(text) { el.status.textContent = text; }

  function fmt(sec) {
    var t = Math.floor(sec), s = t % 60;
    return Math.floor(t / 60) + ':' + (s < 10 ? '0' : '') + s;
  }

  function save(canvas, filename) {
    P.canvasToPngBlob(canvas).then(function (blob) {
      if (!downloads) { P.downloadBlob(blob, filename); return null; }
      return downloads.then(function (d) {
        if (!d) throw new Error('Saving is not available in this view.');
        return d.save({ filename: filename, data: blob });
      });
    }).catch(function (e) {
      if (e && e.code === 'declined') return;
      setStatus('Export failed: ' + (e && e.message ? e.message : e));
    });
  }

  function refreshStrip() {
    el.strip.innerHTML = '';
    if (state.tiles.length) el.strip.appendChild(P.layoutStrip(state.tiles, el.layout.value));
  }

  function addTile(canvas, seg, index) {
    var fig = document.createElement('figure');
    var cap = document.createElement('figcaption');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'PNG';
    btn.addEventListener('click', function () {
      save(canvas, state.name + '-tile-' + (index + 1) + '.png');
    });
    cap.textContent = fmt(seg.startSec) + '-' + fmt(seg.endSec) + ' ';
    cap.appendChild(btn);
    fig.appendChild(canvas);
    fig.appendChild(cap);
    el.tiles.appendChild(fig);
  }

  function pause() {
    return new Promise(function (resolve) { setTimeout(resolve, 20); });
  }

  function processFile(file) {
    if (!file) return;
    var run = ++state.run; // a newer file makes older runs stop
    state.tiles = [];
    el.tiles.innerHTML = '';
    el.strip.innerHTML = '';
    el.controls.hidden = true;
    state.name = file.name.replace(/\.[^.]+$/, '').replace(/[^A-Za-z0-9_-]+/g, '_') || 'song';
    setStatus('Decoding...');

    A.decodeFile(file)
      .then(function (decoded) {
        setStatus('Analyzing...');
        return pause().then(function () { return A.analyzeSong(decoded, P.buildModeSet()); });
      })
      .then(function (song) {
        setStatus('Rendering...');
        return pause().then(function () {
          if (run !== state.run) return;
          state.tiles = song.segments.map(function (seg) {
            return P.renderTile(seg.weights, { seed: seg.index + 1 });
          });
          state.tiles.forEach(function (canvas, i) { addTile(canvas, song.segments[i], i); });
          el.controls.hidden = false;
          refreshStrip();
          setStatus(state.tiles.length + ' tiles from a ' + fmt(song.durationSec) + ' song.');
        });
      })
      .catch(function (err) {
        if (run !== state.run) return;
        setStatus(err && err.message ? err.message : 'Something went wrong.');
      });
  }

  el.file.addEventListener('change', function () {
    processFile(el.file.files[0]);
    el.file.value = '';
  });
  el.layout.addEventListener('change', refreshStrip);
  el.exportStrip.addEventListener('click', function () {
    save(P.layoutStrip(state.tiles, el.layout.value), state.name + '-' + el.layout.value + '.png');
  });
})();
