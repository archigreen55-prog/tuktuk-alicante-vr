// What moves on the pages. Without this script everything is still there to read.
(() => {
  const on = (root) => {
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    // the crown: one number, how near he is; the same geometry in both pictures
    const box = root.querySelector('.crown');
    if (box) {
      const $ = (s) => box.querySelector(s), slide = $('input'), out = $('output'), crown = $('[data-crown]'), rays = $('[data-rays]'), man = $('[data-man]'), ray = $('[data-ray]'), hit = $('[data-hit]'), leg = [$('[data-leg1]'), $('[data-leg2]')], T = box.dataset;
      const HV = 146, BODY = 48, UP = 39, DEEP = 22;   // the head over his eyes, the height of the figure, the crown over the head, the crown behind the head
      const set = () => {
        const k = slide.value / 100, x = 40 + 270 * k, D = 392 - x, a = Math.atan(HV / D), lift = Math.max(0, (Math.atan((HV + UP) / (D + DEEP)) - a) / (a - Math.atan((HV - BODY) / D))), near = lift < 0.035;
        crown.setAttribute('transform', `translate(180 ${(151 - lift * 150).toFixed(1)})`); rays.setAttribute('opacity', Math.max(0, 1 - lift / 0.07).toFixed(2));
        const y = 266 - HV / D * (414 - x); ray.setAttribute('d', `M${x.toFixed(1)} 266L414 ${y.toFixed(1)}`); hit.setAttribute('cy', y.toFixed(1)); hit.setAttribute('fill', near ? '#ffc531' : '#fff'); hit.setAttribute('r', near ? 7 : 5);
        man.setAttribute('transform', `translate(${x.toFixed(1)} 300)`); const s = Math.sin(x / 7) * 7; leg[0].setAttribute('d', `M0 -17L${s.toFixed(1)} 0`); leg[1].setAttribute('d', `M0 -17L${(-s).toFixed(1)} 0`);
        const say = near ? T.near : k < 0.08 ? T.far : T.mid; if (out.textContent !== say) out.textContent = say;
      };
      slide.addEventListener('input', set); set();
      // the first time the crown is on the screen he walks up to the door by himself, so that everybody sees what the slider does
      if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
        let raf = 0; const once = new IntersectionObserver((L) => { if (!L.some((e) => e.isIntersecting)) return; once.disconnect(); let t0 = 0; const go = (t) => { t0 = t0 || t; const k = Math.min(1, Math.max(0, (t - t0 - 500) / 4600)); slide.value = 100 * (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k)); set(); if (k < 1) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); }, { threshold: 0.7 });
        once.observe($('.views')); for (const e of ['pointerdown', 'keydown']) slide.addEventListener(e, () => { once.disconnect(); cancelAnimationFrame(raf); });
      }
    }
    // the number on the plan lights up while its stop is on the screen
    const nums = [...root.querySelectorAll('.plan a[data-stop]')];
    if (nums.length && 'IntersectionObserver' in window) {
      const seen = new Map(), io = new IntersectionObserver((L) => { for (const e of L) seen.set(e.target.dataset.n, e.isIntersecting ? e.intersectionRatio : 0); let best = null, r = 0.2; for (const [n, v] of seen) if (v > r) { r = v; best = n; } for (const a of nums) a.classList.toggle('on', a.dataset.stop === best); }, { threshold: [0, 0.25, 0.5, 0.75, 1], rootMargin: '-10% 0px -30% 0px' });
      root.querySelectorAll('.stop').forEach((s) => io.observe(s));
    }
    root.querySelectorAll('[data-until]').forEach((e) => { e.hidden = Date.now() > Date.parse(e.dataset.until + 'T23:59:59+02:00'); });   // what has ended, an exhibition
    const wk = root.querySelector('[data-week]');
    if (wk) {
      const D = JSON.parse(wk.dataset.week), P = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((p) => [p.type, p.value]));
      const md = P.month + '-' + P.day, now = +P.hour * 60 + +P.minute, i = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(P.weekday), summer = D.alt && md >= D.alt.from && md <= D.alt.to, hm = (m) => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'), li = [...wk.querySelectorAll('li')], out = wk.querySelector('[data-now]');
      if (summer) li.forEach((e, k) => { e.lastElementChild.innerHTML = D.alt.days[k].length ? D.alt.days[k].map(([a, b]) => hm(a) + '–' + hm(b)).join('<br>') : D.say.shut; });
      const L = (D.shut || []).includes(md) ? [] : D.short && (D.short.days.includes(md) || D.short.days.includes(P.year + '-' + md)) ? D.short.hours : (summer ? D.alt : D).days[i], in_ = L.find(([a, b]) => now >= a && now < b), next = L.find(([a]) => now < a); li[i].classList.add('now');
      out.textContent = (!L.length ? D.say.none : in_ ? D.say.now : next ? D.say.soon : D.say.done).replace('{b}', in_ ? hm(in_[1]) : '').replace('{a}', next ? hm(next[0]) : ''); out.hidden = (D.quiet || []).some((d) => d === md || d === P.year + '-' + md);
    }
    /* the drawings of the pages */
  };
  window.pageOn = on; if (!window.pageShell) on(document);
})();
