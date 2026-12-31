(() => {
  const $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // The bar gets a ground once the page moves.
  const top = $('.top'), bar = () => top.classList.toggle('on', scrollY > 40); addEventListener('scroll', bar, { passive: true }); bar();

  // Which version the button gives. Without an answer the button still works, it always leads to the newest one.
  fetch('https://api.github.com/repos/N252g2/Northwind-Unified-Releases/releases/latest').then(r => r.ok ? r.json() : null).then(r => {
    const f = r && r.assets.find(a => a.name === 'SkyrimRP.exe'); if (f && /^v[\d.]+$/.test(r.tag_name)) $('#ver').textContent = 'Version ' + r.tag_name.slice(1) + ', ' + (f.size / 1e6).toFixed(1) + ' MB.';
  }).catch(() => {});

  // The map.
  const holds = { whiterun: ['Whiterun', '#e0a32e'], solitude: ['Solitude', '#d8504a'], windhelm: ['Windhelm', '#5b93dd'], riften: ['Riften', '#b26bd0'], markarth: ['Markarth', '#35b397'], falkreath: ['Falkreath', '#82b649'], dawnstar: ['Dawnstar', '#f08a5b'], morthal: ['Morthal', '#a3abcf'], winterhold: ['Winterhold', '#69cde8'] };
  const kinds = { wood: 'Woodland. It brings its owner timber.', iron: 'Mines. They bring their owner iron.', herbs: 'Wild herbs grow here for its owner.', farm: 'Farmland. It brings its owner gold.', fish: 'Fishing waters. They bring their owner gold.' };
  const svg = $('#lands'), board = $('#board'), told = $('#told'), row = $('#holds'), all = []; let hold = '', land = null;
  const say = (name, text) => { told.textContent = ''; const b = document.createElement('b'); b.textContent = name; told.append(b, text); };
  const about = l => say(l.name, l.kind === 'core' ? 'The city itself, and the seat of its jarl.' : kinds[l.kind] + ' In the hold of ' + holds[l.hold][0] + ', free for any city that can take it.');
  const rest = () => { if (land) return about(land); if (!hold) return say('Cities start small.', 'The colored lands belong to a city from the first day. Everything between them is wild.'); const m = all.filter(l => l.hold === hold && l.kind !== 'core'); say(holds[hold][0], m.length + ' lands around it: ' + m.map(l => l.name).join(', ') + '.'); };
  const draw = () => { board.classList.toggle('pick', !!hold); for (const l of all) { l.el.classList.toggle('in', l.hold === hold); l.el.classList.toggle('is', l === land); } for (const b of row.children) b.setAttribute('aria-pressed', b.dataset.h === hold); rest(); };
  for (const [name, h, kind, d] of window.NORTHWIND_LANDS || []) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path'), l = { name, hold: h, kind, el }; el.setAttribute('d', d); el.style.setProperty('--c', holds[h][1]); if (kind === 'core') el.classList.add('core');
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') about(l); }); el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') rest(); });
    el.addEventListener('click', () => { land = land === l ? null : l; hold = land ? h : ''; draw(); }); svg.append(el); all.push(l);
  }
  for (const [h, [name, c]] of Object.entries(holds)) { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.dataset.h = h; b.style.setProperty('--c', c); b.addEventListener('click', () => { hold = hold === h ? '' : h; land = null; draw(); }); row.append(b); }
  draw();

  // Snow over the first picture, while it is on screen.
  const c = $('#snow'), x = c.getContext('2d'); if (calm || !x) return; let w, h, f = [], on = false, last = 0;
  const size = () => { const r = c.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 1.5); w = r.width; h = r.height; c.width = w * k; c.height = h * k; x.setTransform(k, 0, 0, k, 0, 0); f = Array.from({ length: Math.min(130, w * h / 9000) }, () => ({ x: Math.random() * w, y: Math.random() * h, z: .3 + Math.random() ** 2 * 1.5, a: Math.random() * 6 })); };
  const step = t => { if (!on) return; const d = Math.min(50, t - last) / 1000; last = t; x.clearRect(0, 0, w, h); x.strokeStyle = '#eef5f8'; x.lineCap = 'round';
    for (const p of f) { p.a += d; const vx = (34 + Math.sin(p.a) * 14) * p.z, vy = 46 * p.z; p.x += vx * d; p.y += vy * d; if (p.y > h + 6) { p.y = -6; p.x = Math.random() * w * 1.2 - w * .2; } if (p.x > w + 6) p.x = -6; x.globalAlpha = Math.min(.75, .22 + p.z * .28); x.lineWidth = p.z * 1.7; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - vx * .035, p.y - vy * .035); x.stroke(); } requestAnimationFrame(step); };
  size(); addEventListener('resize', size); new IntersectionObserver(e => { const now = e[0].isIntersecting; if (now && !on) { on = true; last = performance.now(); requestAnimationFrame(step); } on = now; }).observe(c);
})();
