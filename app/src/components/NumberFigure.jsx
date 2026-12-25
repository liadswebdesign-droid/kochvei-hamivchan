// "Missing number in a figure": draws item.figure (see gen/figures.js for the cell order of each layout) as inline SVG.
// Each layout has its own picture: balloon, flag, wall, machine, fork, arrow boxes, wheel, butterfly, house.
// Figures run left to right; a small start mark shows where to begin. The gap has a dashed outline and "?", or `reveal`.
import '../number-figure.css';
import { t } from '../lib/content.js';

const C = { sky: '#cfeaf8', mint: '#d5f2df', sun: '#ffe9a8', rose: '#fbd5dc', lilac: '#e3d9f8', peach: '#ffdcc2', cream: '#fff7e2', green: '#1f7f4a' };
const SCALE = { sm: 0.65, md: 0.85, lg: 1 };

const Text = ({ x, y, v, cls = '' }) => <text class={`nf-num ${cls}`} x={x} y={y} dy="0.35em">{v}</text>;

// One number. Shapes that stand alone (`own`) turn dashed when they are the gap; a slice of a bigger shape keeps its
// outline and gets a dashed disc inside.
function Cell({ v, x, y, fill, shape: Tag, reveal, own = true, r = 29, ...geo }) {
  if (v !== null) {
    return (
      <>
        <Tag class="nf-line" fill={fill} {...geo} />
        <Text x={x} y={y} v={v} />
      </>
    );
  }
  const cls = `nf-gap ${reveal != null ? 'is-filled' : ''}`;
  return (
    <>
      <Tag class={own ? cls : 'nf-line'} fill={own ? undefined : '#fff'} {...geo} />
      {!own && <circle class={cls} cx={x} cy={y} r={reveal > 99 ? r + 8 : r} />}
      <Text x={x} y={y} v={reveal != null ? reveal : '?'} cls={reveal != null ? 'nf-found' : 'nf-ask'} />
    </>
  );
}

const Start = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="13" fill={C.green} />
    <path d="M-4-6.5L7 0L-4 6.5Z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round" />
  </g>
);
// an arrow of length `len` pointing right from (x, y), turned by `turn` degrees
const Arrow = ({ x, y, len, turn = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <path class="nf-line" fill="none" d={`M0 0H${len}M${len - 11}-8L${len} 0L${len - 11} 8`} />
  </g>
);

// ---- the nine pictures: each takes the cells of one instance and draws around (0, 0) ------------------------------
const S30 = 95 * Math.cos(Math.PI / 6);
function Balloon({ c, reveal }) {
  return (
    <>
      <path class="nf-thin" d="M0 112C14 124-14 136 0 150" />
      <path class="nf-line" d="M0 94L-10 112H10Z" fill={C.rose} />
      <Cell shape="path" d={`M0 0V-95A95 95 0 0 0 ${-S30} 47.5Z`} fill={C.sky} x={-46} y={-24} v={c[0]} reveal={reveal} own={false} />
      <Cell shape="path" d={`M0 0V-95A95 95 0 0 1 ${S30} 47.5Z`} fill={C.sun} x={46} y={-24} v={c[1]} reveal={reveal} own={false} />
      <Cell shape="path" d={`M0 0L${-S30} 47.5A95 95 0 0 0 ${S30} 47.5Z`} fill={C.rose} x={0} y={56} v={c[2]} reveal={reveal} own={false} />
    </>
  );
}
function Flag({ c, reveal }) {
  return (
    <>
      <Cell shape="path" d="M-118-90H0V8H-63Z" fill={C.mint} x={-46} y={-44} v={c[0]} reveal={reveal} own={false} />
      <Cell shape="path" d="M118-90H0V8H63Z" fill={C.lilac} x={46} y={-44} v={c[1]} reveal={reveal} own={false} />
      <Cell shape="path" d="M-63 8H63L0 116Z" fill={C.peach} x={0} y={41} v={c[2]} reveal={reveal} own={false} r={26} />
      <path class="nf-line" fill="none" d="M-124-90H124" />
    </>
  );
}
const BRICKS = [[0, -74], [-53, 0], [53, 0], [-106, 74], [0, 74], [106, 74]];
function Wall({ c, reveal }) {
  return (
    <>
      <path class="nf-line" fill={C.rose} d="M0-111V-146L30-134L0-122" />
      {BRICKS.map(([x, y], i) => (
        <Cell key={i} x={x} y={y} v={c[i]} reveal={reveal} fill={[C.sun, C.peach, C.cream][i ? (i < 3 ? 1 : 2) : 0]} {...box(x, y, 98, 66, 12)} />
      ))}
    </>
  );
}
// A rect needs its own x and y, and <Cell> already uses x and y for the number: a path keeps the two apart.
function box(x, y, w, h, q) {
  const [l, u] = [x - w / 2, y - h / 2];
  return { shape: 'path', d: `M${l + q} ${u}H${l + w - q}A${q} ${q} 0 0 1 ${l + w} ${u + q}V${u + h - q}A${q} ${q} 0 0 1 ${l + w - q} ${u + h}H${l + q}A${q} ${q} 0 0 1 ${l} ${u + h - q}V${u + q}A${q} ${q} 0 0 1 ${l + q} ${u}Z` };
}
const ball = (x, y, r) => ({ shape: 'path', d: `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z` });

function Gear({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 45, 90, 135].map((a) => <path key={a} class="nf-line" d="M0-19V19" transform={`rotate(${a})`} />)}
      <circle class="nf-line" r="13" fill="#fff" />
    </g>
  );
}
const Star = ({ x, y }) => <path class="nf-line" fill="#fff" transform={`translate(${x} ${y})`} d="M0-20L6-7L20-6L9 4L13 18L0 10L-13 18L-9 4L-20-6L-6-7Z" />;
const Funnel = ({ x }) => <path class="nf-line" fill="#fff" d={`M${x - 24}-52H${x + 24}L${x + 12}-38H${x - 12}Z`} />;
function Machine({ c, reveal, variant }) {
  if (variant === 'steps') {
    return (
      <>
        <Arrow x={-201} y={0} len={34} /><Arrow x={-80} y={0} len={34} /><Arrow x={43} y={0} len={34} /><Arrow x={164} y={0} len={34} />
        <Funnel x={-122} /><path class="nf-line" fill={C.lilac} d={box(-122, 0, 74, 74, 14).d} /><Gear x={-122} y={0} />
        <Funnel x={122} /><path class="nf-line" fill={C.mint} d={box(122, 0, 74, 74, 14).d} /><Star x={122} y={0} />
        {[-242, 0, 242].map((x, i) => <Cell key={i} {...ball(x, 0, 38)} fill={C.cream} x={x} y={0} v={c[i]} reveal={reveal} />)}
      </>
    );
  }
  return (
    <>
      <Arrow x={-118} y={0} len={48} /><Arrow x={72} y={0} len={48} />
      <Funnel x={0} />
      <path class="nf-line" fill={C.lilac} d={box(0, 0, 124, 78, 16).d} />
      <Cell {...box(0, 0, 84, 54, 10)} fill="#fff" x={0} y={0} v={c[1]} reveal={reveal} />
      <Cell {...ball(-160, 0, 38)} fill={C.cream} x={-160} y={0} v={c[0]} reveal={reveal} />
      <Cell {...ball(164, 0, 38)} fill={C.sun} x={164} y={0} v={c[2]} reveal={reveal} />
    </>
  );
}
function Fork({ c, reveal }) {
  return (
    <>
      <Arrow x={-34} y={-22} len={62} turn={-34} /><Arrow x={-34} y={22} len={62} turn={34} />
      <Cell shape="path" d="M-108 0L-88-36H-48L-28 0L-48 36H-88Z" fill={C.sun} x={-68} y={0} v={c[0]} reveal={reveal} />
      <Cell {...ball(60, -62, 40)} fill={C.sky} x={60} y={-62} v={c[1]} reveal={reveal} />
      <Cell {...box(60, 62, 80, 74, 14)} fill={C.rose} x={60} y={62} v={c[2]} reveal={reveal} />
    </>
  );
}
const polar = (deg, r) => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)].map((n) => n.toFixed(1)).join(' ');
const slice = (mid, r1, r2) => `M${polar(mid - 45, r1)}A${r1} ${r1} 0 0 1 ${polar(mid + 45, r1)}L${polar(mid + 45, r2)}A${r2} ${r2} 0 0 0 ${polar(mid - 45, r2)}Z`;
function Wheel({ c, reveal }) {
  return (
    <>
      {[-90, 0, 90, 180].map((a, i) => {
        const at = (r) => ({ x: Math.round(r * Math.cos((a * Math.PI) / 180)), y: Math.round(r * Math.sin((a * Math.PI) / 180)) });
        return (
          <g key={a}>
            <Cell shape="path" d={slice(a, 114, 180)} fill={i % 2 ? C.sky : C.mint} {...at(147)} v={c[2 + 2 * i]} reveal={reveal} own={false} r={28} />
            <Cell shape="path" d={slice(a, 46, 114)} fill={C.cream} {...at(81)} v={c[1 + 2 * i]} reveal={reveal} own={false} r={28} />
          </g>
        );
      })}
      <Cell {...ball(0, 0, 46)} fill={C.peach} x={0} y={0} v={c[0]} reveal={reveal} />
    </>
  );
}
function Butterfly({ c, reveal }) {
  const top = 'M20-14C24-70 62-104 98-96C128-88 126-40 100-18C78 0 46 2 20-4Z';
  const low = 'M20 6C44 0 82 4 96 28C108 54 92 88 66 88C40 88 22 52 20 20Z';
  return (
    <>
      <path class="nf-thin" d="M-8-62C-10-86-24-96-34-94M8-62C10-86 24-96 34-94" />
      <g transform="scale(-1 1)"><path class="nf-line" d={top} fill={C.lilac} /><path class="nf-line" d={low} fill={C.sky} /></g>
      <path class="nf-line" d={top} fill={C.lilac} /><path class="nf-line" d={low} fill={C.sky} />
      {[[-76, -48], [-62, 42], [76, -48], [62, 42]].map(([x, y], i) => <Wing key={i} x={x} y={y} v={c[i]} reveal={reveal} />)}
      <Cell {...box(0, 0, 58, 128, 28)} fill={C.sun} x={0} y={0} v={c[4]} reveal={reveal} />
    </>
  );
}
// a wing's number: the wing is already drawn, only the gap adds its dashed disc
const Wing = ({ x, y, v, reveal }) => (v !== null ? <Text x={x} y={y} v={v} /> : <Cell {...ball(x, y, 28)} x={x} y={y} v={v} reveal={reveal} />);
function House({ c, reveal }) {
  return (
    <>
      <path class="nf-line" fill={C.cream} d="M-96-14H96V122H-96Z" />
      <path class="nf-line" fill={C.sun} d="M48-60V-124H72V-40" />
      <Cell shape="path" d="M-116-14L0-122L116-14Z" fill={C.rose} x={0} y={-46} v={c[3]} reveal={reveal} own={false} r={27} />
      <Cell {...box(-61, 28, 56, 54, 8)} fill={C.sky} x={-61} y={28} v={c[0]} reveal={reveal} />
      <Cell {...box(61, 28, 56, 54, 8)} fill={C.sky} x={61} y={28} v={c[1]} reveal={reveal} />
      <Cell shape="path" d="M-29 122V64A29 29 0 0 1 29 64V122Z" fill={C.mint} x={0} y={84} v={c[2]} reveal={reveal} />
    </>
  );
}

// ---- sizes: half width, top and bottom of one instance ------------------------------------------------------------
const PICTURES = {
  nfc: { draw: Balloon, half: 97, top: -99, bottom: 152, gap: 44 },
  nft: { draw: Flag, half: 124, top: -94, bottom: 120, gap: 0 },
  nfp: { draw: Wall, half: 157, top: -150, bottom: 110, gap: 50 },
  nff: { draw: Fork, half: 110, top: -104, bottom: 103, gap: 34 },
  nfr: { draw: Wheel, half: 183, top: -183, bottom: 183, gap: 0 },
  nfb: { draw: Butterfly, half: 124, top: -104, bottom: 92, gap: 16 },
  nfh: { draw: House, half: 118, top: -128, bottom: 126, gap: 24 },
};
const PAD = 6;

function row(figure, reveal) {
  const p = PICTURES[figure.layout];
  const Draw = p.draw;
  const n = figure.instances.length;
  const mark = figure.layout === 'nfr' ? 0 : 34; // the wheel has no first figure: no start mark
  const W = mark + n * 2 * p.half + (n - 1) * p.gap + 2 * PAD;
  const H = p.bottom - p.top + 2 * PAD;
  return {
    W, H,
    body: (
      <>
        {mark > 0 && <Start x={PAD + 14} y={figure.layout === 'nfp' ? H - PAD - 34 : H / 2} />}
        {figure.instances.map((inst, i) => (
          <g key={i} transform={`translate(${PAD + mark + p.half + i * (2 * p.half + p.gap)} ${PAD - p.top})`}>
            <Draw c={inst.cells} reveal={reveal} />
          </g>
        ))}
      </>
    ),
  };
}
// machines stand one under the other
function column(figure, reveal) {
  const half = figure.variant === 'steps' ? 284 : 206;
  const W = 2 * half + 34 + 2 * PAD;
  const H = figure.instances.length * 112 + 2 * PAD;
  return {
    W, H,
    body: (
      <>
        <Start x={PAD + 14} y={PAD + 64} />
        {figure.instances.map((inst, i) => (
          <g key={i} transform={`translate(${PAD + 34 + half} ${PAD + 64 + i * 112})`}>
            <Machine c={inst.cells} reveal={reveal} variant={figure.variant} />
          </g>
        ))}
      </>
    ),
  };
}
// boxes joined by 1–3 arrows; with `dirs` the chain climbs and drops
function chain(figure, reveal) {
  const { arrows, dirs } = figure;
  const cells = figure.instances[0].cells;
  const [w, link, rise] = [80, 52, 44];
  const up = [0];
  if (dirs) dirs.forEach((d) => up.push(up[up.length - 1] - d * rise));
  const y = (i) => (dirs ? up[i] - Math.min(...up) : 0) + 42 + PAD;
  const x = (i) => PAD + 34 + i * (w + link) + w / 2;
  return {
    W: x(cells.length - 1) + w / 2 + PAD,
    H: (dirs ? Math.max(...up) - Math.min(...up) : 0) + 84 + 2 * PAD,
    body: (
      <>
        <Start x={PAD + 14} y={y(0)} />
        {arrows.map((n, i) => Array.from({ length: n }, (_, k) => (
          <Arrow key={i + '-' + k} x={x(i) + w / 2 + 7} y={(y(i) + (dirs ? y(i + 1) : y(i))) / 2 + (k - (n - 1) / 2) * 24 + (dirs ? dirs[i] * 13 : 0)} len={dirs ? 44 : 38} turn={dirs ? -dirs[i] * 34 : 0} />
        )))}
        {cells.map((v, i) => <Cell key={i} {...box(x(i), y(i), w, 72, 14)} fill={i % 2 ? C.sky : C.sun} x={x(i)} y={y(i)} v={v} reveal={reveal} />)}
      </>
    ),
  };
}

export function figureLabel(figure, reveal) {
  const numbers = figure.instances.map((x) => x.cells.map((v) => v ?? reveal ?? '?').join(', ')).join('; ');
  return `${t('s2.nf.label.' + figure.layout)}: ${numbers}`;
}

export function NumberFigure({ item, size = 'lg', reveal = null }) {
  const { figure } = item;
  const { W, H, body } = (figure.layout === 'nfa' ? chain : figure.layout === 'nfm' ? column : row)(figure, reveal);
  return (
    <svg class={`numfig numfig-${figure.layout}`} dir="ltr" viewBox={`0 0 ${W} ${H}`} width={Math.round(W * (SCALE[size] || 1))} role="img" aria-label={figureLabel(figure, reveal)}>
      {body}
    </svg>
  );
}
