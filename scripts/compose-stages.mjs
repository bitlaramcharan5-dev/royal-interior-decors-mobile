import sharp from 'sharp';
import fs from 'node:fs';

const W = 756;
const H = 1344;
const OUT_DIR = 'assets-src/composed';
fs.mkdirSync(OUT_DIR, { recursive: true });

function computeHomography(src, dst) {
  const A = [];
  const b = [];
  for (let i = 0; i < 4; i++) {
    const { x: xs, y: ys } = src[i];
    const { x: xd, y: yd } = dst[i];
    A.push([xs, ys, 1, 0, 0, 0, -xd * xs, -xd * ys]);
    b.push(xd);
    A.push([0, 0, 0, xs, ys, 1, -yd * xs, -yd * ys]);
    b.push(yd);
  }
  const n = 8;
  for (let i = 0; i < n; i++) {
    let maxRow = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(A[k][i]) > Math.abs(A[maxRow][i])) maxRow = k;
    }
    [A[i], A[maxRow]] = [A[maxRow], A[i]];
    [b[i], b[maxRow]] = [b[maxRow], b[i]];
    for (let k = i + 1; k < n; k++) {
      const f = A[k][i] / A[i][i];
      for (let j = i; j < n; j++) A[k][j] -= f * A[i][j];
      b[k] -= f * b[i];
    }
  }
  const h = new Array(8).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = b[i];
    for (let j = i + 1; j < n; j++) sum -= A[i][j] * h[j];
    h[i] = sum / A[i][i];
  }
  return [h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], 1];
}

function applyH(Hmat, x, y) {
  const d = Hmat[6] * x + Hmat[7] * y + Hmat[8];
  return [(Hmat[0] * x + Hmat[1] * y + Hmat[2]) / d, (Hmat[3] * x + Hmat[4] * y + Hmat[5]) / d];
}

function clamp(v, min = 0, max = 255) {
  return v < min ? min : v > max ? max : v;
}

function sampleBilinear(buf, sw, sh, sx, sy, tile = false) {
  if (tile) {
    sx = ((sx % sw) + sw) % sw;
    sy = ((sy % sh) + sh) % sh;
  } else {
    sx = Math.max(0, Math.min(sw - 1.001, sx));
    sy = Math.max(0, Math.min(sh - 1.001, sy));
  }
  const x0 = Math.floor(sx);
  const y0 = Math.floor(sy);
  const x1 = tile ? (x0 + 1) % sw : Math.min(sw - 1, x0 + 1);
  const y1 = tile ? (y0 + 1) % sh : Math.min(sh - 1, y0 + 1);
  const fx = sx - x0;
  const fy = sy - y0;
  const i00 = (y0 * sw + x0) * 4;
  const i10 = (y0 * sw + x1) * 4;
  const i01 = (y1 * sw + x0) * 4;
  const i11 = (y1 * sw + x1) * 4;
  const out = [0, 0, 0];
  for (let c = 0; c < 3; c++) {
    const top = buf[i00 + c] * (1 - fx) + buf[i10 + c] * fx;
    const bot = buf[i01 + c] * (1 - fx) + buf[i11 + c] * fx;
    out[c] = top * (1 - fy) + bot * fy;
  }
  return out;
}

async function createPolyMask(poly, blur = 1.2) {
  const pts = poly.map((p) => `${p.x},${p.y}`).join(' ');
  const svg = Buffer.from(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><polygon points="${pts}" fill="#ffffff"/></svg>`
  );
  let p = sharp(svg).ensureAlpha();
  if (blur > 0) p = p.blur(blur);
  const { data } = await p.raw().toBuffer({ resolveWithObject: true });
  return data;
}

// 1. Load base Stage 1
const baseRaw = await sharp('assets-src/stage-01.jpg').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const baseBuf = baseRaw.data;

// 2. Build a 100% SEAMLESS mirror-tiled travertine marble stone slab from clean lower band of cat-tv-unit (zero console glow!)
const tileSrc = await sharp('assets-src/cat-tv-unit.jpg')
  .extract({ left: 100, top: Math.round(H * 0.905), width: 320, height: 112 })
  .resize(384, 384, { fit: 'cover' })
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

// Normalize brightness slightly across the sample so tiling is undetectable
let avgR = 0, avgG = 0, avgB = 0;
const tCount = 384 * 384;
for (let i = 0; i < tCount * 4; i += 4) {
  avgR += tileSrc.data[i];
  avgG += tileSrc.data[i + 1];
  avgB += tileSrc.data[i + 2];
}
avgR /= tCount; avgG /= tCount; avgB /= tCount;
const targetR = 204, targetG = 192, targetB = 175;
for (let i = 0; i < tCount * 4; i += 4) {
  tileSrc.data[i] = Math.round(clamp(tileSrc.data[i] * (targetR / avgR)));
  tileSrc.data[i + 1] = Math.round(clamp(tileSrc.data[i + 1] * (targetG / avgG)));
  tileSrc.data[i + 2] = Math.round(clamp(tileSrc.data[i + 2] * (targetB / avgB)));
}

// Mirror 4-way for seamless infinite stone slab texture (768x768)
const tileW = 768, tileH = 768;
const seamlessTile = Buffer.alloc(tileW * tileH * 4);
for (let y = 0; y < tileH; y++) {
  const sy = y < 384 ? y : 767 - y;
  for (let x = 0; x < tileW; x++) {
    const sx = x < 384 ? x : 767 - x;
    const si = (sy * 384 + sx) * 4;
    const di = (y * tileW + x) * 4;
    seamlessTile[di] = tileSrc.data[si];
    seamlessTile[di + 1] = tileSrc.data[si + 1];
    seamlessTile[di + 2] = tileSrc.data[si + 2];
    seamlessTile[di + 3] = 255;
  }
}

// 3. Build a 100% uniform, silky warm ivory limewash plaster texture (subtle natural trowel grain, zero diagonal patch shadow!)
const pTileW = 512, pTileH = 512;
const plasterSeamless = Buffer.alloc(pTileW * pTileH * 4);
for (let y = 0; y < pTileH; y++) {
  for (let x = 0; x < pTileW; x++) {
    // Subtle organic architectural limewash mineral variation
    const n1 = Math.sin(x * 0.025 + Math.cos(y * 0.021) * 1.4) * 3.5;
    const n2 = Math.cos(y * 0.043 - Math.sin(x * 0.037) * 1.1) * 2.5;
    const grain = ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1) * 2.2 - 1.1;
    const v = n1 + n2 + grain;
    const di = (y * pTileW + x) * 4;
    plasterSeamless[di] = Math.round(clamp(234 + v));
    plasterSeamless[di + 1] = Math.round(clamp(226 + v * 0.95));
    plasterSeamless[di + 2] = Math.round(clamp(213 + v * 0.88));
    plasterSeamless[di + 3] = 255;
  }
}

// 4. Exact architectural polygons of stage-01
const BACK_WALL = [
  { x: 199, y: 447 },
  { x: 601, y: 447 },
  { x: 601, y: 832 },
  { x: 199, y: 832 }
];
const RIGHT_WALL = [
  { x: 600, y: 447 },
  { x: 756, y: 186 },
  { x: 756, y: 1022 },
  { x: 600, y: 831 }
];
const CEILING = [
  { x: 0, y: 0 },
  { x: 756, y: 0 },
  { x: 756, y: 188 },
  { x: 600, y: 449 },
  { x: 200, y: 449 },
  { x: 0, y: 188 }
];
const FLOOR_POLY = [
  { x: 199, y: 831 },
  { x: 601, y: 831 },
  { x: 756, y: 1020 },
  { x: 756, y: 1344 },
  { x: 0, y: 1344 },
  { x: 0, y: 1004 }
];
const LEFT_PIER = [
  { x: 168, y: 404 },
  { x: 202, y: 446 },
  { x: 202, y: 833 },
  { x: 168, y: 874 }
];
const LEFT_HEADER = [
  { x: 0, y: 184 },
  { x: 204, y: 448 },
  { x: 170, y: 432 },
  { x: 0, y: 365 }
];
const LEFT_CURB = [
  { x: 0, y: 984 },
  { x: 169, y: 856 },
  { x: 202, y: 831 },
  { x: 0, y: 1008 }
];
const WINDOW_GLASS = [
  { x: 0, y: 348 },
  { x: 168, y: 410 },
  { x: 168, y: 866 },
  { x: 0, y: 996 }
];

const backMask = await createPolyMask(BACK_WALL, 1.0);
const rightMask = await createPolyMask(RIGHT_WALL, 1.2);
const ceilMask = await createPolyMask(CEILING, 1.2);
const floorMask = await createPolyMask(FLOOR_POLY, 1.2);
const leftPierMask = await createPolyMask(LEFT_PIER, 1.0);
const leftHeaderMask = await createPolyMask(LEFT_HEADER, 1.0);
const leftCurbMask = await createPolyMask(LEFT_CURB, 1.0);
const windowMask = await createPolyMask(WINDOW_GLASS, 1.5);

// Floor homography: map screen floor coordinates back to a clean virtual horizontal stone grid
// Grid uses tile unit = 128px, so 4 columns across room width (x=199..601)
const H_floor_inv = computeHomography(
  [
    { x: 199, y: 831 },
    { x: 601, y: 831 },
    { x: 1020, y: 1344 },
    { x: -220, y: 1344 }
  ],
  [
    { x: 0, y: 0 },
    { x: 3, y: 0 },
    { x: 3, y: 4.4 },
    { x: 0, y: 4.4 }
  ]
);

// =========================================================================
// STAGE 2: Smooth Warm Ivory Limewash Walls + Seamless Travertine Tile Floor + Recessed Gypsum Ceiling
// =========================================================================
const s2 = Buffer.from(baseBuf);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;

    // Back wall
    const bm = backMask[i] / 255;
    if (bm > 0.01) {
      const [pr, pg, pb] = sampleBilinear(plasterSeamless, pTileW, pTileH, x * 1.15, y * 1.15, true);
      const daylight = 1.04 - ((x - 199) / 402) * 0.22 - ((y - 447) / 385) * 0.06;
      const edgeX = Math.min(x - 199, 601 - x);
      const edgeY = Math.min(y - 447, 832 - y);
      const ao = Math.min(1, 0.84 + 0.16 * Math.min(edgeX / 24, edgeY / 24, 1));
      s2[i] = Math.round(s2[i] * (1 - bm) + clamp(pr * daylight * ao) * bm);
      s2[i + 1] = Math.round(s2[i + 1] * (1 - bm) + clamp(pg * daylight * ao * 0.99) * bm);
      s2[i + 2] = Math.round(s2[i + 2] * (1 - bm) + clamp(pb * daylight * ao * 0.96) * bm);
    }

    // Right wall — completely uniform silky warm ivory limewash (no raw shadow blotch!)
    const rm = rightMask[i] / 255;
    if (rm > 0.01) {
      const [pr, pg, pb] = sampleBilinear(plasterSeamless, pTileW, pTileH, x * 1.1 + 120, y * 1.1, true);
      const depthT = Math.max(0, Math.min(1, (x - 600) / 156));
      const daylight = 0.86 + depthT * 0.16;
      const topY = 447 - depthT * 261;
      const botY = 831 + depthT * 191;
      const topAO = Math.min(1, 0.85 + 0.15 * Math.min(Math.max(0, y - topY) / 28, 1));
      const botAO = Math.min(1, 0.86 + 0.14 * Math.min(Math.max(0, botY - y) / 22, 1));
      const cornerAO = Math.min(1, 0.88 + 0.12 * Math.min(depthT * 5, 1));
      const k = daylight * topAO * botAO * cornerAO;
      s2[i] = Math.round(s2[i] * (1 - rm) + clamp(pr * k) * rm);
      s2[i + 1] = Math.round(s2[i + 1] * (1 - rm) + clamp(pg * k * 0.99) * rm);
      s2[i + 2] = Math.round(s2[i + 2] * (1 - rm) + clamp(pb * k * 0.96) * rm);
    }

    // Left pier / soffit / curb
    const lm = Math.max(leftPierMask[i], leftHeaderMask[i], leftCurbMask[i]) / 255;
    if (lm > 0.01) {
      const [pr, pg, pb] = sampleBilinear(plasterSeamless, pTileW, pTileH, x, y, true);
      const isCurb = leftCurbMask[i] > 100;
      const k = isCurb ? 0.68 : 0.82;
      s2[i] = Math.round(s2[i] * (1 - lm) + clamp(pr * k) * lm);
      s2[i + 1] = Math.round(s2[i + 1] * (1 - lm) + clamp(pg * k * 0.98) * lm);
      s2[i + 2] = Math.round(s2[i + 2] * (1 - lm) + clamp(pb * k * 0.95) * lm);
    }

    // Seamless large-format travertine marble floor with delicate grout lines + daylight bounce
    const fm = floorMask[i] / 255;
    if (fm > 0.01) {
      const [u, v] = applyH(H_floor_inv, x, y);
      const [tr, tg, tb] = sampleBilinear(seamlessTile, tileW, tileH, u * 210, v * 210, true);

      // Subtle architectural grout line (1px fine recessed bevel every 1.0 tile unit!)
      const fu = Math.abs(u - Math.round(u));
      const fv = Math.abs(v - Math.round(v));
      const groutU = fu < 0.008 ? 0.82 : 1.0;
      const groutV = fv < 0.009 ? 0.84 : 1.0;
      const grout = Math.min(groutU, groutV);

      // Subtle natural stone block tonal variation per tile
      const tileId = Math.abs(Math.floor(u) * 7 + Math.floor(v) * 13) % 5;
      const blockVar = 0.97 + tileId * 0.015;

      // Soft daylight wash from tall left window
      const winX = Math.max(0, x - (199 - (y - 831) * 0.95)) / 560;
      const sheen = 1.04 - winX * 0.14;
      const backAO = Math.min(1, 0.78 + 0.22 * Math.min(Math.max(0, y - 831) / 30, 1));
      const rightEdgeX = 600 + ((y - 831) / 191) * 156;
      const rightAO = y < 1024 ? Math.min(1, 0.82 + 0.18 * Math.min(Math.max(0, rightEdgeX - x) / 34, 1)) : 1;

      const k = sheen * backAO * rightAO * grout * blockVar;
      s2[i] = Math.round(s2[i] * (1 - fm) + clamp(tr * k) * fm);
      s2[i + 1] = Math.round(s2[i + 1] * (1 - fm) + clamp(tg * k) * fm);
      s2[i + 2] = Math.round(s2[i + 2] * (1 - fm) + clamp(tb * k) * fm);
    }

    // Ceiling
    const cm = ceilMask[i] / 255;
    if (cm > 0.01) {
      const [pr, pg, pb] = sampleBilinear(plasterSeamless, pTileW, pTileH, x * 0.8, y * 0.8, true);
      const grad = 0.87 + (y / 449) * 0.09 - Math.abs(x - 360) / 1800;
      s2[i] = Math.round(s2[i] * (1 - cm) + clamp(pr * grad) * cm);
      s2[i + 1] = Math.round(s2[i + 1] * (1 - cm) + clamp(pg * grad * 0.985) * cm);
      s2[i + 2] = Math.round(s2[i + 2] * (1 - cm) + clamp(pb * grad * 0.955) * cm);
    }
  }
}

const ceilSvgOff = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="coveInner" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#DDD4C7"/>
      <stop offset="100%" stop-color="#ECE4D8"/>
    </linearGradient>
    <linearGradient id="shadowLip" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#8C8174" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#E5DDD0" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <polygon points="78,0 682,0 560,404 240,404" fill="url(#coveInner)" opacity="0.94"/>
  <polygon points="78,0 682,0 560,404 240,404" fill="none" stroke="#ABA092" stroke-width="1.5"/>
  <polygon points="96,0 664,0 552,392 248,392" fill="url(#shadowLip)" opacity="0.58"/>
  <polygon points="78,0 96,0 248,392 240,404" fill="#BFB4A5" opacity="0.88"/>
  <polygon points="682,0 664,0 552,392 560,404" fill="#B0A495" opacity="0.88"/>
  <polygon points="240,404 560,404 552,392 248,392" fill="#C9BEB0" opacity="0.92"/>
  <line x1="200" y1="449" x2="600" y2="449" stroke="#7A7064" stroke-width="2" opacity="0.48"/>
  <line x1="0" y1="188" x2="200" y2="449" stroke="#70665B" stroke-width="1.5" opacity="0.45"/>
  <line x1="756" y1="188" x2="600" y2="449" stroke="#70665B" stroke-width="1.5" opacity="0.45"/>
  <ellipse cx="222" cy="245" rx="6.5" ry="3.8" fill="#1F2124" opacity="0.88"/>
  <ellipse cx="578" cy="245" rx="6.5" ry="3.8" fill="#1F2124" opacity="0.88"/>
  <ellipse cx="290" cy="365" rx="5.2" ry="3.0" fill="#1F2124" opacity="0.84"/>
  <ellipse cx="510" cy="365" rx="5.2" ry="3.0" fill="#1F2124" opacity="0.84"/>
  <!-- Crisp shadow-gap skirting -->
  <line x1="199" y1="831" x2="601" y2="831" stroke="#302A25" stroke-width="3" opacity="0.58"/>
  <line x1="600" y1="831" x2="756" y2="1020" stroke="#302A25" stroke-width="3.5" opacity="0.55"/>
  <line x1="600" y1="449" x2="600" y2="831" stroke="#857A6D" stroke-width="1.2" opacity="0.45"/>
</svg>`);

await sharp(s2, { raw: { width: W, height: H, channels: 4 } })
  .composite([{ input: ceilSvgOff }])
  .png()
  .toFile(`${OUT_DIR}/stage-02.png`);

console.log('stage-02 complete');

// =========================================================================
// STAGE 3: REAL Fluted Walnut Panelling + Book-Matched Marble TV Wall + Floating Console
// Strictly ends at y=0.812 (ZERO source floor strip, zero grey threshold blotches!)
// =========================================================================
const tvTop = Math.round(H * 0.22); // y=296
const tvEnd = Math.round(H * 0.808); // y=1086 (ends cleanly inside bottom marble/walnut plinth!)
const tvSliceH = tvEnd - tvTop;

const tvLit = await sharp('assets-src/cat-tv-unit.jpg')
  .extract({ left: 0, top: tvTop, width: W, height: tvSliceH })
  .resize(402, 384, { fit: 'cover', position: 'south' })
  .png()
  .toBuffer();

// For Stage 3 ("Lights OFF / Daylight joinery stage"): gently cool & soften saturation cleanly across the whole TV unit (zero blotchy thresholding!)
const tvOff = await sharp(tvLit)
  .modulate({ brightness: 0.94, saturation: 0.78 })
  .linear(0.95, 6)
  .png()
  .toBuffer();

const s3PlinthShadow = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="wallBaseAO" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1E1712" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="#1E1712" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="underGlowDim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#221912" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#221912" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <!-- Dark shadow-gap recessed skirting directly where TV wall meets travertine floor -->
  <rect x="199" y="828" width="402" height="5" fill="#221A14" opacity="0.72"/>
  <polygon points="199,832 601,832 612,868 188,868" fill="url(#wallBaseAO)"/>
  <!-- Soft recessed neutral cover across LED glow band so Stage 3 looks naturally unlit -->
  <rect x="275" y="790" width="250" height="39" fill="url(#underGlowDim)" opacity="0.35"/>
</svg>`);

await sharp(`${OUT_DIR}/stage-02.png`)
  .composite([
    { input: tvOff, left: 199, top: 447 },
    { input: s3PlinthShadow }
  ])
  .png()
  .toFile(`${OUT_DIR}/stage-03.png`);

console.log('stage-03 complete');

// =========================================================================
// STAGE 4: Sheer Ivory Linen Drapery (strictly above chairs!) + Walnut Corner Reveal + Crisp Daylight
// =========================================================================
// Extract pure linen sheer curtain from tour-03-dining (x: 0..172, y: 170..710 -> zero chair pixels!)
const drapeResized = await sharp('assets-src/tour-03-dining.jpg')
  .extract({ left: 0, top: 170, width: 170, height: 530 })
  .resize(138, 690, { fit: 'cover' })
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

// Mask the sheer drapery cleanly to the exact perspective window opening edge!
// Left: x=0, Top line: y = 186 + (x/169)*224, Bottom line: y = 998 - (x/169)*130
const dw = 138, dh = 690;
const drapeOffsetY = 260;
const drapeBuf = drapeResized.data;
for (let y = 0; y < dh; y++) {
  const absY = y + drapeOffsetY;
  for (let x = 0; x < dw; x++) {
    const i = (y * dw + x) * 4;
    const topClip = 330 + (x / 169) * 86;
    const botClip = 994 - (x / 169) * 124;

    let alpha = 0.88;
    // Perspective top curtain track clip
    if (absY < topClip) {
      alpha = 0;
    } else if (absY < topClip + 14) {
      alpha *= (absY - topClip) / 14;
    }
    // Perspective floor kerb clip
    if (absY > botClip) {
      alpha = 0;
    } else if (absY > botClip - 18) {
      alpha *= (botClip - absY) / 18;
    }
    // Graceful soft right-edge drape fade
    if (x > dw * 0.58) {
      const t = (x - dw * 0.58) / (dw * 0.42);
      alpha *= 1 - t * t;
    }
    drapeBuf[i + 3] = Math.round(clamp(alpha * 255));
  }
}
const drapeCleanPng = await sharp(drapeBuf, { raw: { width: dw, height: dh, channels: 4 } }).png().toBuffer();

// Minimalist corner fluted walnut reveal trim wrapping cleanly onto right wall (pure quiet luxury — zero fake art!)
const s4DetailsSvg = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="walnutTrim" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#4A2F20"/>
      <stop offset="45%" stop-color="#765039"/>
      <stop offset="100%" stop-color="#3E2619"/>
    </linearGradient>
    <linearGradient id="drapeShadow" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#1E1813" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#1E1813" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <!-- Subtle recessed curtain track pelmet along window header -->
  <polygon points="0,320 144,394 144,404 0,334" fill="#2A2420" opacity="0.7"/>
  <!-- Soft architectural shadow cast by sheer drapery -->
  <polygon points="90,378 135,400 135,888 90,926" fill="url(#drapeShadow)" opacity="0.35"/>
  <!-- Slim walnut fluted return wrapping corner seamlessly -->
  <polygon points="600,447 615,422 615,850 600,831" fill="url(#walnutTrim)"/>
  <line x1="605" y1="439" x2="605" y2="837" stroke="#2D1B11" stroke-width="1.2" opacity="0.8"/>
  <line x1="610" y1="431" x2="610" y2="844" stroke="#2D1B11" stroke-width="1.2" opacity="0.8"/>
  <!-- Recessed vertical champagne brass edge inlay at corner -->
  <line x1="615.5" y1="422" x2="615.5" y2="850" stroke="#C9A96E" stroke-width="1.3" opacity="0.78"/>
</svg>`);

await sharp(`${OUT_DIR}/stage-03.png`)
  .composite([
    { input: s4DetailsSvg },
    { input: drapeCleanPng, left: 0, top: drapeOffsetY }
  ])
  .png()
  .toFile(`${OUT_DIR}/stage-04.png`);

console.log('stage-04 complete');

// =========================================================================
// STAGE 5 & 6: Twilight Dusk Outside (strictly clipped to glass polygon!) + Warm 2700K Cove + Marble Glow + Floor Reflection
// =========================================================================
async function buildEveningStage(outFile, intensity = 0.58) {
  const { data } = await sharp(`${OUT_DIR}/stage-04.png`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      let r = data[i], g = data[i + 1], b = data[i + 2];

      // Interior room dusk darkening (warmer ambient shadows!)
      const amb = 1 - 0.30 * intensity;
      r = r * (amb + 0.05 * intensity);
      g = g * (amb - 0.01 * intensity);
      b = b * (amb - 0.07 * intensity);

      // Exterior sky behind glass STRICTLY clipped by exact windowMask polygon — muted smoky twilight (not royal blue!)
      const wm = windowMask[i] / 255;
      if (wm > 0.05) {
        const luma = (data[i] + data[i + 1] + data[i + 2]) / 3;
        if (luma > 135) {
          const skyT = Math.min(1, (luma - 135) / 115) * wm * intensity;
          const vertT = Math.max(0, Math.min(1, (y - 380) / 480));
          // Refined moody slate-indigo twilight horizon with soft warm dusk fade (keeps sheer ivory curtains natural!)
          const tr = 54 + vertT * 58;
          const tg = 60 + vertT * 46;
          const tb = 82 + vertT * 36;
          const k = 0.5 * skyT;
          r = r * (1 - k) + tr * k;
          g = g * (1 - k) + tg * k;
          b = b * (1 - k) + tb * k;
        }
      }

      data[i] = Math.round(clamp(r));
      data[i + 1] = Math.round(clamp(g));
      data[i + 2] = Math.round(clamp(b));
    }
  }

  // Blend in the FULL LIT cat-tv-unit with crisp warm marble LEDs!
  const tvLitGraded = await sharp(tvLit)
    .modulate({ brightness: 0.96 + 0.1 * intensity, saturation: 1.06 + 0.12 * intensity })
    .png()
    .toBuffer();

  const glowSvg = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="bLg"><feGaussianBlur stdDeviation="28"/></filter>
      <filter id="bMd"><feGaussianBlur stdDeviation="14"/></filter>
      <filter id="bSm"><feGaussianBlur stdDeviation="4"/></filter>
      <radialGradient id="coveWash" cx="50%" cy="46%" r="58%">
        <stop offset="0%" stop-color="#FFE0A6" stop-opacity="${0.68 * intensity}"/>
        <stop offset="65%" stop-color="#C9A96E" stop-opacity="${0.28 * intensity}"/>
        <stop offset="100%" stop-color="#C9A96E" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="consolePool" cx="50%" cy="0%" r="82%">
        <stop offset="0%" stop-color="#FFD48C" stop-opacity="${0.58 * intensity}"/>
        <stop offset="48%" stop-color="#C9A96E" stop-opacity="${0.24 * intensity}"/>
        <stop offset="100%" stop-color="#C9A96E" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="floorGloss" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFD592" stop-opacity="${0.34 * intensity}"/>
        <stop offset="55%" stop-color="#C9A96E" stop-opacity="${0.1 * intensity}"/>
        <stop offset="100%" stop-color="#0B0D0F" stop-opacity="0"/>
      </linearGradient>
    </defs>

    <!-- Warm cove interior illumination -->
    <polygon points="82,0 678,0 558,402 242,402" fill="url(#coveWash)"/>
    <polyline points="80,0 241,403 559,403 680,0" fill="none" stroke="#FFDA96" stroke-width="7" filter="url(#bSm)" opacity="${0.95 * intensity}"/>
    <polyline points="80,0 241,403 559,403 680,0" fill="none" stroke="#FFF4D8" stroke-width="2.2" opacity="${intensity}"/>

    <!-- Vertical marble edge LED grazing glow -->
    <line x1="274" y1="449" x2="274" y2="826" stroke="#FFCE80" stroke-width="14" filter="url(#bMd)" opacity="${0.68 * intensity}"/>
    <line x1="526" y1="449" x2="526" y2="826" stroke="#FFCE80" stroke-width="14" filter="url(#bMd)" opacity="${0.68 * intensity}"/>

    <!-- Soft ambient golden aura hugging TV feature wall -->
    <ellipse cx="400" cy="610" rx="235" ry="190" fill="#FFC97A" filter="url(#bLg)" opacity="${0.16 * intensity}"/>

    <!-- Downlights glowing warm white-gold -->
    <ellipse cx="222" cy="245" rx="6" ry="3.5" fill="#FFF3D2" opacity="${intensity}"/>
    <ellipse cx="578" cy="245" rx="6" ry="3.5" fill="#FFF3D2" opacity="${intensity}"/>
    <ellipse cx="290" cy="365" rx="5" ry="2.8" fill="#FFF3D2" opacity="${intensity}"/>
    <ellipse cx="510" cy="365" rx="5" ry="2.8" fill="#FFF3D2" opacity="${intensity}"/>
    <ellipse cx="222" cy="252" rx="34" ry="18" fill="#FFDFA8" filter="url(#bMd)" opacity="${0.22 * intensity}"/>
    <ellipse cx="578" cy="252" rx="34" ry="18" fill="#FFDFA8" filter="url(#bMd)" opacity="${0.22 * intensity}"/>

    <!-- Subtle warm grazing kiss along right wall corner brass inlay -->
    <line x1="615.5" y1="422" x2="615.5" y2="850" stroke="#FFE3A8" stroke-width="4" filter="url(#bSm)" opacity="${0.6 * intensity}"/>

    <!-- Warm golden console glow pool radiating across the honed travertine floor -->
    <ellipse cx="400" cy="842" rx="195" ry="95" fill="url(#consolePool)" filter="url(#bMd)"/>
    <polygon points="228,832 572,832 680,1240 120,1240" fill="url(#floorGloss)"/>
  </svg>`);

  await sharp(data, { raw: { width: W, height: H, channels: 4 } })
    .composite([
      { input: tvLitGraded, left: 199, top: 447, blend: 'over' },
      { input: glowSvg, blend: 'screen' }
    ])
    .png()
    .toFile(outFile);
}

await buildEveningStage(`${OUT_DIR}/stage-05.png`, 0.56);
console.log('stage-05 complete');

await buildEveningStage(`${OUT_DIR}/stage-06.png`, 1.0);
console.log('stage-06 complete');
