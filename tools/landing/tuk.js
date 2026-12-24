// The tuk-tuk of the cartoons, who hosts the landing page. His body is five pictures (nose straight ahead, 18 and 36 degrees to each side), his face is drawn over them: eyeballs, irises,
// lids and brows are the shapes of the 3D face of the films, seen from the front. The same code writes him into the page when it is built and moves him there.
const Tuk = (() => {
  // by where the nose points on the screen (degrees, + right): the picture and its place; each eye: centre, radius, the two ends of its brow; the headlamp
  const FRAMES = {
    '-36': ['tuk-l2', 208, 276, 1030, 639, [489, 404, 66.3, 481, 301, 432, 304], [610, 402, 69.3, 606, 295, 553, 298], [402, 550]],
    '-18': ['tuk-l1', 263, 275, 827, 638, [544, 403, 68.2, 557, 298, 494, 299], [695, 402, 69.7, 713, 294, 647, 296], [538, 554]],
    '0': ['tuk', 353, 275, 694, 631, [620, 402, 69.3, 652, 296, 582, 296], [780, 402, 69.3, 818, 296, 748, 296], [700, 555]],
    '18': ['tuk-r1', 311, 275, 826, 638, [705, 402, 69.7, 753, 296, 687, 294], [856, 403, 68.2, 906, 299, 843, 298], [862, 554]],
    '36': ['tuk-r2', 162, 276, 1030, 639, [790, 402, 69.3, 847, 298, 794, 295], [911, 404, 66.3, 968, 304, 919, 301], [998, 550]],
  };
  const YAWS = Object.keys(FRAMES).map(Number).sort((a, b) => a - b), RAD = Math.PI / 180, { sin, cos, hypot, atan2 } = Math, r = (v) => +v.toFixed(3);
  // the iris is four caps on the ball, one in the other: half of the angle each takes, its colour
  const CAPS = [[36, 'rim'], [33.5, 'ring'], [27, 'iris'], [22, 'pupil']].map(([a, c]) => [sin(a * RAD), cos(a * RAD), c]);
  const near = (yaw) => YAWS.reduce((a, b) => (Math.abs(b - yaw) < Math.abs(a - yaw) ? b : a));

  // a lid is half of a ball turned about the line between the ears by u: [turn of its shape on the screen, the shape, its edge]; the pole of that half looks to the viewer when z > 0
  function lid(u, h) {
    const px = cos(u) * sin(h), py = sin(u), pz = cos(u) * cos(h), k = Math.abs(pz), way = pz > 0 ? 1 : 0;
    return [r(atan2(px, py) / RAD), `M-1 0A1 1 0 0 1 1 0A1 ${r(k)} 0 0 ${way} -1 0Z`, `M1 0A1 ${r(k)} 0 0 ${way} -1 0`];
  }
  // what every moving part gets for a state: yaw (one of the five), x, y: where he looks, radians from straight at the viewer, + right and + up; c: lids, 0 open to 1 shut, cl, cr: one eye;
  // b: brows up, t: their inner ends down; g: the headlamp
  function pose(s = {}) {
    const yaw = near(s.yaw || 0), F = FRAMES[yaw], h = yaw * RAD, out = [];
    [F[5], F[6]].forEach(([ex, ey, er, x1, y1, x2, y2], i) => {
      const x = s.x || 0, y = s.y || 0, c = (i ? s.cr : s.cl) ?? s.c ?? 0, dx = cos(y) * sin(x), dy = sin(y), dz = cos(y) * cos(x), off = hypot(dx, dy);
      const up = lid(2.69 - 1.58 * c, h), low = lid(-2.62 + .59 * c, h), at = (X, Y, Z) => [r((X * cos(h) + Z * sin(h)) * 1.03), r(-Y * 1.03)], [bx, by] = at(-.336, .42, .84), [sx, sy] = at(.238, -.14, .96);
      out.push({ transform: `translate(${ex} ${ey}) scale(${er})` }, { transform: `rotate(${r(atan2(-dy, dx) / RAD)})` });
      for (const [a, k] of CAPS) out.push({ cx: r(k * off), rx: r(a * dz), ry: r(a) });
      out.push({ cx: bx, cy: by }, { cx: sx, cy: sy }, { transform: `rotate(${low[0]})`, d: low[1] }, { transform: `rotate(${up[0]}) scale(1.055)`, d: up[1] }, { transform: `rotate(${up[0]}) scale(1.055)`, d: up[2] });
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - 11.5 * (s.b || 0);
      out.push({ d: `M${r(x1 - mx)} ${r(y1 - (y1 + y2) / 2)}L${r(x2 - mx)} ${r(y2 - (y1 + y2) / 2)}`, transform: `translate(${r(mx)} ${r(my)}) rotate(${r((i ? -1 : 1) * (s.t || 0) / RAD)})` });
    });
    out.push({ cx: F[7][0], cy: F[7][1], opacity: r(s.g || 0) });
    return { yaw, out };
  }
  const EYE = ['g', 'g', ...CAPS.map((c) => `ellipse class="${c[2]}"`), 'circle class="hi" r=".152"', 'circle class="hi" r=".066"', 'path class="low"', 'path class="lid"', 'path class="lash"', 'path class="brow"'];
  // the drawing in a state, as text: cls and more: attributes of the svg; box: the part of the 1400 x 1000 picture to show; yaws: the pictures to load now, the others come with load()
  function svg(state, { box = '353 262 694 652', more = '', yaws = [near(state.yaw || 0)] } = {}) {
    const { yaw, out } = pose(state), a = (o) => Object.entries(o).map(([k, v]) => ` ${k}="${v}"`).join(''), tag = (i, n, end = '/') => `<${EYE[i]} data-k${a(out[n + i])}${end}>`;
    const eye = (n) => `${tag(0, n, '')}<circle class="ball" r="1"/>${tag(1, n, '')}${[2, 3, 4, 5].map((i) => tag(i, n)).join('')}</g><circle class="shade" r="1"/><circle class="glint" cx=".18" cy="-.42" r=".24"/>${[6, 7, 8, 9, 10].map((i) => tag(i, n)).join('')}</g>`;
    return `<svg class="tuk" viewBox="${box}" aria-hidden="true"${more}>${YAWS.map((y) => { const [f, x, yy, w, h] = FRAMES[y]; return `<image data-y="${y}" x="${x}" y="${yy}" width="${w}" height="${h}" ${yaws.includes(y) ? '' : 'data-'}href="img/${f}.webp"${y === yaw ? '' : ' visibility="hidden"'}/>`; }).join('')}${eye(0)}${eye(12)}${tag(11, 0)}${tag(11, 12)}<circle class="lamp" r="150" data-k${a(out[24])}/></svg>`;
  }
  // one that is on the page: set(state) moves him
  class Live {
    constructor(el) { this.el = el; const k = [...el.querySelectorAll('[data-k]')], brow = (i) => k[22 + i]; this.parts = [...k.slice(0, 11), brow(0), ...k.slice(11, 22), brow(1), k[24]]; this.was = this.parts.map(() => ({})); this.frames = new Map([...el.querySelectorAll('image')].map((i) => [+i.dataset.y, i])); this.yaw = [...this.frames].find(([, i]) => i.getAttribute('visibility') !== 'hidden')[0]; }
    load() { for (const i of this.frames.values()) if (i.dataset.href) { i.setAttribute('href', i.dataset.href); delete i.dataset.href; } }
    set(s) {
      let want = near(s.yaw || 0); if (this.frames.get(want).dataset.href) want = this.yaw;
      const { yaw, out } = pose(want === s.yaw ? s : { ...s, yaw: want });
      if (yaw !== this.yaw) { this.frames.get(this.yaw).setAttribute('visibility', 'hidden'); this.frames.get(yaw).removeAttribute('visibility'); this.yaw = yaw; }
      out.forEach((o, i) => { const was = this.was[i]; for (const k in o) if (was[k] !== o[k]) this.parts[i].setAttribute(k, was[k] = o[k]); });
    }
  }
  return { FRAMES, svg, Live, pose };
})();
