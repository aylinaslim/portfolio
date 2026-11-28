// Kamaji ROI calculator: rebuild of the clastix.io calculator for the case study.
// Model (from the public page): each cluster runs 3 HA control-plane nodes as VMs;
// VMs are packed onto bare-metal hosts; Kamaji runs them as pods on a shared
// management cluster of at least 3 servers (about 106 clusters per 3 servers).
(function () {
  var root = document.querySelector('[data-roi]');
  if (!root) return;

  var NODES_PER_CLUSTER = 3;
  var CLUSTERS_PER_SERVER = 106 / 3;
  var MGMT_SERVER_COST = 7500; // per management server, amortised with support
  var HOURS_PER_YEAR = 8760;
  var U_PER_RACK = 42;

  var $ = function (sel) { return root.querySelector(sel); };
  var range = $('#roi-clusters');
  var clustersOut = $('[data-roi-clusters]');
  var dots = $('.roi-dots');
  var seg = root.querySelectorAll('[data-roi-view]');
  var powerToggle = $('[data-roi-power]');
  var more = $('.roi__more');
  var powerOut = $('.roi-power');
  var shown = { total: 0 };
  var view = 'before';
  var lastNodes = -1;

  var usd = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  var num = function (n, d) { return n.toLocaleString('en-US', { maximumFractionDigits: d || 0, minimumFractionDigits: d || 0 }); };

  function readField(id, min) {
    var input = $('#' + id);
    var field = input.closest('.roi-field');
    var v = parseFloat(input.value);
    var ok = isFinite(v) && v >= min;
    field.classList.toggle('is-invalid', !ok);
    input.setAttribute('aria-invalid', String(!ok));
    return ok ? v : null;
  }

  function countUp(el, to) {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var from = shown.total;
    shown.total = to;
    if (reduce || from === to) { el.textContent = usd(to); return; }
    var start = null;
    cancelAnimationFrame(el._raf);
    function step(t) {
      if (!start) start = t;
      var p = Math.min(1, (t - start) / 600);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = usd(from + (to - from) * e);
      if (p < 1) el._raf = requestAnimationFrame(step);
    }
    el._raf = requestAnimationFrame(step);
  }

  function drawDots(nodes, kept) {
    if (nodes !== lastNodes) {
      var html = '';
      for (var i = 0; i < nodes; i++) html += '<span class="roi-dot' + (i < kept ? ' is-kept' : '') + '"></span>';
      dots.innerHTML = html;
      lastNodes = nodes;
    } else {
      dots.querySelectorAll('.roi-dot').forEach(function (d, i) { d.classList.toggle('is-kept', i < kept); });
    }
    dots.classList.toggle('is-after', view === 'after');
  }

  function setView(v) {
    view = v;
    seg.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.roiView === v)); });
    dots.classList.toggle('is-after', v === 'after');
    $('[data-out="dots-label"]').textContent = v === 'after' ? 'After Kamaji' : 'Before';
  }

  function calc() {
    var clusters = parseInt(range.value, 10);
    range.style.setProperty('--pct', ((clusters - range.min) / (range.max - range.min) * 100) + '%');
    clustersOut.textContent = clusters;

    var vmCost = readField('roi-vm', 0);
    var hostCost = readField('roi-host', 0);
    var perHost = readField('roi-perhost', 1);
    var watts = readField('roi-watts', 0);
    var pue = readField('roi-pue', 1);
    var rackU = readField('roi-u', 0);

    var invalid = [vmCost, hostCost, perHost].indexOf(null) !== -1 ||
      (powerToggle.getAttribute('aria-checked') === 'true' && [watts, pue, rackU].indexOf(null) !== -1);
    root.classList.toggle('is-invalid', invalid);
    if (invalid) return;

    var nodes = clusters * NODES_PER_CLUSTER;
    var kamaji = Math.max(3, Math.ceil(clusters / CLUSTERS_PER_SERVER));
    var hosts = nodes / perHost;
    var mgmt = kamaji * MGMT_SERVER_COST;
    var hardware = hosts * hostCost - mgmt;
    var recurring = nodes * vmCost;
    var total = hardware + recurring;
    var pct = Math.min(99, Math.round((nodes - kamaji) / nodes * 100));

    countUp($('[data-out="total"]'), total);
    $('[data-out="hardware"]').textContent = usd(hardware);
    $('[data-out="hardware-note"]').textContent = num(hosts, 1) + ' hosts, less ' + usd(mgmt) + ' management cluster';
    $('[data-out="recurring"]').textContent = usd(recurring);
    $('[data-out="recurring-note"]').textContent = num(nodes) + ' control-plane VMs';
    $('[data-out="pct"]').textContent = pct + '%';
    $('[data-out="before"]').textContent = num(nodes);
    $('[data-out="after"]').textContent = num(kamaji);
    $('[data-out="kept"]').textContent = num(kamaji) + ' Kamaji servers';
    $('[data-out="gone"]').textContent = num(nodes - kamaji) + ' eliminated';

    if (watts !== null && pue !== null && rackU !== null) {
      var freed = Math.max(0, hosts - kamaji);
      var kw = freed * watts / 1000;
      $('[data-out="kw"]').textContent = num(kw, 1) + ' kW';
      $('[data-out="kwh"]').textContent = num(kw * HOURS_PER_YEAR * pue) + ' kWh';
      $('[data-out="rack"]').textContent = num(freed * rackU, 1) + 'U';
      $('[data-out="rack-note"]').textContent = '≈ ' + num(freed * rackU / U_PER_RACK, 1) + ' racks freed';
    }

    drawDots(nodes, kamaji);
  }

  root.addEventListener('input', calc);

  seg.forEach(function (b) { b.addEventListener('click', function () { setView(b.dataset.roiView); }); });

  powerToggle.addEventListener('click', function () {
    var on = powerToggle.getAttribute('aria-checked') !== 'true';
    powerToggle.setAttribute('aria-checked', String(on));
    more.hidden = !on;
    powerOut.hidden = !on;
    calc();
  });

  calc();
  setView('before');

  // Play the before → after transition once, when the calculator scrolls into view.
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        setTimeout(function () { setView('after'); }, 500);
        io.disconnect();
      }
    }, { threshold: 0.35 });
    io.observe(dots);
  } else {
    setView('after');
  }
})();
