#!/usr/bin/env node
/**
 * 305business.llc — Hand-Drawn Blue-Marker-on-Paper Animated Ad Renderer ($0 Local Pipeline)
 * Renders 4 target-audience ads as:
 *   - 1080x1350 (4:5 portrait) 24fps H.264 MP4 animated videos (9.5s self-drawing + squigglevision motion)
 *   - 1080x1350 (4:5 portrait) high-res PNG final-frame feed posts
 *
 * Output: marketing/hand-drawn-ads/
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { pathToFileURL } from 'node:url'

const ROOT = path.resolve(import.meta.dirname, '..')
const OUT_DIR = path.join(ROOT, 'marketing', 'hand-drawn-ads')
const CHROME_PATH = fs.existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe')
  ? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
  : 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'

const ADS = [
  { idx: 0, slug: '01-turnkey-investor-105mo-en' },
  { idx: 1, slug: '02-zero-fee-seller-50k-saved-en' },
  { idx: 2, slug: '03-miami-valuation-nda-en' },
  { idx: 3, slug: '04-negocio-listo-miami-es' },
]

const RENDER_HTML = `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="margin:0;background:#000;">
<canvas id="c" width="1080" height="1350"></canvas>
<script>
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = 760, H = 950;
const SX = 1080 / W, SY = 1350 / H;
const INK = '#182F94';
const INK_DARK = '#112272';
const FONT_STACK = "'Ink Free', 'Segoe Print', 'Comic Sans MS', cursive";

const bgCanvas = document.createElement('canvas');
bgCanvas.width = 1080;
bgCanvas.height = 1350;
(function buildPaperDesk() {
  const bctx = bgCanvas.getContext('2d');
  bctx.save();
  bctx.scale(SX, SY);
  const woodGrad = bctx.createLinearGradient(0, 0, W, H);
  woodGrad.addColorStop(0, '#272523');
  woodGrad.addColorStop(0.5, '#191817');
  woodGrad.addColorStop(1, '#121110');
  bctx.fillStyle = woodGrad;
  bctx.fillRect(0, 0, W, H);

  for (let y = 0; y < H; y += 3) {
    const alpha = ((Math.sin(y * 0.37) + Math.cos(y * 1.13)) * 0.5 + 0.5) * 0.065;
    bctx.fillStyle = 'rgba(255,250,240,' + alpha.toFixed(3) + ')';
    bctx.fillRect(0, y, W, 1.5);
  }

  bctx.save();
  bctx.translate(W / 2, H / 2);
  bctx.rotate(-0.0045);
  bctx.translate(-W / 2, -H / 2);
  bctx.shadowColor = 'rgba(0,0,0,0.65)';
  bctx.shadowBlur = 20;
  bctx.shadowOffsetX = 3;
  bctx.shadowOffsetY = 5;

  const px = 34, py = 24, pw = W - 68, ph = H - 20;
  const paperGrad = bctx.createRadialGradient(W * 0.48, H * 0.34, 40, W * 0.5, H * 0.52, H * 0.75);
  paperGrad.addColorStop(0, '#ECEBE7');
  paperGrad.addColorStop(0.65, '#E2E0DC');
  paperGrad.addColorStop(1, '#CECDD0');
  bctx.fillStyle = paperGrad;
  bctx.fillRect(px, py, pw, ph);
  bctx.restore();

  for (let i = 0; i < 4800; i++) {
    const rx = 36 + ((i * 7919) % (W - 72));
    const ry = 26 + ((i * 6271) % (H - 28));
    bctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(90,88,84,0.048)';
    bctx.fillRect(rx, ry, 2, 1);
  }
  bctx.restore();
})();

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function jitter(seed, boilFrame, amp) {
  return (hash(seed + boilFrame * 17.3) - 0.5) * 2 * amp;
}

function drawSketchPath(pts, p, boil, seed, width = 4.4, close = false) {
  if (p <= 0 || pts.length < 2) return null;
  const dense = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(2, Math.round(dist / 16));
    for (let s = 0; s < steps; s++) {
      const u = s / steps;
      const bow = Math.sin(u * Math.PI) * jitter(seed + i * 11.1, 0, 3.2);
      const nx = -(y2 - y1) / (dist || 1);
      const ny = (x2 - x1) / (dist || 1);
      dense.push([
        x1 + (x2 - x1) * u + nx * bow + jitter(seed + i * 31 + s, boil, 1.35),
        y1 + (y2 - y1) * u + ny * bow + jitter(seed + i * 47 + s, boil, 1.35),
      ]);
    }
  }
  const last = pts[pts.length - 1];
  dense.push([last[0] + jitter(seed + 99, boil, 1.3), last[1] + jitter(seed + 105, boil, 1.3)]);
  if (close) dense.push(dense[0]);

  const count = Math.max(2, Math.ceil(dense.length * Math.min(1, p)));
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(dense[0][0], dense[0][1]);
  for (let i = 1; i < count; i++) ctx.lineTo(dense[i][0], dense[i][1]);
  ctx.stroke();

  ctx.fillStyle = INK_DARK;
  ctx.beginPath();
  ctx.arc(dense[0][0], dense[0][1], width * 0.44, 0, Math.PI * 2);
  ctx.fill();
  const tip = dense[count - 1];
  ctx.beginPath();
  ctx.arc(tip[0], tip[1], width * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  return p < 1 ? tip : null;
}

function drawSketchBox(x, y, w, h, p, boil, seed, width = 4.2) {
  if (p <= 0) return null;
  const p1 = Math.min(1, p * 4);
  const p2 = Math.min(1, Math.max(0, p * 4 - 1));
  const p3 = Math.min(1, Math.max(0, p * 4 - 2));
  const p4 = Math.min(1, Math.max(0, p * 4 - 3));
  let tip = null;
  tip = drawSketchPath([[x - 3, y + 2], [x + w + 4, y - 2]], p1, boil, seed + 1, width) || tip;
  tip = drawSketchPath([[x + w + 1, y - 3], [x + w - 2, y + h + 4]], p2, boil, seed + 10, width) || tip;
  tip = drawSketchPath([[x + w + 3, y + h], [x - 4, y + h + 2]], p3, boil, seed + 20, width) || tip;
  tip = drawSketchPath([[x, y + h + 4], [x - 1, y - 3]], p4, boil, seed + 30, width) || tip;
  return p < 1 ? tip : null;
}

function drawSketchCircle(cx, cy, r, p, boil, seed, width = 4.0) {
  if (p <= 0) return null;
  const segs = 28;
  const count = Math.max(2, Math.ceil((segs + 1) * Math.min(1, p)));
  const ox = jitter(seed, boil, 0.85);
  const oy = jitter(seed + 5, boil, 0.85);
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  let lastPt = [cx, cy];
  for (let i = 0; i < count; i++) {
    const a = -Math.PI * 0.55 + (i / segs) * (Math.PI * 2.07);
    const rr = r * (1 + 0.045 * Math.sin(a * 2 + seed) + 0.025 * Math.cos(a * 3 - seed));
    const px = cx + ox + Math.cos(a) * rr;
    const py = cy + oy + Math.sin(a) * rr * 1.05;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
    lastPt = [px, py];
  }
  ctx.stroke();
  ctx.restore();
  return p < 1 ? lastPt : null;
}

function drawHandText(text, x, y, size, p, boil, seed, opts = {}) {
  if (p <= 0) return null;
  const slant = opts.slant ?? -0.025;
  const weight = opts.bold ? '700' : '600';
  const chars = Math.max(1, Math.ceil(text.length * Math.min(1, p)));
  const shown = text.slice(0, chars);

  ctx.save();
  ctx.translate(x + jitter(seed, boil, 0.9), y + jitter(seed + 5, boil, 0.9));
  ctx.rotate(slant + jitter(seed + 9, 0, 0.012));
  ctx.font = weight + ' ' + size + 'px ' + FONT_STACK;
  ctx.fillStyle = opts.color || INK;
  ctx.strokeStyle = opts.color || INK;
  ctx.lineWidth = Math.max(1.2, size * 0.034);
  ctx.lineJoin = 'round';
  ctx.fillText(shown, 0, 0);
  ctx.globalAlpha = 0.58;
  ctx.strokeText(shown, 0.4, 0.2);
  const w = ctx.measureText(shown).width;
  ctx.restore();
  return p < 1 ? [x + w, y - size * 0.25] : null;
}

function drawStickPerson(cfg, p, boil, t, seed) {
  if (p <= 0) return null;
  const { x, y, scale = 1, mood = 'happy', pose = 'stand', hair = false, hat = false } = cfg;
  const s = scale;
  let tip = null;
  const sub = (a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));

  tip = drawSketchCircle(x, y - 48 * s, 16 * s, sub(0, 0.25), boil, seed + 1, 4.0) || tip;
  if (hair && sub(0.2, 0.35) > 0) {
    drawSketchPath([[x - 18 * s, y - 38 * s], [x - 15 * s, y - 62 * s], [x + 14 * s, y - 62 * s], [x + 19 * s, y - 40 * s]], sub(0.2, 0.35), boil, seed + 3, 3.6);
  }
  if (hat && sub(0.2, 0.35) > 0) {
    drawSketchPath([[x - 22 * s, y - 62 * s], [x + 22 * s, y - 62 * s]], sub(0.2, 0.3), boil, seed + 4, 3.8);
    drawSketchBox(x - 13 * s, y - 84 * s, 26 * s, 21 * s, sub(0.25, 0.38), boil, seed + 5, 3.5);
  }
  if (p > 0.28) {
    ctx.save();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(x - 5.5 * s, y - 51 * s, 2.3 * s, 0, Math.PI * 2);
    ctx.arc(x + 5.5 * s, y - 51 * s, 2.3 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (mood === 'sad') {
      drawSketchPath([[x - 7 * s, y - 40 * s], [x, y - 44 * s], [x + 7 * s, y - 39 * s]], sub(0.28, 0.4), boil, seed + 7, 3.2);
    } else {
      drawSketchPath([[x - 7 * s, y - 44 * s], [x, y - 38 * s], [x + 8 * s, y - 44 * s]], sub(0.28, 0.4), boil, seed + 7, 3.2);
    }
  }
  const lean = pose === 'run' ? 10 * s : pose === 'slump' ? -6 * s : 0;
  tip = drawSketchPath([[x, y - 32 * s], [x - lean * 0.4, y + 14 * s]], sub(0.35, 0.58), boil, seed + 11, 4.1) || tip;
  const wave = Math.sin(t * 5.2) * 5 * s;
  if (pose === 'run') {
    const stride = Math.sin(t * 7.5) * 7 * s;
    tip = drawSketchPath([[x - 2 * s, y - 20 * s], [x + 18 * s, y - 10 * s + wave * 0.4], [x + 26 * s, y - 22 * s]], sub(0.55, 0.78), boil, seed + 15, 3.9) || tip;
    drawSketchPath([[x - 2 * s, y - 20 * s], [x - 18 * s, y - 8 * s - wave * 0.4]], sub(0.58, 0.78), boil, seed + 18, 3.9);
    drawSketchPath([[x - 4 * s, y + 14 * s], [x + 18 * s + stride, y + 36 * s], [x + 25 * s + stride, y + 33 * s]], sub(0.75, 1), boil, seed + 21, 4.0);
    tip = drawSketchPath([[x - 4 * s, y + 14 * s], [x - 19 * s - stride, y + 29 * s], [x - 27 * s - stride, y + 23 * s]], sub(0.78, 1), boil, seed + 25, 4.0) || tip;
  } else if (pose === 'slump') {
    drawSketchPath([[x, y - 20 * s], [x - 18 * s, y - 2 * s]], sub(0.55, 0.78), boil, seed + 15, 3.9);
    drawSketchPath([[x, y - 20 * s], [x + 15 * s, y + 1 * s]], sub(0.58, 0.78), boil, seed + 18, 3.9);
    drawSketchPath([[x + 2 * s, y + 14 * s], [x - 12 * s, y + 40 * s]], sub(0.75, 1), boil, seed + 21, 4.0);
    tip = drawSketchPath([[x + 2 * s, y + 14 * s], [x + 13 * s, y + 40 * s]], sub(0.78, 1), boil, seed + 25, 4.0) || tip;
  } else if (pose === 'cheer') {
    tip = drawSketchPath([[x, y - 20 * s], [x - 22 * s, y - 38 * s + wave]], sub(0.55, 0.78), boil, seed + 15, 3.9) || tip;
    drawSketchPath([[x, y - 20 * s], [x + 24 * s, y - 38 * s - wave]], sub(0.58, 0.78), boil, seed + 18, 3.9);
    drawSketchPath([[x, y + 14 * s], [x - 14 * s, y + 40 * s]], sub(0.75, 1), boil, seed + 21, 4.0);
    tip = drawSketchPath([[x, y + 14 * s], [x + 15 * s, y + 40 * s]], sub(0.78, 1), boil, seed + 25, 4.0) || tip;
  } else {
    const dir = cfg.dir || 1;
    tip = drawSketchPath([[x, y - 20 * s], [x + dir * 26 * s, y - 10 * s + wave * 0.35]], sub(0.55, 0.78), boil, seed + 15, 3.9) || tip;
    drawSketchPath([[x, y - 20 * s], [x - dir * 14 * s, y - 3 * s]], sub(0.58, 0.78), boil, seed + 18, 3.9);
    drawSketchPath([[x, y + 14 * s], [x - 13 * s, y + 40 * s]], sub(0.75, 1), boil, seed + 21, 4.0);
    tip = drawSketchPath([[x, y + 14 * s], [x + 14 * s, y + 40 * s]], sub(0.78, 1), boil, seed + 25, 4.0) || tip;
  }
  return p < 1 ? tip : null;
}

function drawRainCloud(cx, cy, p, boil, t, seed) {
  if (p <= 0) return null;
  const pts = [
    [cx - 38, cy + 6], [cx - 44, cy - 6], [cx - 30, cy - 18], [cx - 12, cy - 15],
    [cx - 2, cy - 24], [cx + 18, cy - 20], [cx + 30, cy - 12], [cx + 42, cy - 4],
    [cx + 36, cy + 8], [cx - 38, cy + 6],
  ];
  const tip = drawSketchPath(pts, Math.min(1, p * 1.3), boil, seed, 3.7);
  if (p > 0.65) {
    for (let col = -28; col <= 26; col += 13) {
      for (let row = 0; row < 3; row++) {
        const fall = ((t * 58 + row * 19 + col * 3) % 52);
        const rx = cx + col + (row % 2) * 3;
        const ry = cy + 12 + fall;
        drawSketchPath([[rx, ry], [rx - 1.5, ry + 8]], 1, boil, seed + col + row * 7, 2.7);
      }
    }
  }
  return p < 1 ? tip : null;
}

function drawCornerSunAndBird(boxX, boxY, boxW, p, boil, t, seed) {
  if (p <= 0) return null;
  const sx = boxX + boxW, sy = boxY, r = 34;
  const arc = [];
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * 0.5 + (i / 8) * (Math.PI * 0.5);
    arc.push([sx + Math.cos(a) * r, sy + Math.sin(a) * r]);
  }
  const tip = drawSketchPath(arc, Math.min(1, p * 1.5), boil, seed, 3.8);
  if (p > 0.45) {
    const pulse = Math.sin(t * 4.5) * 3.5;
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * 0.56 + (i / 4) * (Math.PI * 0.38);
      const r1 = r + 5, r2 = r + 19 + (i % 2 === 0 ? pulse : -pulse);
      drawSketchPath([[sx + Math.cos(a) * r1, sy + Math.sin(a) * r1], [sx + Math.cos(a) * r2, sy + Math.sin(a) * r2]], Math.min(1, (p - 0.45) * 2), boil, seed + 20 + i, 3.3);
    }
    const bx = boxX + boxW * 0.68 + Math.sin(t * 2.4) * 5;
    const by = boxY + 24 + Math.cos(t * 4.8) * 2.5;
    drawSketchPath([[bx - 12, by + 2], [bx - 5, by - 5], [bx, by + 1], [bx + 6, by - 6], [bx + 13, by]], 1, boil, seed + 55, 3.0);
  }
  return p < 1 ? tip : null;
}

function drawPenTip(pt) {
  if (!pt) return;
  const [x, y] = pt;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.58);
  ctx.fillStyle = INK_DARK;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(7, -16); ctx.lineTo(-7, -16); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2643B8';
  ctx.fillRect(-9, -62, 18, 46);
  ctx.strokeStyle = '#0d1849';
  ctx.lineWidth = 2;
  ctx.strokeRect(-9, -62, 18, 46);
  ctx.restore();
}

const SCENES = [
  {
    hook1: "I'm Sick of all the",
    hook2: '"guru" A.I ads!',
    subHook: "Here's mine:",
    role: ['We build', 'Ready-to-Own', 'Businesses'],
    beforeLabel: 'Before',
    afterLabel: 'After',
    footer: '305business.llc/ventures  •  26 Ready Apps ($105/mo)',
    drawLeft(p, boil, t) {
      const s = (a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
      let tip = null;
      tip = drawStickPerson({ x: 112, y: 768, scale: 0.94, dir: 1 }, s(0, 0.35), boil, t, 101) || tip;
      const bob = Math.sin(t * 4) * 2.5;
      tip = drawSketchBox(148, 726 + bob, 88, 56, s(0.3, 0.6), boil, 120, 3.8) || tip;
      drawHandText('READY', 158, 750 + bob, 20, s(0.5, 0.68), boil, 131, { bold: true });
      drawHandText('APP!', 167, 772 + bob, 20, s(0.62, 0.75), boil, 135, { bold: true });
      tip = drawStickPerson({ x: 276, y: 768, scale: 0.94, dir: -1 }, s(0.65, 0.92), boil, t, 145) || tip;
      tip = drawHandText('Zero coding • $105/mo', 74, 848, 24, s(0.88, 1), boil, 160) || tip;
      return tip;
    },
    drawBefore(bx, by, bw, bh, p, boil, t) {
      const s = (a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
      let tip = null;
      tip = drawStickPerson({ x: bx + 118, y: by + 98, scale: 0.78, mood: 'sad', pose: 'slump', hair: true }, s(0, 0.45), boil, t, 201) || tip;
      tip = drawSketchCircle(bx + 54, by + 110, 18, s(0.4, 0.6), boil, 220, 3.5) || tip;
      drawHandText('$$$', bx + 40, by + 116, 17, s(0.55, 0.7), boil, 225, { bold: true });
      drawHandText('???', bx + 140, by + 50 + Math.sin(t * 4) * 2, 23, s(0.6, 0.75), boil, 230, { bold: true });
      tip = drawRainCloud(bx + 242, by + 50, s(0.65, 0.9), boil, t, 240) || tip;
      drawHandText('12 mos + $50k burn', bx + 18, by + bh - 13, 20, s(0.85, 1), boil, 255);
      return tip;
    },
    drawAfter(bx, by, bw, bh, p, boil, t) {
      const s = (a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
      let tip = null;
      tip = drawStickPerson({ x: bx + 168, y: by + 104, scale: 0.82, mood: 'happy', pose: 'run', hair: true }, s(0, 0.45), boil, t, 301) || tip;
      for (let i = 0; i < 4; i++) {
        const shift = ((t * 40 + i * 9) % 14);
        drawSketchPath([[bx + 76 - shift, by + 76 + i * 14], [bx + 116 - shift, by + 76 + i * 14]], s(0.4, 0.6), boil, 320 + i, 3.0);
      }
      tip = drawCornerSunAndBird(bx, by, bw, s(0.55, 0.82), boil, t, 340) || tip;
      tip = drawHandText('OWNER DAY 1!', bx + 18, by + 46, 23, s(0.78, 0.95), boil, 360, { bold: true }) || tip;
      drawSketchPath([[bx + 18, by + 53], [bx + 178, by + 51]], s(0.92, 1), boil, 370, 3.2);
      return tip;
    },
  },
  {
    hook1: 'Sick of brokers taking',
    hook2: "10% of your life's work!",
    subHook: "Here's the math:",
    role: ['Direct Miami', 'Marketplace', '($0 Fee!)'],
    beforeLabel: '10% Broker',
    afterLabel: '305business',
    footer: '305business.llc  •  $0 Commission • Free Valuation',
    drawLeft(p, boil, t) {
      const s = (a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
      let tip = null;
      tip = drawStickPerson({ x: 118, y: 768, scale: 0.92, dir: 1 }, s(0, 0.35), boil, t, 401) || tip;
      tip = drawStickPerson({ x: 254, y: 768, scale: 0.92, dir: -1 }, s(0.3, 0.65), boil, t, 415) || tip;
      tip = drawSketchBox(122, 640, 130, 44, s(0.6, 0.82), boil, 430, 3.5) || tip;
      drawHandText('NDA + $0 FEE', 132, 668, 18, s(0.76, 0.9), boil, 436, { bold: true });
      tip = drawHandText('Buyer ↔ Seller Direct', 74, 848, 24, s(0.88, 1), boil, 445) || tip;
      return tip;
    },
    drawBefore(bx, by, bw, bh, p, boil, t) {
      const s = (a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
      let tip = null;
      tip = drawStickPerson({ x: bx + 58, y: by + 100, scale: 0.78, mood: 'sad', pose: 'slump' }, s(0, 0.38), boil, t, 501) || tip;
      tip = drawStickPerson({ x: bx + 158, y: by + 104, scale: 0.76, mood: 'happy', pose: 'run', hat: true }, s(0.35, 0.68), boil, t, 515) || tip;
      drawHandText('-$50,000!', bx + 26, by + 40, 22, s(0.65, 0.85), boil, 530, { bold: true });
      tip = drawRainCloud(bx + 256, by + 50, s(0.75, 1), boil, t, 540) || tip;
      drawHandText('Broker takes 10% slice', bx + 18, by + bh - 13, 19, s(0.85, 1), boil, 548);
      return tip;
    },
    drawAfter(bx, by, bw, bh, p, boil, t) {
      const s = (a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
      let tip = null;
      tip = drawStickPerson({ x: bx + 74, y: by + 104, scale: 0.82, mood: 'happy', pose: 'cheer' }, s(0, 0.42), boil, t, 601) || tip;
      tip = drawSketchBox(bx + 124, by + 64, 166, 66, s(0.4, 0.7), boil, 620, 3.6) || tip;
      drawHandText('$500,000', bx + 142, by + 93, 24, s(0.65, 0.82), boil, 630, { bold: true });
      drawHandText('KEEP 100%!', bx + 140, by + 119, 20, s(0.78, 0.92), boil, 635, { bold: true });
      tip = drawCornerSunAndBird(bx, by, bw, s(0.75, 1), boil, t, 650) || tip;
      return tip;
    },
  },
  {
    hook1: 'Stop guessing what a',
    hook2: 'Miami business is worth!',
    subHook: 'Drawn in 30 sec:',
    role: ['Valuation,', 'Mutual NDA', '& Forecasts'],
    beforeLabel: 'Before',
    afterLabel: 'After',
    footer: '305business.llc/valuation.html  •  48-Hr Miami Comps',
    drawLeft(p, boil, t) {
      const s = (a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
      let tip = null;
      tip = drawSketchBox(78, 672, 134, 96, s(0, 0.35), boil, 701, 3.8) || tip;
      tip = drawSketchPath([[94, 748], [124, 726], [154, 732], [194, 692]], s(0.32, 0.6), boil, 715, 4.2) || tip;
      drawSketchPath([[182, 692], [195, 691], [194, 705]], s(0.55, 0.65), boil, 720, 3.8);
      tip = drawStickPerson({ x: 254, y: 768, scale: 0.92, dir: -1 }, s(0.6, 0.9), boil, t, 730) || tip;
      tip = drawHandText('Free Estimate + NDA', 76, 848, 24, s(0.86, 1), boil, 745) || tip;
      return tip;
    },
    drawBefore(bx, by, bw, bh, p, boil, t) {
      const s = (a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
      let tip = null;
      tip = drawStickPerson({ x: bx + 108, y: by + 100, scale: 0.78, mood: 'sad', pose: 'slump' }, s(0, 0.42), boil, t, 755) || tip;
      drawHandText('Napkin math??', bx + 18, by + 42, 22, s(0.4, 0.7), boil, 765, { bold: true });
      tip = drawRainCloud(bx + 244, by + 50, s(0.65, 0.92), boil, t, 775) || tip;
      drawHandText('Overpay / Stale listing', bx + 18, by + bh - 13, 19, s(0.85, 1), boil, 785);
      return tip;
    },
    drawAfter(bx, by, bw, bh, p, boil, t) {
      const s = (a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
      let tip = null;
      tip = drawStickPerson({ x: bx + 98, y: by + 104, scale: 0.8, mood: 'happy', dir: 1 }, s(0, 0.38), boil, t, 801) || tip;
      tip = drawStickPerson({ x: bx + 198, y: by + 104, scale: 0.8, mood: 'happy', dir: -1 }, s(0.35, 0.68), boil, t, 815) || tip;
      drawHandText('SBA + Comps Ready!', bx + 18, by + 44, 21, s(0.65, 0.88), boil, 830, { bold: true });
      tip = drawCornerSunAndBird(bx, by, bw, s(0.75, 1), boil, t, 845) || tip;
      return tip;
    },
  },
  {
    hook1: '¡Cansado de tantos',
    hook2: 'anuncios hechos con IA!',
    subHook: 'Aquí va el mío:',
    role: ['Somos', '305business', 'en Miami'],
    beforeLabel: 'Antes',
    afterLabel: 'Después',
    footer: '305business.llc/es.html  •  Desde $105/mes • 0% Comisión',
    drawLeft(p, boil, t) {
      const s = (a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
      let tip = null;
      tip = drawStickPerson({ x: 112, y: 768, scale: 0.94, dir: 1 }, s(0, 0.35), boil, t, 901) || tip;
      const bob = Math.sin(t * 4) * 2.5;
      tip = drawSketchBox(146, 726 + bob, 94, 56, s(0.3, 0.6), boil, 915, 3.8) || tip;
      drawHandText('NEGOCIO', 152, 750 + bob, 18, s(0.5, 0.68), boil, 922, { bold: true });
      drawHandText('LISTO!', 162, 772 + bob, 19, s(0.62, 0.75), boil, 926, { bold: true });
      tip = drawStickPerson({ x: 278, y: 768, scale: 0.94, dir: -1 }, s(0.65, 0.92), boil, t, 935) || tip;
      tip = drawHandText('26 Apps • Sin programar', 70, 848, 23, s(0.88, 1), boil, 948) || tip;
      return tip;
    },
    drawBefore(bx, by, bw, bh, p, boil, t) {
      const s = (a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
      let tip = null;
      tip = drawStickPerson({ x: bx + 118, y: by + 98, scale: 0.78, mood: 'sad', pose: 'slump', hair: true }, s(0, 0.45), boil, t, 955) || tip;
      drawSketchCircle(bx + 54, by + 110, 18, s(0.4, 0.6), boil, 965, 3.5);
      drawHandText('$$$', bx + 40, by + 116, 17, s(0.55, 0.7), boil, 968, { bold: true });
      drawHandText('¿¿??', bx + 138, by + 50 + Math.sin(t * 4) * 2, 22, s(0.6, 0.75), boil, 972, { bold: true });
      tip = drawRainCloud(bx + 242, by + 50, s(0.65, 0.9), boil, t, 978) || tip;
      drawHandText('Empezar de cero = 1 año', bx + 18, by + bh - 13, 19, s(0.85, 1), boil, 985);
      return tip;
    },
    drawAfter(bx, by, bw, bh, p, boil, t) {
      const s = (a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
      let tip = null;
      tip = drawStickPerson({ x: bx + 168, y: by + 104, scale: 0.82, mood: 'happy', pose: 'run', hair: true }, s(0, 0.45), boil, t, 991) || tip;
      for (let i = 0; i < 4; i++) {
        const shift = ((t * 40 + i * 9) % 14);
        drawSketchPath([[bx + 76 - shift, by + 76 + i * 14], [bx + 116 - shift, by + 76 + i * 14]], s(0.4, 0.6), boil, 995 + i, 3.0);
      }
      tip = drawCornerSunAndBird(bx, by, bw, s(0.55, 0.82), boil, t, 1005) || tip;
      tip = drawHandText('¡DUEÑO DÍA 1!', bx + 18, by + 46, 23, s(0.78, 0.95), boil, 1015, { bold: true }) || tip;
      drawSketchPath([[bx + 18, by + 53], [bx + 180, by + 51]], s(0.92, 1), boil, 1020, 3.2);
      return tip;
    },
  },
];

function seg(elapsed, t0, t1) {
  return Math.max(0, Math.min(1, (elapsed - t0) / (t1 - t0)));
}

window.renderAt = function(idx, elapsed) {
  const boil = Math.floor(elapsed * 7.5);
  const scene = SCENES[idx];
  ctx.clearRect(0, 0, 1080, 1350);
  ctx.drawImage(bgCanvas, 0, 0);

  ctx.save();
  ctx.scale(SX, SY);
  let penTip = null;
  penTip = drawHandText(scene.hook1, 76, 112, 55, seg(elapsed, 0.05, 0.75), boil, 11, { bold: true }) || penTip;
  penTip = drawHandText(scene.hook2, 82, 188, 55, seg(elapsed, 0.75, 1.48), boil, 21, { bold: true }) || penTip;
  penTip = drawHandText(scene.subHook, 94, 274, 45, seg(elapsed, 1.50, 2.05), boil, 31) || penTip;

  penTip = drawHandText(scene.role[0], 72, 370, 42, seg(elapsed, 2.08, 2.35), boil, 41) || penTip;
  penTip = drawHandText(scene.role[1], 76, 428, 42, seg(elapsed, 2.35, 2.68), boil, 51) || penTip;
  penTip = drawHandText(scene.role[2], 78, 486, 42, seg(elapsed, 2.68, 2.98), boil, 61) || penTip;
  penTip = scene.drawLeft(seg(elapsed, 2.98, 3.85), boil, elapsed) || penTip;

  const bx = 374, bw = 316, bh = 178;
  const by1 = 426;
  penTip = drawHandText(scene.beforeLabel, bx + 6, by1 - 16, 40, seg(elapsed, 3.85, 4.15), boil, 71) || penTip;
  penTip = drawSketchBox(bx, by1, bw, bh, seg(elapsed, 4.15, 4.55), boil, 81, 4.1) || penTip;
  drawSketchPath([[bx + 3, by1 + 132], [bx + 150, by1 + 128], [bx + bw - 3, by1 + 134]], seg(elapsed, 4.50, 4.68), boil, 88, 3.3);
  penTip = scene.drawBefore(bx, by1, bw, bh, seg(elapsed, 4.65, 5.35), boil, elapsed) || penTip;

  const by2 = 668;
  penTip = drawHandText(scene.afterLabel, bx + 8, by2 - 16, 40, seg(elapsed, 5.35, 5.62), boil, 91) || penTip;
  penTip = drawSketchBox(bx, by2, bw, bh, seg(elapsed, 5.62, 5.98), boil, 95, 4.1) || penTip;
  drawSketchPath([[bx + 3, by2 + 132], [bx + 155, by2 + 127], [bx + bw - 3, by2 + 133]], seg(elapsed, 5.95, 6.10), boil, 98, 3.3);
  penTip = scene.drawAfter(bx, by2, bw, bh, seg(elapsed, 6.08, 6.62), boil, elapsed) || penTip;

  penTip = drawHandText(scene.footer, 76, 905, 22, seg(elapsed, 6.58, 6.95), boil, 105, { bold: true }) || penTip;

  if (elapsed < 7.05) drawPenTip(penTip);
  ctx.restore();
};

window.batchJpegs = function(idx, startFrame, count, fps) {
  const arr = [];
  for (let i = 0; i < count; i++) {
    window.renderAt(idx, (startFrame + i) / fps);
    arr.push(canvas.toDataURL('image/jpeg', 0.92).slice(23));
  }
  return arr;
};

window.finalPng = function(idx, t) {
  window.renderAt(idx, t);
  return canvas.toDataURL('image/png').slice(22);
};
</script>
</body>
</html>`

async function launchChromeCdp(htmlPath) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), '305sketch-'))
  const proc = spawn(
    CHROME_PATH,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      `--user-data-dir=${userDataDir}`,
      '--remote-debugging-port=0',
      pathToFileURL(htmlPath).href,
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] }
  )

  const wsUrl = await new Promise((resolve, reject) => {
    let buf = ''
    const timer = setTimeout(() => reject(new Error('Chrome CDP timeout')), 12000)
    proc.stderr.on('data', (chunk) => {
      buf += chunk.toString()
      const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/)
      if (m) {
        clearTimeout(timer)
        resolve(m[1])
      }
    })
    proc.on('exit', (code) => reject(new Error(`Chrome exited (${code})`)))
  })

  const browserWs = new WebSocket(wsUrl)
  await new Promise((res, rej) => {
    browserWs.onopen = res
    browserWs.onerror = rej
  })

  let msgId = 1
  const pending = new Map()
  browserWs.onmessage = (ev) => {
    const msg = JSON.parse(ev.data)
    if (msg.id && pending.has(msg.id)) {
      const { res, rej } = pending.get(msg.id)
      pending.delete(msg.id)
      if (msg.error) rej(new Error(msg.error.message))
      else res(msg.result)
    }
  }
  const send = (method, params = {}, sessionId) =>
    new Promise((res, rej) => {
      const id = msgId++
      pending.set(id, { res, rej })
      browserWs.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }))
    })

  let pageTarget = null
  for (let attempt = 0; attempt < 25; attempt++) {
    const { targetInfos } = await send('Target.getTargets')
    pageTarget = targetInfos.find((t) => t.type === 'page')
    if (pageTarget) break
    await new Promise((r) => setTimeout(r, 150))
  }
  const { sessionId } = await send('Target.attachToTarget', {
    targetId: pageTarget.targetId,
    flatten: true,
  })
  await send('Page.enable', {}, sessionId)
  await send('Runtime.enable', {}, sessionId)

  // Wait until window.batchJpegs is defined
  for (let i = 0; i < 30; i++) {
    const r = await send(
      'Runtime.evaluate',
      { expression: 'typeof window.batchJpegs === "function"', returnByValue: true },
      sessionId
    )
    if (r.result?.value === true) break
    await new Promise((r) => setTimeout(r, 120))
  }

  return {
    evalJs: async (expression) => {
      const r = await send('Runtime.evaluate', { expression, returnByValue: true }, sessionId)
      return r.result?.value
    },
    close: () => {
      try {
        browserWs.close()
      } catch {}
      try {
        proc.kill()
      } catch {}
      try {
        fs.rmSync(userDataDir, { recursive: true, force: true })
      } catch {}
    },
  }
}

async function encodeMp4FromFrames(evalJs, idx, outMp4, fps = 24, durationSec = 9.5) {
  const totalFrames = Math.round(fps * durationSec)
  const ff = spawn(
    'ffmpeg',
    [
      '-y',
      '-f', 'image2pipe',
      '-framerate', String(fps),
      '-vcodec', 'mjpeg',
      '-i', '-',
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-crf', '18',
      '-preset', 'fast',
      '-movflags', '+faststart',
      outMp4,
    ],
    { stdio: ['pipe', 'ignore', 'pipe'] }
  )

  let ffErr = ''
  ff.stderr.on('data', (d) => (ffErr += d.toString()))

  const chunkSize = 24
  for (let f = 0; f < totalFrames; f += chunkSize) {
    const count = Math.min(chunkSize, totalFrames - f)
    const b64List = await evalJs(`window.batchJpegs(${idx}, ${f}, ${count}, ${fps})`)
    for (const b64 of b64List) {
      const buf = Buffer.from(b64, 'base64')
      if (!ff.stdin.write(buf)) {
        await new Promise((r) => ff.stdin.once('drain', r))
      }
    }
  }
  ff.stdin.end()
  await new Promise((res, rej) => {
    ff.on('close', (code) => (code === 0 ? res() : rej(new Error(`ffmpeg exited ${code}: ${ffErr}`))))
  })
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true })
  const tmpHtml = path.join(os.tmpdir(), `305business-sketch-renderer-${Date.now()}.html`)
  fs.writeFileSync(tmpHtml, RENDER_HTML, 'utf8')

  const cdp = await launchChromeCdp(tmpHtml)
  const outputs = []
  try {
    for (const ad of ADS) {
      const pngPath = path.join(OUT_DIR, `${ad.slug}.png`)
      const mp4Path = path.join(OUT_DIR, `${ad.slug}.mp4`)

      const pngB64 = await cdp.evalJs(`window.finalPng(${ad.idx}, 8.2)`)
      fs.writeFileSync(pngPath, Buffer.from(pngB64, 'base64'))

      await encodeMp4FromFrames(cdp.evalJs, ad.idx, mp4Path, 24, 9.5)
      outputs.push({
        slug: ad.slug,
        png: pngPath,
        pngBytes: fs.statSync(pngPath).size,
        mp4: mp4Path,
        mp4Bytes: fs.statSync(mp4Path).size,
      })
    }
  } finally {
    cdp.close()
    try {
      fs.unlinkSync(tmpHtml)
    } catch {}
  }

  console.log(JSON.stringify({ rendered: outputs.length, outputs }, null, 2))
}

main()
