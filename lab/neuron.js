/* Leaky integrate-and-fire neuron demo.

   Model:   tau * dV/dt = -(V - E_L) + R * I
   Rule:    when V reaches the threshold, record a spike and reset V.
   Method:  forward Euler with a fixed time step.
   Units:   simplified/illustrative (not a physiological fit). */
(function () {
  'use strict';

  var E_L = -70;          // resting (leak) potential, mV
  var V_RESET = -68;      // potential right after a spike, mV
  var R = 18;             // mV per unit of input current
  var DT = 0.5;           // time step, ms
  var DURATION = 200;     // simulated time, ms
  var Y_MIN = -75, Y_MAX = -35;   // plotted voltage range, mV

  var $ = function (id) { return document.getElementById(id); };
  var currentEl = $('current'), tauEl = $('tau'), thresholdEl = $('threshold');
  var canvas = $('plot');
  if (!canvas || !currentEl || !tauEl || !thresholdEl) return;
  var ctx = canvas.getContext('2d');

  function simulate(current, tau, threshold) {
    var target = E_L + R * current;   // steady-state voltage if there were no spiking
    var v = E_L, trace = [], spikes = [];
    for (var i = 0; i <= DURATION / DT; i++) {
      trace.push(v);
      v += (DT / tau) * (target - v);
      if (v >= threshold) { spikes.push((i + 1) * DT); v = V_RESET; }
    }
    return { trace: trace, spikes: spikes };
  }

  function draw(sim, threshold) {
    var W = canvas.clientWidth, H = canvas.clientHeight;
    var left = 46, right = 14, top = 14, bottom = 48;
    var xw = W - left - right, yh = H - top - bottom;
    var X = function (t) { return left + (t / DURATION) * xw; };
    var Y = function (v) {
      var c = Math.max(Y_MIN, Math.min(Y_MAX, v));
      return top + ((Y_MAX - c) / (Y_MAX - Y_MIN)) * yh;
    };
    var fs = W < 520 ? 11 : 13;

    ctx.clearRect(0, 0, W, H);
    ctx.font = fs + 'px system-ui, sans-serif';

    // grid + axis labels
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(166,190,215,.18)';
    ctx.fillStyle = '#9eafc3';
    ctx.textAlign = 'right';
    for (var val = -70; val <= -40; val += 10) {
      ctx.beginPath(); ctx.moveTo(left, Y(val)); ctx.lineTo(W - right, Y(val)); ctx.stroke();
      ctx.fillText(String(val), left - 8, Y(val) + 4);
    }
    ctx.textAlign = 'center';
    for (var t = 0; t <= DURATION; t += 50) {
      ctx.beginPath(); ctx.moveTo(X(t), top); ctx.lineTo(X(t), H - bottom); ctx.stroke();
      ctx.fillText(String(t), X(t), H - bottom + fs + 5);
    }
    ctx.fillStyle = '#d1ddea';
    ctx.fillText('Time (ms)', left + xw / 2, H - 8);
    ctx.textAlign = 'left';
    ctx.fillText('mV', 6, top + 4);

    // threshold
    ctx.strokeStyle = '#e9bd79'; ctx.lineWidth = 1.6; ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.moveTo(left, Y(threshold)); ctx.lineTo(W - right, Y(threshold)); ctx.stroke();
    ctx.setLineDash([]);

    // spikes: drawn from threshold up to the top of the plot
    ctx.strokeStyle = '#bee4fb'; ctx.lineWidth = 2;
    sim.spikes.forEach(function (ts) {
      ctx.beginPath(); ctx.moveTo(X(ts), Y(threshold)); ctx.lineTo(X(ts), Y(Y_MAX)); ctx.stroke();
    });

    // membrane potential
    ctx.strokeStyle = '#8bc5e8'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
    ctx.beginPath();
    sim.trace.forEach(function (v, i) {
      if (i === 0) ctx.moveTo(X(0), Y(v)); else ctx.lineTo(X(i * DT), Y(v));
    });
    ctx.stroke();
  }

  function update() {
    var current = Number(currentEl.value);
    var tau = Number(tauEl.value);
    var threshold = Number(thresholdEl.value);

    $('current-value').textContent = current.toFixed(1);
    $('tau-value').textContent = String(tau);
    $('threshold-value').textContent = String(threshold);

    var sim = simulate(current, tau, threshold);
    var count = sim.spikes.length;
    var rate = count / (DURATION / 1000);
    var needed = (threshold - E_L) / R;   // below this current the voltage never reaches threshold

    $('stat-spikes').textContent = String(count);
    $('stat-rate').innerHTML = Math.round(rate) + ' <small>Hz</small>';
    $('stat-needed').innerHTML = '≈ ' + needed.toFixed(2);

    canvas.setAttribute('aria-label',
      'Plot of membrane potential over ' + DURATION + ' ms: ' + count + ' spikes at a threshold of ' +
      threshold + ' mV.');

    // Keep the bitmap sharp on high-density screens and when the layout resizes.
    var dpr = window.devicePixelRatio || 1;
    var w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    draw(sim, threshold);
  }

  [currentEl, tauEl, thresholdEl].forEach(function (el) { el.addEventListener('input', update); });
  if (window.ResizeObserver) new ResizeObserver(update).observe(canvas);
  else window.addEventListener('resize', update);
  update();
})();
