// Basics — the foundation of all: site interactions
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } }
  };
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Mobile menu
  const menuBtn = $('#menuBtn'), menu = $('#menu');
  menuBtn.addEventListener('click', () => menuBtn.setAttribute('aria-expanded', menu.classList.toggle('open')));
  $$('#menu a').forEach(a => a.addEventListener('click', () => { menu.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); }));

  // Active nav link
  const links = $$('#menu a');
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => io.observe(s));

  // Tower
  const tower = $('#tower'), msg = $('#msg');
  $('#pull').addEventListener('click', () => { tower.classList.add('fall'); msg.textContent = 'Without the foundation, everything above falls — even the parts that looked strongest.'; });
  $('#build').addEventListener('click', () => { tower.classList.remove('fall'); msg.textContent = 'Rebuilt — foundation first, then everything else.'; });

  // Tabs
  $$('[data-tabs]').forEach(bar => {
    const btns = $$('button', bar);
    btns.forEach(b => b.addEventListener('click', () => btns.forEach(x => {
      x.setAttribute('aria-selected', x === b);
      $('#' + x.getAttribute('aria-controls')).classList.toggle('on', x === b);
    })));
  });

  // Table labels for small screens
  $$('.stack').forEach(t => { const heads = $$('th', t).map(th => th.textContent); $$('tbody tr', t).forEach(tr => $$('td', tr).forEach((td, i) => td.dataset.l = heads[i])); });

  // Compounding calculator + chart
  const rate = $('#rate'), days = $('#days'), chart = $('#chart');
  function draw() {
    const r = +rate.value / 100, d = +days.value;
    $('#rateOut').textContent = (+rate.value).toFixed(1) + '%';
    $('#daysOut').textContent = d;
    const up = Math.pow(1 + r, d), dn = Math.pow(1 - r, d);
    $('#res').textContent = (up >= 1000 ? Math.round(up).toLocaleString() : up.toFixed(1)) + '× better';
    $('#res2').textContent = `Slipping ${(+rate.value).toFixed(1)}% a day instead leaves you at ${(dn * 100).toFixed(dn < .01 ? 2 : 1)}% of where you started.`;
    const W = chart.clientWidth, H = chart.clientHeight;
    if (!W || !H) return;
    const pd = 30, N = 60, lo = Math.log(Math.min(dn, 1)), hi = Math.log(up);
    const X = i => pd + (W - pd * 1.6) * i / N;
    const Y = v => H - pd - (H - pd * 1.8) * (Math.log(v) - lo) / (hi - lo);
    let a = '', b = '';
    for (let i = 0; i <= N; i++) {
      const t = d * i / N;
      a += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(Math.pow(1 + r, t)).toFixed(1);
      b += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(Math.pow(1 - r, t)).toFixed(1);
    }
    chart.innerHTML = `<path d="M${pd} ${Y(1)}H${W - pd * .6}" stroke="#fff" stroke-opacity=".35" stroke-dasharray="4 5"/>
      <text x="${pd}" y="${Y(1) - 8}" fill="#fff" fill-opacity=".7" font-size="12">start (1×)</text>
      <path d="${a}" fill="none" stroke="#ffd166" stroke-width="3"/><path d="${b}" fill="none" stroke="#ff8a70" stroke-width="3"/>
      <text x="${W - pd * .6}" y="${Y(up) + 16}" fill="#ffd166" font-size="13" font-weight="700" text-anchor="end">+${(+rate.value).toFixed(1)}%/day</text>
      <text x="${W - pd * .6}" y="${Math.min(H - pd - 6, Y(dn) - 8)}" fill="#ff8a70" font-size="13" font-weight="700" text-anchor="end">−${(+rate.value).toFixed(1)}%/day</text>
      <text x="${pd}" y="16" fill="#fff" fill-opacity=".6" font-size="12">log scale · day 0 → ${d}</text>`;
  }
  rate.addEventListener('input', draw); days.addEventListener('input', draw);
  const ro = new ResizeObserver(draw); ro.observe(chart);
  draw();

  // Fields
  const F = [
    ['Language', 'Fluent conversation and writing', 'Reading and listening practice', 'Grammar patterns, core vocabulary', 'Sounds, letters, script'],
    ['Maths', 'Engineering, finance, AI', 'Algebra, geometry, calculus', 'Fractions, ratios, equations', 'Counting and the four operations'],
    ['Coding', 'Apps and websites people use', 'Frameworks like React', 'Functions, data, DOM, APIs', 'HTML, CSS, variables, loops, logic'],
    ['Sport', 'Winning matches', 'Tactics and team play', 'Technique for each move', 'Stance, footwork, breathing, fitness'],
    ['Business', 'A trusted brand', 'Marketing, team, systems', 'Pricing, sales, bookkeeping', 'Value for a customer, honest dealing, cash control'],
    ['Health', 'Energy for a long, active life', 'Training and diet plans', 'Regular movement, balanced meals', 'Sleep, water, walking'],
    ['Faith (Islam)', 'A life of ihsan and good character', 'Sunnah practices, knowledge, dawah', 'Halal earning, good dealings, Qur\'an recitation', 'The five pillars — “Islam is built on five” (Bukhari 8)'],
    ['Cooking', 'A dish people remember', 'Recipes and cuisines', 'Spice balance, timing', 'Knife skills, heat control, salt, cleanliness']
  ];
  const fb = $('#fieldBtns'), layers = $('#layers');
  fb.innerHTML = F.map((f, i) => `<button data-f="${i}" aria-pressed="false">${f[0]}</button>`).join('');
  const pickF = i => {
    $$('button', fb).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    const f = F[i];
    layers.innerHTML = `<h3>${f[0]}</h3><div><b>Visible result:</b> ${f[1]}</div><div><b>Advanced:</b> ${f[2]}</div><div><b>Core skills:</b> ${f[3]}</div><div>Foundation: ${f[4]}</div>`;
  };
  fb.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) pickF(+b.dataset.f); });
  pickF(0);

  // Self-check
  const C = ['I can follow advanced lessons but can\'t explain the simple parts', 'I make the same small mistakes again and again', 'I forget what I learned a few weeks later', 'I get stuck when a problem looks slightly different', 'I rely on copying answers or templates', 'I feel lost without a tutorial', 'I rush to new topics before finishing old ones', 'Pressure makes me freeze or panic'];
  const checks = $('#checks');
  checks.innerHTML = C.map((c, i) => `<label><input type="checkbox" data-c="${i}"><span>${c}</span></label>`).join('');
  let ticks = store.get('bas-chk', {});
  const upd = () => {
    let n = 0;
    $$('input', checks).forEach(x => { x.checked = !!ticks[x.dataset.c]; if (x.checked) n++; });
    $('#score').textContent = `${n} / ${C.length}`;
    $('#scoreText').textContent = n <= 1 ? 'Your foundation looks solid. Keep maintaining it.' : n <= 4 ? 'Some cracks. Spend a week back on the basics of this skill.' : 'Rebuild the foundation first — it will make everything above faster.';
  };
  checks.addEventListener('change', e => { ticks[e.target.dataset.c] = e.target.checked; store.set('bas-chk', ticks); upd(); });
  upd();

  // 30-day plan
  const skill = $('#skill'), weeks = $('#weeks');
  const plan = () => {
    const s = esc(skill.value.trim() || 'your skill');
    weeks.innerHTML = [
      ['Days 1–7', 'Map it', `List the 5–10 basics of ${s}. Test yourself honestly on each and mark the weakest three.`],
      ['Days 8–14', 'Fix the weakest', `Practise only the weakest basic of ${s}, slowly and correctly, 20–40 minutes a day.`],
      ['Days 15–21', 'Make it automatic', `Repeat all the basics of ${s} daily with spaced review. Explain each one aloud in simple words.`],
      ['Days 22–30', 'Build on top', `Do one small real project with ${s}. Where it breaks is your next basic to train.`]
    ].map(w => `<div class="card"><span>${w[0]}</span><h3>${w[1]}</h3><p>${w[2]}</p></div>`).join('');
    store.set('bas-skill', skill.value);
  };
  skill.value = store.get('bas-skill', '');
  skill.addEventListener('input', plan); plan();

  $('#year').textContent = new Date().getFullYear();
})();
