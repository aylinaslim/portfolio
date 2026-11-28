// Component explorer for the Clastix case study.
// Renders rebuilt library components in every state, with theme, width and token inspection.
(function () {
  var root = document.querySelector('[data-cx-explorer]');
  if (!root) return;

  var canvas = root.querySelector('.cx-canvas');
  var stateGroup = root.querySelector('[data-cx-states]');
  var readout = root.querySelector('.cx-explorer__readout');
  var retryTimer = null;

  var ICON_INFO = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h10M4 17h6"/></svg>';
  var ICON_WARN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 8v5M12 16.5v.5"/><circle cx="12" cy="12" r="9"/></svg>';

  var VPCS = [
    { name: 'tenant-a-vpc', subnet: '10.10.0.0/16', ip: '203.0.113.12', status: 'Ready' },
    { name: 'tenant-b-vpc', subnet: '10.20.0.0/16', ip: '203.0.113.27', status: 'Ready' },
    { name: 'gpu-pool-vpc', subnet: '10.30.0.0/20', ip: '203.0.113.40', status: 'Provisioning' },
    { name: 'tenant-c-vpc', subnet: '10.40.0.0/16', ip: '—', status: 'Degraded' }
  ];

  function badge(status) {
    var map = {
      Ready: ['cx-badge--ok', 'green-50 / green-700'],
      Provisioning: ['cx-badge--warn cx-badge--pending', 'yellow-50 / yellow-700'],
      Degraded: ['cx-badge--err', 'red-50 / red-700']
    };
    var m = map[status];
    return '<span class="cx-badge ' + m[0] + '" data-tok="' + m[1] + '">' + status + '</span>';
  }

  var CIRCLE = '<svg class="cx-btn__ic" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.67" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/></svg>';

  function cxButton(opts) {
    // opts: kind, size, label, state, icon (bool icon-only), tok
    var st = opts.state || 'default';
    var cls = 'cx-btn cx-btn--' + opts.kind + ' cx-btn--' + opts.size + (opts.icon ? ' cx-btn--icon' : '') +
      (st === 'hover' ? ' is-hover' : st === 'focus' ? ' is-focus' : '');
    var attrs = (st === 'disabled' ? ' disabled' : '') + (st === 'loading' ? ' aria-busy="true"' : '') +
      (opts.tok ? ' data-tok="' + opts.tok + '"' : '') + (opts.attr || '') +
      (opts.icon ? ' aria-label="' + (st === 'loading' ? 'Submitting' : 'Button CTA') + '"' : '');
    var inner;
    if (st === 'loading') {
      inner = '<span class="cx-spinner" aria-hidden="true"></span>' + (opts.icon ? '' : '<span>' + (opts.busyLabel || 'Submitting…') + '</span>');
    } else if (opts.icon) {
      inner = CIRCLE;
    } else {
      inner = (opts.lead === false ? '' : CIRCLE) + '<span>' + opts.label + '</span>' + (opts.trail === false ? '' : CIRCLE);
    }
    return '<button type="button" class="' + cls + '"' + attrs + '>' + inner + '</button>';
  }

  function plain(kind, label, extra) {
    return cxButton({ kind: kind, size: 'sm', label: label, lead: false, trail: false, tok: extra && extra.tok, attr: extra && extra.attr });
  }

  function skelRows(n, widths) {
    var out = '';
    for (var i = 0; i < n; i++) {
      out += '<span class="cx-skel" style="width:' + widths[i % widths.length] + '%;margin-top:' + (i ? 10 : 0) + 'px"></span>';
    }
    return out;
  }

  var COMPONENTS = {
    quota: {
      name: 'QuotaCard',
      states: ['default', 'loading', 'empty', 'error'],
      render: function (s) {
        var head = '<div class="cx-card__head"><div><p class="cx-eyebrow">tenant-a</p><h3 class="cx-title" data-tok="heading · gray-900">Deployments</h3></div>';
        if (s === 'loading') {
          return '<div class="cx-card" aria-busy="true" aria-label="Loading quota">' + head + '</div>' +
            '<span class="cx-skel" style="width:30%;height:36px;margin-bottom:14px"></span>' +
            '<span class="cx-skel" style="height:8px;margin-bottom:18px"></span>' + skelRows(2, [100, 100]) + '</div>';
        }
        if (s === 'empty') {
          return '<div class="cx-card">' + head + '</div><div class="cx-state"><span class="cx-state__icon" data-tok="info · blue-50">' + ICON_INFO + '</span>' +
            '<p class="cx-title">No quota set</p><p class="cx-text">tenant-a can create unlimited deployments. Set a quota to keep shared nodes fair.</p>' +
            '' + plain('primary', 'Set quota', { tok: 'primary · magenta-500' }) + '</div></div>';
        }
        if (s === 'error') {
          return '<div class="cx-card">' + head + '</div><div class="cx-state" role="alert"><span class="cx-state__icon cx-state__icon--err" data-tok="error · red-50 / red-700">' + ICON_WARN + '</span>' +
            '<p class="cx-title">Couldn’t load quota</p><p class="cx-text">The tenant API didn’t respond. Your clusters are not affected.</p>' +
            '' + plain('secondary', 'Try again', { tok: 'secondary · gray-300 border', attr: ' data-cx-retry' }) + '</div></div>';
        }
        return '<div class="cx-card" data-tok="surface · white">' + head + '<span class="cx-badge cx-badge--warn" data-tok="warning · yellow, above 75%">Near limit</span></div>' +
          '<div class="cx-quota__figure"><span class="cx-quota__pct">78%</span><span class="cx-small">of quota used</span></div>' +
          '<div class="cx-meter" role="meter" aria-valuemin="0" aria-valuemax="50" aria-valuenow="39" aria-label="Deployments quota" data-tok="track gray-100 · fill yellow-500"><div class="cx-meter__fill cx-meter__fill--warn" style="width:78%"></div></div>' +
          '<div class="cx-quota__rows"><div class="cx-quota__row"><span>Deployments</span><strong>39 / 50</strong></div>' +
          '<div class="cx-quota__row"><span>CPU requests</span><strong>24 / 32 cores</strong></div>' +
          '<div class="cx-quota__row"><span>GPU</span><strong>2 / 4 × L40S</strong></div></div></div>';
      }
    },

    table: {
      name: 'NetworkTable',
      states: ['default', 'loading', 'empty', 'error'],
      render: function (s) {
        var head = '<div class="cx-card__head"><div><p class="cx-eyebrow">Networking</p><h3 class="cx-title" data-tok="heading · gray-900">Tenant VPCs</h3></div>' +
          (s === 'empty' ? '' : plain('secondary', 'New VPC')) + '</div>';
        var thead = '<thead><tr><th scope="col">Name</th><th scope="col">Subnet</th><th scope="col">External IP</th><th scope="col">Status</th></tr></thead>';
        if (s === 'empty') {
          return '<div class="cx-card cx-table-wrap">' + head + '<div class="cx-state"><span class="cx-state__icon" data-tok="info · blue-50">' + ICON_INFO + '</span>' +
            '<p class="cx-title">No VPCs yet</p><p class="cx-text">Each tenant gets its own isolated network. Create the first one to start provisioning clusters.</p>' +
            '' + plain('primary', 'Create VPC', { tok: 'primary · magenta-500' }) + '</div></div>';
        }
        var rows = '';
        if (s === 'loading') {
          for (var i = 0; i < 4; i++) {
            rows += '<tr><td data-label="Name"><span class="cx-skel" style="width:110px"></span></td><td data-label="Subnet"><span class="cx-skel" style="width:90px"></span></td>' +
              '<td data-label="External IP"><span class="cx-skel" style="width:90px"></span></td><td data-label="Status"><span class="cx-skel" style="width:60px"></span></td></tr>';
          }
        } else {
          var list = s === 'error' ? VPCS.slice(0, 2) : VPCS;
          list.forEach(function (v, idx) {
            rows += '<tr><td data-label="Name"' + (idx === 0 ? ' data-tok="gray-900 · semibold"' : '') + '>' + v.name + '</td>' +
              '<td data-label="Subnet" class="cx-mono"' + (idx === 0 ? ' data-tok="DM Mono"' : '') + '>' + v.subnet + '</td>' +
              '<td data-label="External IP" class="cx-mono">' + v.ip + '</td>' +
              '<td data-label="Status">' + badge(v.status) + '</td></tr>';
          });
        }
        var banner = s === 'error'
          ? '<div class="cx-banner" role="alert" data-tok="warning · yellow-50 / yellow-700"><span>Showing cached data from 4 min ago. Live status unavailable.</span>' + plain('secondary', 'Retry', { attr: ' data-cx-retry' }) + '</div>'
          : '';
        return '<div class="cx-card cx-table-wrap"' + (s === 'loading' ? ' aria-busy="true"' : '') + '>' + head + banner +
          '<table class="cx-table" style="margin-top:16px"><caption class="sr-only">Tenant VPCs</caption>' + thead + '<tbody>' + rows + '</tbody></table></div>';
      }
    },

    button: {
      name: 'Button',
      states: ['default', 'hover', 'focus', 'disabled', 'loading'],
      render: function (st) {
        var sizes = ['sm', 'md', 'lg', 'xl', '2xl'];
        function btn(kind, sz, icon, first) {
          var tok = '';
          if (first && !icon) {
            tok = kind === 'primary'
              ? (st === 'hover' || st === 'loading' ? 'magenta-700' : st === 'focus' ? 'ring · blue-500' : st === 'disabled' ? 'magenta-500 · 50%' : 'magenta-500')
              : (st === 'focus' ? 'ring · blue-500' : st === 'disabled' ? 'gray-400 text' : 'gray-300 border');
          }
          return cxButton({ kind: kind, size: sz, label: 'Button CTA', state: st, icon: icon, tok: tok });
        }
        var rows = sizes.map(function (sz, i) {
          return '<div class="cx-sizerow"><span class="cx-sizerow__label">' + sz.toUpperCase() + '</span>' +
            '<span class="cx-sizerow__pair">' + btn('primary', sz, false, i === 0) + btn('primary', sz, true) + '</span>' +
            '<span class="cx-sizerow__pair">' + btn('secondary', sz, false, i === 0) + btn('secondary', sz, true) + '</span></div>';
        }).join('');
        return '<div class="cx-card"><div class="cx-btnset">' +
          '<div><p class="cx-eyebrow">Buttons/Button</p><p class="cx-text">Two hierarchies, five sizes, leading and trailing icon slots, and an icon-only form. Every state exists at every size.</p></div>' +
          '<div class="cx-sizerow cx-sizerow--head" aria-hidden="true"><span class="cx-sizerow__label">SIZE</span><span class="cx-sizerow__pair">PRIMARY</span><span class="cx-sizerow__pair">SECONDARY</span></div>' +
          rows +
          '<p class="cx-small">The buttons also respond to real hover, keyboard focus and press.</p></div></div>';
      }
    }
  };

  var current = { component: 'quota', state: 'default' };

  function syncPressed(group, attr, value) {
    group.querySelectorAll('[' + attr + ']').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute(attr) === value));
    });
  }

  function buildStates() {
    var comp = COMPONENTS[current.component];
    if (comp.states.indexOf(current.state) === -1) current.state = 'default';
    stateGroup.innerHTML = comp.states.map(function (st) {
      return '<button type="button" class="cx-chip" data-cx-state="' + st + '" aria-pressed="' + (st === current.state) + '">' + st.toUpperCase() + '</button>';
    }).join('');
  }

  function render() {
    var comp = COMPONENTS[current.component];
    canvas.dataset.component = current.component;
    canvas.innerHTML = '<div class="cx-specimen">' + comp.render(current.state) + '</div>';
    readout.textContent = '<' + comp.name + ' state="' + current.state + '" theme="' + canvas.dataset.theme + '" width="' + canvas.dataset.width + '" />';
  }

  root.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t || !root.contains(t)) return;

    if (t.hasAttribute('data-cx-component')) {
      current.component = t.getAttribute('data-cx-component');
      syncPressed(root, 'data-cx-component', current.component);
      buildStates();
      render();
    } else if (t.hasAttribute('data-cx-state')) {
      current.state = t.getAttribute('data-cx-state');
      syncPressed(stateGroup, 'data-cx-state', current.state);
      render();
    } else if (t.hasAttribute('data-cx-theme')) {
      canvas.dataset.theme = t.getAttribute('data-cx-theme');
      syncPressed(root, 'data-cx-theme', canvas.dataset.theme);
      render();
    } else if (t.hasAttribute('data-cx-width')) {
      canvas.dataset.width = t.getAttribute('data-cx-width');
      syncPressed(root, 'data-cx-width', canvas.dataset.width);
      render();
    } else if (t.hasAttribute('data-cx-inspect')) {
      var on = canvas.dataset.inspect !== 'true';
      canvas.dataset.inspect = String(on);
      t.setAttribute('aria-pressed', String(on));
    } else if (t.hasAttribute('data-cx-retry')) {
      // Retry walks through loading and lands on the success state.
      clearTimeout(retryTimer);
      current.state = 'loading';
      syncPressed(stateGroup, 'data-cx-state', 'loading');
      render();
      retryTimer = setTimeout(function () {
        current.state = 'default';
        syncPressed(stateGroup, 'data-cx-state', 'default');
        render();
      }, 1200);
    }
  });

  buildStates();
  render();
})();
