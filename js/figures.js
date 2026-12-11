// Forja — figuras animadas livianas (SVG vectorial, sin GIFs)
// Cada animación es una figura de palitos que se mueve entre dos poses.
// Coordenadas en un lienzo de 200 × 174 (y de -14 a 160), suelo en y = 150.

const ST = { H: [100, 30], S: [100, 46], E: [100, 71], W: [100, 94], P: [100, 88], K: [100, 119], A: [100, 150] };
const st = (o = {}) => ({ ...ST, ...o });
const mv = (pose, dx, dy) => Object.fromEntries(Object.entries(pose).map(([k, v]) => [k, [v[0] + dx, v[1] + dy]]));

// Postura frontal de pie (dos brazos y dos piernas visibles)
const FR = {
  H: [100, 30], S: [100, 46], P: [100, 88], S1: [88, 47], S2: [112, 47], P1: [93, 88], P2: [107, 88],
  E: [85, 70], W: [83, 93], E2: [115, 70], W2: [117, 93], K: [92, 119], A: [91, 150], K2: [108, 119], A2: [109, 150],
};
const fr = (o = {}) => ({ ...FR, ...o });

// Acostado boca arriba en banco plano (cabeza a la izquierda)
const LY = { H: [44, 113], S: [60, 118], P: [102, 118], K: [131, 119], A: [133, 149], K2: [127, 119], A2: [128, 149] };
const ly = (o = {}) => ({ ...LY, ...o });
const BENCH = ['bench', 36, 124, 124];

export const ANIMS = {
  bench: { footDir: 1, a: ly({ E: [52, 132], W: [64, 104] }), b: ly({ E: [63, 94], W: [64, 71] }), props: [BENCH], front: [['bar', 'W']] },
  benchdb: { footDir: 1, a: ly({ E: [52, 132], W: [62, 106] }), b: ly({ E: [63, 94], W: [64, 71] }), props: [BENCH], front: [['db', 'W']] },
  benchfly: { footDir: 1, a: ly({ E: [50, 126], W: [40, 110] }), b: ly({ E: [62, 94], W: [66, 72] }), props: [BENCH], front: [['db', 'W']] },
  skull: { footDir: 1, a: ly({ E: [62, 92], W: [42, 104] }), b: ly({ E: [62, 92], W: [66, 69] }), props: [BENCH], front: [['bar', 'W', 9]] },
  incline: { footDir: 1,
    a: { H: [52, 86], S: [62, 98], P: [98, 120], K: [128, 118], A: [132, 149], K2: [124, 118], A2: [127, 149], E: [56, 118], W: [74, 96] },
    b: { H: [52, 86], S: [62, 98], P: [98, 120], K: [128, 118], A: [132, 149], K2: [124, 118], A2: [127, 149], E: [76, 78], W: [86, 56] },
    props: [['incline']], front: [['bar', 'W']],
  },
  inclinedb: { footDir: 1,
    a: { H: [52, 86], S: [62, 98], P: [98, 120], K: [128, 118], A: [132, 149], K2: [124, 118], A2: [127, 149], E: [56, 118], W: [72, 98] },
    b: { H: [52, 86], S: [62, 98], P: [98, 120], K: [128, 118], A: [132, 149], K2: [124, 118], A2: [127, 149], E: [76, 78], W: [86, 56] },
    props: [['incline']], front: [['db', 'W']],
  },
  pushup: {
    a: { H: [152, 96], S: [138, 104], P: [90, 126], K: [62, 138], A: [34, 148], E: [139, 127], W: [140, 150] },
    b: { H: [150, 126], S: [136, 132], P: [90, 140], K: [62, 145], A: [34, 149], E: [118, 140], W: [140, 150] },
  },
  dips: {
    a: { H: [104, 8], S: [102, 24], P: [98, 66], K: [104, 94], A: [86, 106], E: [103, 48], W: [104, 72] },
    b: { H: [106, 32], S: [100, 48], P: [96, 90], K: [102, 117], A: [84, 128], E: [80, 58], W: [104, 72] },
    props: [['pbars']], ground: true,
  },
  squat: {
    a: st({ W: [97, 47], E: [86, 60] }),
    b: { H: [104, 64], S: [94, 78], P: [74, 116], K: [108, 118], A: [101, 150], W: [92, 79], E: [80, 92] },
    front: [['bar', 'W']],
  },
  goblet: {
    a: st({ W: [110, 62], E: [104, 74] }),
    b: { H: [104, 64], S: [96, 78], P: [74, 116], K: [108, 118], A: [101, 150], W: [110, 92], E: [102, 104] },
    front: [['db', 'W']],
  },
  airsquat: {
    a: st({ E: [116, 60], W: [140, 58] }),
    b: { H: [104, 64], S: [96, 78], P: [74, 116], K: [108, 118], A: [101, 150], E: [120, 80], W: [144, 78] },
  },
  deadlift: {
    a: { H: [124, 76], S: [112, 84], P: [80, 108], K: [104, 120], A: [100, 150], E: [110, 109], W: [108, 136] },
    b: st({ W: [102, 93] }),
    front: [['bar', 'W', 13]],
  },
  rdl: {
    a: { H: [134, 86], S: [120, 92], P: [86, 96], K: [100, 122], A: [98, 150], E: [118, 116], W: [116, 132] },
    b: st({ W: [102, 93] }),
    front: [['bar', 'W', 11]],
  },
  row: {
    a: { H: [130, 62], S: [116, 70], P: [80, 92], K: [96, 120], A: [94, 150], E: [115, 94], W: [114, 117] },
    b: { H: [130, 62], S: [116, 70], P: [80, 92], K: [96, 120], A: [94, 150], E: [94, 82], W: [108, 100] },
    front: [['bar', 'W', 11]],
  },
  rowdb: {
    a: { H: [130, 62], S: [116, 70], P: [80, 92], K: [96, 120], A: [94, 150], E: [115, 94], W: [114, 117] },
    b: { H: [130, 62], S: [116, 70], P: [80, 92], K: [96, 120], A: [94, 150], E: [94, 82], W: [108, 100] },
    front: [['db', 'W']],
  },
  rearfly: {
    a: { H: [130, 62], S: [116, 70], P: [80, 92], K: [96, 120], A: [94, 150], E: [116, 94], W: [116, 116] },
    b: { H: [130, 62], S: [116, 70], P: [80, 92], K: [96, 120], A: [94, 150], E: [104, 50], W: [92, 30] },
    front: [['db', 'W']],
  },
  tkick: {
    a: { H: [130, 62], S: [116, 70], P: [80, 92], K: [96, 120], A: [94, 150], E: [94, 78], W: [100, 100] },
    b: { H: [130, 62], S: [116, 70], P: [80, 92], K: [96, 120], A: [94, 150], E: [94, 78], W: [72, 84] },
    front: [['db', 'W']],
  },
  pullup: {
    a: { H: [100, 40], S: [100, 56], S1: [88, 57], S2: [112, 57], P: [100, 98], P1: [93, 98], P2: [107, 98], E: [82, 33], W: [80, 8], E2: [118, 33], W2: [120, 8], K: [94, 126], A: [94, 152], K2: [106, 126], A2: [106, 152] },
    b: { H: [100, 4], S: [100, 20], S1: [88, 21], S2: [112, 21], P: [100, 62], P1: [93, 62], P2: [107, 62], E: [70, 26], W: [80, 8], E2: [130, 26], W2: [120, 8], K: [94, 90], A: [100, 114], K2: [106, 90], A2: [112, 114] },
    props: [['hbar', 56, 144, 8]], isFront: true, ground: false,
  },
  pulldown: {
    a: { H: [100, 52], S: [100, 68], S1: [88, 69], S2: [112, 69], P: [100, 110], P1: [93, 110], P2: [107, 110], E: [82, 44], W: [76, 20], E2: [118, 44], W2: [124, 20], K: [90, 118], A: [90, 150], K2: [110, 118], A2: [110, 150] },
    b: { H: [100, 52], S: [100, 68], S1: [88, 69], S2: [112, 69], P: [100, 110], P1: [93, 110], P2: [107, 110], E: [72, 80], W: [76, 58], E2: [128, 80], W2: [124, 58], K: [90, 118], A: [90, 150], K2: [110, 118], A2: [110, 150] },
    props: [['seatf']], front: [['lat']], isFront: true,
  },
  ohp: {
    a: st({ E: [106, 70], W: [110, 47] }), b: st({ E: [104, 22], W: [104, -1] }), front: [['bar', 'W', 11]],
  },
  ohpdb: {
    a: st({ E: [106, 70], W: [110, 47] }), b: st({ E: [104, 22], W: [104, -1] }), front: [['db', 'W']],
  },
  lateral: {
    a: fr(), b: fr({ E: [64, 50], W: [42, 54], E2: [136, 50], W2: [158, 54] }), front: [['db', 'W'], ['db', 'W2']], isFront: true,
  },
  frontraise: { a: st({ W: [104, 94], E: [102, 71] }), b: st({ E: [124, 48], W: [147, 46] }), front: [['db', 'W']] },
  shrug: {
    a: st({ W: [100, 96] }), b: { ...st(), S: [100, 39], E: [100, 64], W: [100, 89] }, front: [['db', 'W']],
  },
  facepull: {
    a: st({ E: [124, 48], W: [148, 46] }), b: st({ E: [90, 34], W: [112, 30] }), front: [['cable', 196, 36, 'W']],
  },
  curl: { a: st({ W: [102, 95] }), b: st({ E: [101, 71], W: [118, 54] }), front: [['db', 'W']] },
  curlbar: { a: st({ W: [102, 95] }), b: st({ E: [101, 71], W: [118, 54] }), front: [['bar', 'W', 10]] },
  curlcable: { a: st({ W: [104, 95] }), b: st({ E: [101, 71], W: [118, 54] }), front: [['cable', 150, 150, 'W']] },
  pushdown: {
    a: { ...st(), H: [104, 31], S: [103, 47], E: [104, 72], W: [124, 60] },
    b: { ...st(), H: [104, 31], S: [103, 47], E: [104, 72], W: [110, 95] },
    front: [['cable', 140, -10, 'W']],
  },
  ohext: { a: st({ E: [104, 22], W: [88, 40] }), b: st({ E: [104, 22], W: [106, -1] }), front: [['db', 'W']] },
  seatrow: {
    a: { H: [104, 66], S: [102, 82], P: [96, 124], K: [124, 116], A: [150, 128], E: [126, 84], W: [150, 88] },
    b: { H: [100, 66], S: [98, 82], P: [96, 124], K: [124, 116], A: [150, 128], E: [76, 92], W: [100, 98] },
    props: [['seatlow'], ['footplate']], front: [['cable', 196, 90, 'W']],
  },
  seatpush: {
    a: { H: [92, 50], S: [90, 66], P: [86, 108], K: [116, 108], A: [118, 138], E: [72, 80], W: [96, 82] },
    b: { H: [92, 50], S: [90, 66], P: [86, 108], K: [116, 108], A: [118, 138], E: [114, 70], W: [138, 72] },
    props: [['seatup']], front: [['handle', 'W']],
  },
  fly: {
    a: fr({ E: [66, 52], W: [46, 64], E2: [134, 52], W2: [154, 64] }),
    b: fr({ E: [82, 68], W: [98, 78], E2: [118, 68], W2: [102, 78] }),
    front: [['cable', 8, 30, 'W'], ['cable', 192, 30, 'W2']], isFront: true,
  },
  lunge: {
    a: { ...st(), K: [110, 119], A: [116, 150], K2: [90, 119], A2: [82, 150] },
    b: { H: [100, 62], S: [100, 78], P: [100, 120], E: [100, 102], W: [100, 125], K: [128, 120], A: [128, 150], K2: [92, 146], A2: [64, 146] },
    front: [['db', 'W']],
  },
  bulgarian: {
    a: { ...st(), K: [110, 119], A: [114, 150], K2: [84, 116], A2: [62, 112] },
    b: { H: [102, 62], S: [101, 78], P: [100, 120], E: [100, 102], W: [100, 125], K: [128, 122], A: [126, 150], K2: [84, 142], A2: [62, 112] },
    props: [['box', 40, 74, 112]], front: [['db', 'W']],
  },
  legpress: { footDir: 1,
    a: { H: [42, 84], S: [52, 98], P: [82, 122], K: [98, 94], A: [124, 98], E: [66, 116], W: [80, 126] },
    b: { H: [42, 84], S: [52, 98], P: [82, 122], K: [110, 108], A: [136, 92], E: [66, 116], W: [80, 126] },
    props: [['legseat']], front: [['plat', 'A']],
  },
  legext: {
    a: { H: [82, 46], S: [82, 62], P: [86, 104], K: [116, 104], A: [118, 134], E: [92, 84], W: [102, 106] },
    b: { H: [82, 46], S: [82, 62], P: [86, 104], K: [116, 104], A: [145, 96], E: [92, 84], W: [102, 106] },
    props: [['chair']], front: [['roller', 'A']],
  },
  legcurl: {
    a: { H: [154, 108], S: [138, 114], P: [96, 116], K: [66, 116], A: [36, 114], E: [152, 132], W: [164, 128] },
    b: { H: [154, 108], S: [138, 114], P: [96, 116], K: [66, 116], A: [74, 87], E: [152, 132], W: [164, 128] },
    props: [['flatbench', 50, 150, 122]], front: [['roller', 'A']],
  },
  calf: {
    a: st({ T: [110, 150] }), b: { ...mv(st(), 0, -8), T: [110, 150] }, front: [['db', 'W']],
  },
  hipthrust: { footDir: 1,
    a: { H: [38, 104], S: [54, 112], P: [88, 140], K: [118, 120], A: [121, 150], E: [70, 128], W: [86, 136] },
    b: { H: [38, 104], S: [54, 112], P: [88, 112], K: [118, 118], A: [121, 150], E: [70, 114], W: [86, 110] },
    props: [['box', 18, 56, 116]], front: [['bar', 'P', 11]],
  },
  bridge: { footDir: 1,
    a: { H: [34, 140], S: [50, 146], P: [92, 146], K: [116, 124], A: [124, 150], E: [70, 148], W: [92, 149] },
    b: { H: [34, 140], S: [50, 146], P: [90, 122], K: [116, 120], A: [124, 150], E: [70, 148], W: [92, 149] },
    props: [['mat', 16, 140]],
  },
  kickback: {
    a: { H: [152, 104], S: [140, 114], P: [98, 118], E: [141, 132], W: [142, 150], K: [100, 147], A: [70, 148], K2: [96, 148], A2: [66, 148] },
    b: { H: [152, 104], S: [140, 114], P: [98, 118], E: [141, 132], W: [142, 150], K: [70, 108], A: [42, 94], K2: [96, 148], A2: [66, 148] },
    props: [['mat', 40, 170]],
  },
  crunch: { footDir: 1,
    a: { H: [40, 138], S: [56, 144], P: [96, 146], K: [118, 124], A: [138, 148], E: [46, 128], W: [36, 132] },
    b: { H: [58, 112], S: [68, 126], P: [96, 146], K: [118, 124], A: [138, 148], E: [64, 104], W: [52, 108] },
    props: [['mat', 16, 160]],
  },
  legraise: { footDir: 1,
    a: { H: [40, 140], S: [56, 145], P: [98, 146], K: [128, 145], A: [158, 145], E: [80, 147], W: [98, 148] },
    b: { H: [40, 140], S: [56, 145], P: [98, 146], K: [106, 117], A: [110, 87], E: [80, 147], W: [98, 148] },
    props: [['mat', 16, 170]],
  },
  plank: {
    a: { H: [154, 118], S: [140, 126], P: [90, 133], K: [62, 141], A: [34, 148], E: [140, 150], W: [162, 150] },
    b: { H: [154, 117], S: [140, 125], P: [90, 130], K: [62, 140], A: [34, 148], E: [140, 150], W: [162, 150] },
    props: [['mat', 20, 176]], hold: true,
  },
  climber: {
    a: { H: [152, 96], S: [138, 104], P: [94, 122], K: [118, 132], A: [114, 150], K2: [66, 136], A2: [40, 148], E: [139, 127], W: [140, 150] },
    b: { H: [152, 96], S: [138, 104], P: [94, 122], K: [66, 136], A: [40, 148], K2: [118, 132], A2: [114, 150], E: [139, 127], W: [140, 150] },
    fast: true,
  },
  jack: {
    a: fr(), b: fr({ E: [74, 26], W: [70, 2], E2: [126, 26], W2: [130, 2], K: [84, 118], A: [74, 148], K2: [116, 118], A2: [126, 148] }),
    isFront: true, fast: true,
  },
  run: {
    a: { H: [104, 30], S: [102, 46], P: [98, 88], E: [116, 64], W: [130, 52], E2: [88, 68], W2: [84, 90], K: [122, 106], A: [116, 134], K2: [88, 116], A2: [70, 136] },
    b: { H: [104, 30], S: [102, 46], P: [98, 88], E: [88, 68], W: [84, 90], E2: [116, 64], W2: [130, 52], K: [88, 116], A: [70, 136], K2: [122, 106], A2: [116, 134] },
    props: [['belt']], fast: true, noFoot: true,
  },
  bike: {
    a: { H: [96, 40], S: [92, 56], P: [80, 96], E: [112, 70], W: [130, 78], K: [110, 82], A: [112, 112], K2: [100, 102], A2: [96, 132] },
    b: { H: [96, 40], S: [92, 56], P: [80, 96], E: [112, 70], W: [130, 78], K: [100, 102], A: [96, 132], K2: [110, 82], A2: [112, 112] },
    props: [['bike']], fast: true,
  },
};

// ---------- Dibujo ----------
const f = (n) => Math.round(n * 10) / 10;
const seg = (a, b) => (a && b ? `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}` : '');
const circ = (c, r) => `M${f(c[0] - r)} ${f(c[1])}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

function withDefaults(p, def) {
  const q = { ...p };
  if (!def.isFront) {
    if (!q.E2) q.E2 = [q.E[0] - 4, q.E[1]];
    if (!q.W2) q.W2 = [q.W[0] - 4, q.W[1]];
    if (!q.K2) q.K2 = [q.K[0] - 5, q.K[1]];
    if (!q.A2) q.A2 = [q.A[0] - 5, q.A[1]];
  }
  return q;
}

function lerpPose(a, b, e) {
  const o = {};
  for (const k in a) {
    const pa = a[k], pb = b[k] || pa;
    o[k] = [pa[0] + (pb[0] - pa[0]) * e, pa[1] + (pb[1] - pa[1]) * e];
  }
  return o;
}

function propPaths(list, p) {
  let s = '', fl = '';
  for (const pr of list || []) {
    const [t] = pr;
    if (t === 'bar') { const c = p[pr[1]], r = pr[2] || 13; fl += circ(c, r); s += `M${f(c[0] - 4)} ${f(c[1])}h8`; }
    else if (t === 'db') { const c = p[pr[1]]; fl += circ(c, 6); }
    else if (t === 'handle') { const c = p[pr[1]]; s += `M${f(c[0])} ${f(c[1] - 7)}v14`; }
    else if (t === 'cable') { const c = p[pr[3]]; s += `M${pr[1]} ${pr[2]}L${f(c[0])} ${f(c[1])}`; fl += circ([pr[1], pr[2]], 4); }
    else if (t === 'roller') { fl += circ(p[pr[1]], 6); }
    else if (t === 'plat') {
      const A = p.A, P = p.P, dx = A[0] - P[0], dy = A[1] - P[1], L = Math.hypot(dx, dy) || 1;
      const nx = -dy / L * 20, ny = dx / L * 20, ox = dx / L * 4, oy = dy / L * 4;
      s += `M${f(A[0] + ox + nx)} ${f(A[1] + oy + ny)}L${f(A[0] + ox - nx)} ${f(A[1] + oy - ny)}`;
    } else if (t === 'lat') {
      s += `M${f(p.W[0] - 14)} ${f(p.W[1])}L${f(p.W2[0] + 14)} ${f(p.W2[1])}M100 ${f(p.W[1])}L100 -14`;
    }
  }
  return { s, fl };
}

function staticProps(def) {
  let s = '';
  for (const pr of def.props || []) {
    const [t] = pr;
    if (t === 'bench') { const [, x1, x2, y] = pr; s += `M${x1} ${y}H${x2}M${x1 + 10} ${y}V150M${x2 - 10} ${y}V150`; }
    else if (t === 'flatbench') { const [, x1, x2, y] = pr; s += `M${x1} ${y}H${x2}M${x1 + 12} ${y}V150M${x2 - 12} ${y}V150`; }
    else if (t === 'box') { const [, x1, x2, y] = pr; s += `M${x1} 150V${y}H${x2}V150`; }
    else if (t === 'incline') s += 'M58 106L100 128H110M50 102L60 92M100 128V150M70 112V150';
    else if (t === 'hbar') { const [, x1, x2, y] = pr; s += `M${x1} ${y}H${x2}`; }
    else if (t === 'pbars') s += 'M84 76H150M140 76V150M92 76V150';
    else if (t === 'seatf') s += 'M76 116H124M100 116V150M84 150H116';
    else if (t === 'seatlow') s += 'M80 130H112M96 130V150';
    else if (t === 'footplate') s += 'M156 116V142';
    else if (t === 'seatup') s += 'M74 114H112M92 114V150M76 112L76 56';
    else if (t === 'legseat') s += 'M38 96L76 128H98M60 114V150M90 128V150';
    else if (t === 'chair') s += 'M76 112H112M94 112V150M74 110L72 56';
    else if (t === 'mat') { const [, x1, x2] = pr; s += `M${x1} 152H${x2}`; }
    else if (t === 'belt') s += 'M36 146H170M40 152H166M160 146L168 92M160 92H176';
    else if (t === 'bike') s += 'M80 100H66M78 100L104 140M104 140L126 140M126 140L134 76M134 76H142' + circ([104, 122], 18).replace(/^M/, 'M');
  }
  return s;
}

function paths(def, p) {
  const fr = def.isFront;
  let far = '', body = '';
  const S1 = p.S1 || p.S, S2 = p.S2 || p.S, P1 = p.P1 || p.P, P2 = p.P2 || p.P;
  // tronco y cuello
  body += seg(p.S, p.P);
  if (p.S1) body += seg(p.S1, p.S2);
  if (p.P1) body += seg(p.P1, p.P2);
  // extremidades
  const armN = seg(S1, p.E) + seg(p.E, p.W);
  const legN = seg(P1, p.K) + seg(p.K, p.A);
  const armF = p.E2 ? seg(S2, p.E2) + seg(p.E2, p.W2) : '';
  const legF = p.K2 ? seg(P2, p.K2) + seg(p.K2, p.A2) : '';
  let footN = '', footF = '';
  if (!fr && !def.noFoot) {
    const d = (p.H[0] >= p.P[0] || def.footDir === 1) ? 1 : -1;
    footN = p.T ? seg(p.A, p.T) : seg(p.A, [p.A[0] + 9 * d, p.A[1]]);
    if (p.A2) footF = seg(p.A2, [p.A2[0] + 9 * d, p.A2[1]]);
  }
  if (fr) body += armN + armF + legN + legF;
  else { far = armF + legF + footF; body += armN + legN + footN; }
  // cuello
  const dx = p.H[0] - p.S[0], dy = p.H[1] - p.S[1], L = Math.hypot(dx, dy) || 1;
  body += seg(p.S, [p.S[0] + dx / L * 6, p.S[1] + dy / L * 6]);
  return { far, body };
}

function svgShell(id, def, cls = '') {
  const g = def.ground === false ? '' : '<path class="fg-ground" d="M6 150H194"/>';
  return `<svg class="fig ${cls}" viewBox="0 -14 200 174" aria-hidden="true" data-fig="${id}">${g}<path class="fg-prop" d="${staticProps(def)}"/><path class="fg-far" d=""/><path class="fg-body" d=""/><circle class="fg-head" r="9" cx="0" cy="0"/><path class="fg-pfill" d=""/><path class="fg-pline" d=""/></svg>`;
}

function paint(svg, def, e) {
  const p = withDefaults(lerpPose(def.a, def.b, e), def);
  const { far, body } = paths(def, p);
  const pr = propPaths(def.front, p);
  const c = svg.children;
  const off = def.ground === false ? 0 : 1;
  c[off + 1].setAttribute('d', far);
  c[off + 2].setAttribute('d', body);
  c[off + 3].setAttribute('cx', f(p.H[0]));
  c[off + 3].setAttribute('cy', f(p.H[1]));
  c[off + 4].setAttribute('d', pr.fl);
  c[off + 5].setAttribute('d', pr.s);
}

// Figura estática (para listas): se pinta una vez, sin animación
export function figStatic(anim, e = 1) {
  const def = ANIMS[anim] || ANIMS.curl;
  const tmp = document.createElement('div');
  tmp.innerHTML = svgShell(anim, def, 'still');
  paint(tmp.firstChild, def, e);
  return tmp.innerHTML;
}

// Figura animada: devuelve el HTML; luego hay que llamar a animateFigs(root)
export function figAnimated(anim) {
  const def = ANIMS[anim] || ANIMS.curl;
  return svgShell(anim, def, 'live');
}

const live = new Set();
let raf = 0;
const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const io = typeof IntersectionObserver === 'function'
  ? new IntersectionObserver((ents) => { for (const en of ents) { if (en.isIntersecting) live.add(en.target); else live.delete(en.target); } loop(); })
  : null;

function loop() {
  if (raf || !live.size) return;
  raf = requestAnimationFrame(tick);
}
function tick(now) {
  raf = 0;
  for (const svg of live) {
    if (!svg.isConnected) { live.delete(svg); io && io.unobserve(svg); continue; }
    const def = ANIMS[svg.dataset.fig] || ANIMS.curl;
    const per = def.fast ? 900 : def.hold ? 3200 : 2600;
    const t = (now % per) / per;
    const e = (1 - Math.cos(t * 2 * Math.PI)) / 2;
    paint(svg, def, e);
  }
  loop();
}

export function animateFigs(root = document) {
  root.querySelectorAll('svg.fig.live').forEach((svg) => {
    const def = ANIMS[svg.dataset.fig] || ANIMS.curl;
    paint(svg, def, 0);
    if (reduce || !io) { paint(svg, def, 1); return; }
    io.observe(svg);
  });
}
