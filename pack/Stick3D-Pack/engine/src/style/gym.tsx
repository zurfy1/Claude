// Gym props (gym-economics video). Logged in rules/ACTION-LIBRARY.md.
import React from "react";
import * as THREE from "three";
import { Box, Cyl, Ball, CanvasPlane, Surface, INK } from "./toon";
import { V3, clamp, lerp } from "./kit";
import { Glow, Shaft } from "./props";
import { HangLamp } from "./extra";
import { drawPuppet, Look, Pose } from "./puppet";

const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const font = (px: number, w = 900) => `${w} ${Math.round(px)}px Inter, Arial`;
const txt = (c: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, fill: string, stroke?: string, lw = 0) => {
  c.font = font(px); c.textAlign = "center"; c.textBaseline = "middle";
  if (stroke) { c.lineJoin = "round"; c.strokeStyle = stroke; c.lineWidth = lw || px * 0.16; c.strokeText(s, x, y); }
  c.fillStyle = fill; c.fillText(s, x, y);
};

/* ---------- small gym kit ---------- */
export const Dumbbell: React.FC<{ p: V3; rot?: V3; s?: number; color?: string }> = ({ p, rot, s = 1, color = "#2b2f3a" }) => (
  <group position={p} rotation={rot} scale={s}>
    <Cyl p={[0, 0, 0]} rt={0.05} h={0.62} color="#b9c0cc" line={2} rot={[0, 0, Math.PI / 2]} />
    {[-0.3, 0.3].map((x) => <Cyl key={x} p={[x, 0, 0]} rt={0.16} h={0.16} color={color} line={2} rot={[0, 0, Math.PI / 2]} />)}
  </group>
);
export const Barbell: React.FC<{ p: V3; rot?: V3; w?: number; plates?: string }> = ({ p, rot, w = 3.4, plates = "#e5233a" }) => (
  <group position={p} rotation={rot}>
    <Cyl p={[0, 0, 0]} rt={0.045} h={w} color="#c9d0dc" line={2} rot={[0, 0, Math.PI / 2]} />
    {[-1, 1].map((s) => <React.Fragment key={s}>
      <Cyl p={[s * (w / 2 - 0.45), 0, 0]} rt={0.48} h={0.12} color={plates} line={3} rot={[0, 0, Math.PI / 2]} />
      <Cyl p={[s * (w / 2 - 0.3), 0, 0]} rt={0.36} h={0.1} color="#2b2f3a" line={2} rot={[0, 0, Math.PI / 2]} />
      <Cyl p={[s * (w / 2 - 0.58), 0, 0]} rt={0.08} h={0.08} color="#9aa2b0" line={1} rot={[0, 0, Math.PI / 2]} />
    </React.Fragment>)}
  </group>
);
export const Treadmill: React.FC<{ p: V3; t: number; rotY?: number; run?: number; screen?: string }> = ({ p, t, rotY = 0, run = 1, screen = "#2fd46a" }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.18, 0]} s={[1.3, 0.3, 2.8]} color="#3a3f4c" />
    <CanvasPlane p={[0, 0.34, 0.1]} rot={[-Math.PI / 2, 0, 0]} s={[1.0, 2.4]} px={[64, 160]} draw={(c, W, H) => { c.fillStyle = "#1e2128"; c.fillRect(0, 0, W, H); c.strokeStyle = "#3b404c"; c.lineWidth = 6; const o = (t * 40 * run) % 24; for (let y = -24 + o; y < H; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } }} />
    {[-0.6, 0.6].map((x) => <Box key={x} p={[x, 0.7, -1.1]} s={[0.1, 1.0, 0.1]} color="#c9d0dc" line={2} rot={[0.18, 0, 0]} />)}
    <Box p={[0, 1.18, -1.2]} s={[1.4, 0.1, 0.26]} color="#c9d0dc" line={2} />
    <Box p={[0, 1.3, -1.3]} s={[0.8, 0.34, 0.12]} color="#2b2f3a" rot={[-0.6, 0, 0]} />
    <Box p={[0, 1.31, -1.23]} s={[0.62, 0.22, 0.02]} color={screen} line={1} rot={[-0.6, 0, 0]} />
  </group>
);
export const SquatRack: React.FC<{ p: V3; bar?: boolean; rotY?: number }> = ({ p, bar = true, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.06, 0]} s={[3.4, 0.12, 2.2]} color="#6b4a2e" line={2} />
    {[-1.35, 1.35].map((x) => [-0.8, 0.8].map((z) => <Box key={x + "," + z} p={[x, 2.0, z]} s={[0.18, 4.0, 0.18]} color="#d23a3a" line={3} />))}
    {[-1.35, 1.35].map((x) => <Box key={"t" + x} p={[x, 3.95, 0]} s={[0.2, 0.18, 1.8]} color="#d23a3a" line={3} />)}
    <Box p={[0, 3.95, -0.8]} s={[2.9, 0.18, 0.2]} color="#d23a3a" line={3} /><Box p={[0, 3.95, 0.8]} s={[2.9, 0.18, 0.2]} color="#d23a3a" line={3} />
    {[-1.35, 1.35].map((x) => <Box key={"j" + x} p={[x, 2.45, 0.92]} s={[0.24, 0.12, 0.28]} color="#2b2f3a" line={2} />)}
    {bar ? <Barbell p={[0, 2.58, 0.95]} w={3.8} /> : null}
    {[-1.9, 1.9].map((x) => <Cyl key={"pl" + x} p={[x, 0.55, -0.6]} rt={0.5} h={0.14} color="#2b2f3a" line={2} rot={[0, 0, Math.PI / 2 + 0.25 * Math.sign(x)]} />)}
  </group>
);
export const DumbbellRack: React.FC<{ p: V3; rotY?: number; w?: number }> = ({ p, rotY = 0, w = 3.6 }) => {
  const cols = ["#e5233a", "#2f8cff", "#ffc928", "#2fd46a", "#7a54d6", "#ff8a1c"];
  return (<group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.5, 0]} s={[w, 0.1, 0.9]} color="#2b2f3a" line={2} /><Box p={[0, 1.05, -0.15]} s={[w, 0.1, 0.8]} color="#2b2f3a" line={2} />
    {[-w / 2 + 0.1, w / 2 - 0.1].map((x) => <Box key={x} p={[x, 0.6, 0]} s={[0.12, 1.2, 0.9]} color="#3a3f4c" line={2} />)}
    {Array.from({ length: 5 }, (_, i) => <Dumbbell key={i} p={[-w / 2 + 0.45 + i * (w - 0.9) / 4, 0.7, 0.1]} rot={[0, Math.PI / 2, 0]} s={0.8 + i * 0.08} color={cols[i % 6]} />)}
    {Array.from({ length: 5 }, (_, i) => <Dumbbell key={"b" + i} p={[-w / 2 + 0.45 + i * (w - 0.9) / 4, 1.25, -0.15]} rot={[0, Math.PI / 2, 0]} s={0.7 + i * 0.06} color={cols[(i + 3) % 6]} />)}
  </group>);
};
export const WBench: React.FC<{ p: V3; rotY?: number; color?: string }> = ({ p, rotY = 0, color = "#2b2f3a" }) => (
  <group position={p} rotation={[0, rotY, 0]}><Box p={[0, 0.62, 0]} s={[0.7, 0.16, 2.2]} color={color} /><Box p={[0, 0.3, -0.8]} s={[0.12, 0.6, 0.12]} color="#c9d0dc" line={2} /><Box p={[0, 0.3, 0.8]} s={[0.12, 0.6, 0.12]} color="#c9d0dc" line={2} /><Box p={[0, 0.04, -0.8]} s={[0.7, 0.08, 0.2]} color="#c9d0dc" line={2} /><Box p={[0, 0.04, 0.8]} s={[0.7, 0.08, 0.2]} color="#c9d0dc" line={2} /></group>
);
export const Kettlebell: React.FC<{ p: V3; color?: string; s?: number }> = ({ p, color = "#2b2f3a", s = 1 }) => (
  <group position={p} scale={s}><Ball p={[0, 0.3, 0]} r={0.3} color={color} ink={0.04} /><mesh position={[0, 0.62, 0]}><torusGeometry args={[0.16, 0.05, 8, 20, Math.PI]} /><meshBasicMaterial color={INK} /></mesh></group>
);
export const Mat: React.FC<{ p: V3; color?: string; rotY?: number }> = ({ p, color = "#7a54d6", rotY = 0 }) => <Box p={[p[0], 0.03, p[2]]} s={[1.1, 0.05, 2.4]} rot={[0, rotY, 0]} color={color} line={2} />;
export const WaterJug: React.FC<{ p: V3; s?: number; rot?: V3 }> = ({ p, s = 1, rot }) => (
  <group position={p} scale={s} rotation={rot}><Cyl p={[0, 0, 0]} rt={0.24} rb={0.26} h={0.7} color="#5ab8ff" line={2} /><Cyl p={[0, 0.4, 0]} rt={0.1} h={0.12} color="#2f8cff" line={2} /><Box p={[0.28, 0.1, 0]} s={[0.06, 0.36, 0.06]} color="#2f8cff" line={1} /><Box p={[0, -0.1, 0.25]} s={[0.3, 0.2, 0.01]} color="#ffffff" line={1} /></group>
);
export const Clipboard: React.FC<{ p: V3; rot?: V3; s?: number }> = ({ p, rot, s = 1 }) => (
  <group position={p} rotation={rot} scale={s}><Box p={[0, 0, 0]} s={[0.55, 0.72, 0.04]} color="#b07a44" line={2} /><Box p={[0, -0.03, 0.03]} s={[0.46, 0.58, 0.01]} color="#ffffff" line={1} /><Box p={[0, 0.33, 0.04]} s={[0.22, 0.08, 0.04]} color="#c9d0dc" line={1} />{[0.12, 0.02, -0.08, -0.18].map((y) => <Box key={y} p={[0, y, 0.04]} s={[0.34, 0.02, 0.005]} color="#9aa2b0" line={0.5} />)}</group>
);

/* ---------- signage ---------- */
export const Poster: React.FC<{ p: V3; s?: [number, number]; text: string; bg: string; fg?: string; rot?: V3 }> = ({ p, s = [1.6, 2.2], text, bg, fg = "#fff", rot }) => (
  <CanvasPlane p={p} rot={rot} s={s} px={[Math.round(s[0] * 120), Math.round(s[1] * 120)]} frame={INK} draw={(c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = "rgba(255,255,255,.18)"; c.beginPath(); c.arc(W * 0.5, H * 0.32, W * 0.3, 0, 7); c.fill(); const ls = text.split("\n"); ls.forEach((l, i) => txt(c, l, W / 2, H * 0.62 + (i - (ls.length - 1) / 2) * W * 0.24, W * 0.21, fg, INK, W * 0.03)); c.fillStyle = INK; c.beginPath(); c.arc(W * 0.5, H * 0.32, W * 0.12, 0, 7); c.fill(); c.fillRect(W * 0.2, H * 0.3, W * 0.6, H * 0.04); }} />
);
export const Label: React.FC<{ p: V3; s: [number, number]; text: string; color: string; k?: number; face?: boolean; rot?: V3; bg?: string }> = ({ p, s, text, color, k = 1, face = true, rot, bg = "#fffdf3" }) => k <= 0.001 ? null : (
  <group position={p} rotation={rot} scale={[k, k, k]}>
    <CanvasPlane p={[0, 0, 0]} s={s} face={face} px={[Math.round(s[0] * 110), Math.round(s[1] * 110)]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = bg; c.strokeStyle = INK; c.lineWidth = Math.max(6, H * 0.06); c.beginPath(); c.roundRect(5, 5, W - 10, H - 10, H * 0.22); c.fill(); c.stroke(); txt(c, text, W / 2, H * 0.53, Math.min(H * 0.6, W * 1.5 / Math.max(3, text.length)), color, INK, H * 0.07); }} />
  </group>
);
// price tag: red tag with a hole, pops in with k
export const PriceTag: React.FC<{ p: V3; text: string; k: number; s?: number; color?: string; rot?: number }> = ({ p, text, k, s = 1, color = "#e5233a", rot = -0.12 }) => k <= 0.001 ? null : (
  <group position={p} scale={[k * s, k * s, k * s]}>
    <CanvasPlane p={[0, 0, 0]} s={[2.4, 1.3]} face px={[360, 195]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.rotate(rot); c.translate(-W / 2, -H / 2); c.fillStyle = color; c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(18, H / 2); c.lineTo(78, 20); c.lineTo(W - 16, 20); c.lineTo(W - 16, H - 20); c.lineTo(78, H - 20); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#fff"; c.beginPath(); c.arc(70, H / 2, 13, 0, 7); c.fill(); c.stroke(); txt(c, text, W / 2 + 34, H / 2 + 4, H * 0.5, "#fff", INK, 12); c.restore(); }} />
  </group>
);

/* ---------- confetti / coins ---------- */
const CONF = ["#e5233a", "#ffc928", "#2f8cff", "#2fd46a", "#ff5fa8", "#ff8a1c", "#7a54d6"];
// burst at time t0 from origin o: ballistic pieces with spin. Spread r, n pieces.
export const Confetti: React.FC<{ t: number; t0: number; o: V3; n?: number; r?: number; up?: number; life?: number }> = ({ t, t0, o, n = 40, r = 3, up = 5, life = 2.4 }) => {
  const u = t - t0; if (u < 0 || u > life) return null;
  return <>{Array.from({ length: n }, (_, i) => { const a = rnd(i) * Math.PI * 2, sp = 0.4 + rnd(i + 9) * 0.8, vy = up * (0.5 + rnd(i + 3) * 0.7); const drag = 1 - Math.exp(-u * 2.2);
    const x = o[0] + Math.cos(a) * r * sp * drag, z = o[2] + Math.sin(a) * r * sp * drag * 0.6, y = o[1] + vy * drag / 1.6 - 1.6 * u * u * 0.6 - u * 0.8;
    return <Box key={i} p={[x, y, z]} s={[0.16, 0.1, 0.02]} rot={[u * 9 + i, u * 7 + i * 2, u * 5]} color={CONF[i % CONF.length]} line={0.5} />; })}</>;
};
export const Coin: React.FC<{ p: V3; rot?: V3; s?: number }> = ({ p, rot, s = 1 }) => (
  <group position={p} rotation={rot} scale={s}><Cyl p={[0, 0, 0]} rt={0.3} h={0.07} color="#ffc928" line={2} rot={[Math.PI / 2, 0, 0]} />
    <CanvasPlane p={[0, 0, 0.04]} s={[0.42, 0.42]} px={[64, 64]} draw={(c, W, H) => { c.clearRect(0, 0, W, H); txt(c, "$", W / 2, H / 2 + 2, 44, "#d99a10"); }} /></group>
);
export const CoinRain: React.FC<{ t: number; t0: number; area: [number, number]; y0: number; z?: number; n?: number; floor?: number }> = ({ t, t0, area, y0, z = 0, n = 22, floor = 0 }) => {
  const u = t - t0; if (u < 0) return null;
  return <>{Array.from({ length: n }, (_, i) => { const d = rnd(i) * 1.2, uu = u - d; if (uu < 0) return null; const y = Math.max(floor + 0.05, y0 - 9 * uu * uu); return <Coin key={i} p={[(rnd(i + 4) - 0.5) * area[0], y, z + (rnd(i + 7) - 0.5) * area[1]]} rot={y <= floor + 0.06 ? [-Math.PI / 2, 0, 0] : [uu * 6 + i, uu * 9, 0]} s={0.9} />; })}</>;
};

/* ---------- cards ---------- */
export const MemberCard: React.FC<{ p: V3; rot?: V3; s?: number; premium?: boolean; flat?: boolean }> = ({ p, rot, s = 1, premium }) => (
  <group position={p} rotation={rot} scale={s}>
    <Box p={[0, 0, 0]} s={[1.6, 1.0, 0.04]} color={premium ? "#15151c" : "#ffffff"} line={2} />
    <CanvasPlane p={[0, 0, 0.025]} s={[1.52, 0.92]} px={[304, 184]} draw={(c, W, H) => {
      if (premium) { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#16161e"); g.addColorStop(0.5, "#2a2a36"); g.addColorStop(1, "#101016"); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = "#ffc928"; c.lineWidth = 8; c.strokeRect(10, 10, W - 20, H - 20); txt(c, "PREMIUM", W / 2, H * 0.42, H * 0.24, "#ffd75a"); c.fillStyle = "#ffc928"; c.fillRect(24, H * 0.66, 50, 34); txt(c, "★ ★ ★", W * 0.62, H * 0.75, H * 0.14, "#ffd75a"); return; }
      c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, H); c.fillStyle = "#14b8a6"; c.fillRect(0, 0, W, H * 0.34); txt(c, "GYM", W * 0.26, H * 0.18, H * 0.2, "#fff"); txt(c, "MEMBER", W / 2, H * 0.58, H * 0.17, "#271925"); c.fillStyle = "#c9d0dc"; c.fillRect(24, H * 0.76, W * 0.5, 12); c.fillStyle = "#e5233a"; c.beginPath(); c.arc(W * 0.84, H * 0.72, H * 0.12, 0, 7); c.fill();
    }} />
  </group>
);

/* ---------- desk, register, phone, mailbox ---------- */
export const FrontDesk: React.FC<{ p: V3; w?: number; rotY?: number }> = ({ p, w = 4.4, rotY = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.5, 0]} s={[w, 1.0, 1.1]} color="#14b8a6" /><Box p={[0, 1.04, 0.05]} s={[w + 0.2, 0.1, 1.3]} color="#f2efe6" />
    <CanvasPlane p={[0, 0.56, 0.56]} s={[w * 0.6, 0.7]} px={[400, 100]} draw={(c, W, H) => { c.fillStyle = "#14b8a6"; c.fillRect(0, 0, W, H); txt(c, "WELCOME", W / 2, H / 2 + 3, H * 0.62, "#fff", INK, 7); }} />
    <Box p={[0, 0.12, 0.58]} s={[w, 0.24, 0.05]} color="#ff8a1c" line={2} />
  </group>
);
export const Register: React.FC<{ p: V3; open?: number; rotY?: number; flash?: number }> = ({ p, open = 0, rotY = 0, flash = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.25, 0]} s={[1.0, 0.5, 0.9]} color="#3a3f4c" /><Box p={[0, 0.12, 0.3 + open * 0.4]} s={[0.9, 0.18, 0.7]} color="#2b2f3a" />
    {open > 0.05 ? [-0.25, 0, 0.25].map((x) => <Coin key={x} p={[x, 0.24, 0.55 + open * 0.3]} rot={[-Math.PI / 2, 0, 0]} s={0.55} />) : null}
    <Box p={[0, 0.66, -0.15]} s={[0.8, 0.36, 0.5]} color="#4a5060" rot={[-0.4, 0, 0]} />
    <Box p={[0, 1.0, -0.3]} s={[0.7, 0.32, 0.1]} color="#1b1f28" />
    <CanvasPlane p={[0, 1.0, -0.24]} s={[0.6, 0.24]} px={[150, 60]} draw={(c, W, H) => { c.fillStyle = flash > 0 ? "#2fd46a" : "#123a22"; c.fillRect(0, 0, W, H); txt(c, "$10", W / 2, H / 2 + 2, H * 0.7, flash > 0 ? "#fff" : "#2fd46a"); }} />
    {flash > 0 ? <Glow p={[0, 1.1, 0]} r={1.4} color="rgba(120,255,160,1)" o={0.6 * flash} /> : null}
  </group>
);
// big phone standing up; screen drawn by caller
export const Phone: React.FC<{ p: V3; s?: number; rot?: V3; draw: (c: CanvasRenderingContext2D, W: number, H: number) => void }> = ({ p, s = 1, rot, draw }) => (
  <group position={p} rotation={rot} scale={s}>
    <Box p={[0, 0, 0]} s={[2.6, 5.0, 0.3]} color="#1d2030" line={5} />
    <CanvasPlane p={[0, 0, 0.16]} s={[2.3, 4.6]} px={[360, 720]} draw={(c, W, H) => { c.save(); c.beginPath(); c.roundRect(0, 0, W, H, 30); c.clip(); draw(c, W, H); c.restore(); c.fillStyle = "#1d2030"; c.beginPath(); c.roundRect(W / 2 - 50, 10, 100, 24, 12); c.fill(); }} />
  </group>
);
export const Finger: React.FC<{ p: V3; skin?: string; rot?: V3 }> = ({ p, skin = "#f6d2b0", rot }) => (
  <group position={p} rotation={rot}><Cyl p={[0, 0.8, 0]} rt={0.2} h={1.6} color={skin} line={3} /><Ball p={[0, 0, 0]} r={0.2} color={skin} ink={0.04} /><Box p={[0, 0.12, 0.16]} s={[0.2, 0.22, 0.04]} color="#ffe6ea" line={1} /></group>
);
export const Mailbox: React.FC<{ p: V3; k?: number; flag?: number }> = ({ p, k = 1, flag = 0 }) => (
  <group position={p} scale={[k, k, k]}>
    <Box p={[0, 0.7, 0]} s={[0.18, 1.4, 0.18]} color="#5a3a22" line={2} />
    <Box p={[0, 1.7, 0]} s={[0.9, 0.75, 1.5]} color="#e5233a" /><Cyl p={[0, 2.07, 0]} rt={0.45} h={1.5} color="#e5233a" rot={[Math.PI / 2, 0, 0]} />
    <Box p={[0, 1.85, 0.77]} s={[0.5, 0.1, 0.03]} color={INK} line={1} />
    <group position={[0.48, 1.8, 0.2]} rotation={[flag * -1.4, 0, 0]}><Box p={[0, 0, -0.3]} s={[0.05, 0.08, 0.6]} color="#ffc928" line={1} /><Box p={[0, 0.12, -0.55]} s={[0.05, 0.26, 0.2]} color="#ffc928" line={1} /></group>
  </group>
);
// paper scroll unrolling along +dir from p; L = current length
export const Scroll: React.FC<{ p: V3; L: number; rotY?: number; w?: number }> = ({ p, L, rotY = 0, w = 1.1 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    {L > 0.05 ? <CanvasPlane p={[0, 0.03, L / 2]} rot={[-Math.PI / 2, 0, 0]} s={[w, L]} px={[110, Math.max(8, Math.round(L * 40))]} draw={(c, W, H) => { c.fillStyle = "#fffaf0"; c.fillRect(0, 0, W, H); c.strokeStyle = "#b9c0cc"; c.lineWidth = 3; for (let y = 10; y < H; y += 9) { c.beginPath(); c.moveTo(12, y); c.lineTo(W - 12 - (y * 7) % 30, y); c.stroke(); } c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(2, 0); c.lineTo(2, H); c.moveTo(W - 2, 0); c.lineTo(W - 2, H); c.stroke(); }} /> : null}
    <Cyl p={[0, 0.2, L]} rt={0.2} h={w + 0.1} color="#fffaf0" line={3} rot={[0, 0, Math.PI / 2]} />
  </group>
);
// form sheet held in hand: "CANCEL FORM"
export const CancelForm: React.FC<{ p: V3; rot?: V3; s?: number }> = ({ p, rot, s = 1 }) => (
  <CanvasPlane p={p} rot={rot} s={[0.9 * s, 1.2 * s]} px={[150, 200]} frame={INK} draw={(c, W, H) => { c.fillStyle = "#fffaf0"; c.fillRect(0, 0, W, H); txt(c, "CANCEL", W / 2, 30, 28, "#e5233a"); txt(c, "FORM 27-B", W / 2, 60, 18, "#271925"); c.strokeStyle = "#b9c0cc"; c.lineWidth = 3; for (let y = 84; y < H - 10; y += 14) { c.beginPath(); c.moveTo(14, y); c.lineTo(W - 14, y); c.stroke(); } }} />
);

/* ---------- premium lounge ---------- */
export const MassageChair: React.FC<{ p: V3; rotY?: number; color?: string; buzz?: number }> = ({ p, rotY = 0, color = "#1b1b24", buzz = 0 }) => (
  <group position={[p[0] + buzz, p[1], p[2]]} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.3, 0.1]} s={[1.5, 0.6, 1.6]} color="#2b2b36" />
    <Box p={[0, 0.75, 0.15]} s={[1.3, 0.3, 1.4]} color={color} />
    <Box p={[0, 1.6, -0.55]} s={[1.3, 1.8, 0.4]} color={color} rot={[-0.3, 0, 0]} />
    <Box p={[0, 2.55, -0.85]} s={[0.9, 0.45, 0.4]} color={color} rot={[-0.3, 0, 0]} />
    {[-0.78, 0.78].map((x) => <Box key={x} p={[x, 1.05, 0.15]} s={[0.3, 0.5, 1.5]} color="#ffc928" line={3} />)}
    <Box p={[0, 0.45, 1.05]} s={[1.0, 0.7, 0.4]} color={color} rot={[0.5, 0, 0]} />
  </group>
);
export const SmoothieBar: React.FC<{ p: V3; t: number; rotY?: number; k?: number }> = ({ p, t, rotY = 0, k = 1 }) => (
  <group position={p} rotation={[0, rotY, 0]} scale={[1, k, 1]}>
    <Box p={[0, 0.75, 0]} s={[5, 1.5, 1.2]} color="#ff7ab6" /><Box p={[0, 1.55, 0.05]} s={[5.2, 0.12, 1.4]} color="#fff6e8" />
    <CanvasPlane p={[0, 0.8, 0.61]} s={[4.4, 0.9]} px={[440, 90]} draw={(c, W, H) => { c.fillStyle = "#ff7ab6"; c.fillRect(0, 0, W, H); txt(c, "SMOOTHIE BAR", W / 2, H / 2 + 3, H * 0.62, "#fff", INK, 7); }} />
    {[-1.8, -0.9, 0, 0.9, 1.8].map((x, i) => <group key={x} position={[x, 1.62, 0.2]}><Cyl p={[0, 0.32, 0]} rt={0.2} rb={0.15} h={0.62} color={["#ff5fa8", "#ffc928", "#2fd46a", "#ff8a1c", "#7a54d6"][i]} line={2} /><Box p={[0.06, 0.8, 0]} s={[0.05, 0.5, 0.05]} color="#fff" line={1} rot={[0, 0, 0.2]} /></group>)}
    <group position={[2.2, 1.62, -0.25]}><Box p={[0, 0.2, 0]} s={[0.5, 0.4, 0.5]} color="#c9d0dc" line={2} /><Cyl p={[0, 0.75, 0]} rt={0.26} rb={0.18} h={0.7} color="#9fe8ff" line={2} /><Cyl p={[Math.sin(t * 40) * 0.01, 0.6, 0]} rt={0.16} h={0.35} color="#ff5fa8" line={1} /></group>
    <Box p={[0, 3.6, -0.7]} s={[4.6, 1.6, 0.12]} color="#271925" />
    <CanvasPlane p={[0, 3.6, -0.63]} s={[4.4, 1.4]} px={[440, 140]} draw={(c, W, H) => { c.fillStyle = "#2a2232"; c.fillRect(0, 0, W, H); const items = ["BERRY BLAST  $9", "PROTEIN PUNCH  $11", "GREEN MACHINE  $10"]; items.forEach((s, i) => txt(c, s, W / 2, 28 + i * 42, 30, ["#ff8ac2", "#ffd75a", "#7ef0a2"][i])); }} />
  </group>
);
// wall mirror: frame + reflective gradient + glints (k = slam-in scale)
export const Mirror: React.FC<{ p: V3; s: [number, number]; rot?: V3; k?: number; t?: number }> = ({ p, s, rot, k = 1, t = 0 }) => k <= 0.001 ? null : (
  <group position={p} rotation={rot} scale={[k, k, 1]}>
    <Box p={[0, 0, -0.04]} s={[s[0] + 0.2, s[1] + 0.2, 0.06]} color="#c9d0dc" line={3} />
    <CanvasPlane p={[0, 0, 0.0]} s={s} px={[Math.round(s[0] * 60), Math.round(s[1] * 60)]} draw={(c, W, H) => { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#dff4ff"); g.addColorStop(0.5, "#9fc4dc"); g.addColorStop(1, "#cfe8f6"); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = "rgba(255,255,255,.55)"; const o = ((t * 0.3) % 1) * W * 2 - W * 0.5; c.beginPath(); c.moveTo(o, 0); c.lineTo(o + W * 0.18, 0); c.lineTo(o - W * 0.3, H); c.lineTo(o - W * 0.48, H); c.fill(); c.beginPath(); c.moveTo(o + W * 0.26, 0); c.lineTo(o + W * 0.31, 0); c.lineTo(o - W * 0.17, H); c.lineTo(o - W * 0.22, H); c.fill(); }} />
  </group>
);

/* ---------- vehicles / outside ---------- */
export const Car: React.FC<{ p: V3; rotY?: number; color?: string; sq?: number }> = ({ p, rotY = 0, color = "#2f8cff", sq = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]} scale={[1 - sq * 0.35, 1 + sq * 0.5, 1 + sq * 0.12]}>
    <Box p={[0, 0.62, 0]} s={[1.8, 0.7, 3.2]} color={color} /><Box p={[0, 1.22, -0.1]} s={[1.6, 0.6, 1.8]} color={color} />
    <Box p={[0, 1.22, 0.81]} s={[1.4, 0.45, 0.02]} color="#bfe6ff" line={2} /><Box p={[0, 1.22, -1.01]} s={[1.4, 0.45, 0.02]} color="#bfe6ff" line={2} />
    {[-0.85, 0.85].map((x) => [-1.0, 1.0].map((z) => <Cyl key={x + "," + z} p={[x, 0.32, z]} rt={0.32} h={0.22} color="#1d2030" line={2} rot={[0, 0, Math.PI / 2]} />))}
    <Box p={[-0.55, 0.7, 1.61]} s={[0.35, 0.18, 0.04]} color="#fff6c0" line={1} /><Box p={[0.55, 0.7, 1.61]} s={[0.35, 0.18, 0.04]} color="#fff6c0" line={1} />
  </group>
);
export const Asphalt: React.FC<{ p: V3; s: [number, number]; slots?: number; slotW?: number }> = ({ p, s, slots = 10, slotW = 2.4 }) => (
  <CanvasPlane p={[p[0], p[1] + 0.01, p[2]]} rot={[-Math.PI / 2, 0, 0]} s={s} px={[Math.round(s[0] * 30), Math.round(s[1] * 30)]} draw={(c, W, H) => { c.fillStyle = "#4a4f5c"; c.fillRect(0, 0, W, H); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(255,255,255,${0.03 + rnd(i) * 0.05})`; c.fillRect(rnd(i + 1) * W, rnd(i + 2) * H, 3, 3); } c.strokeStyle = "#f2f2f2"; c.lineWidth = 5; const sw = slotW * 30; for (let r = 0; r < 2; r++) for (let i = 0; i <= slots; i++) { const x = W / 2 + (i - slots / 2) * sw, y0 = r ? H * 0.55 : H * 0.05, y1 = r ? H * 0.95 : H * 0.45; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke(); } }} />
);
export const Cloud: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => <group position={p} scale={s}>{[[-1.4, 0, 0, 1.2], [0, 0.5, 0, 1.6], [1.5, 0.1, 0, 1.2], [0.6, -0.3, 0.6, 1.1]].map(([x, y, z, r], i) => <Ball key={i} p={[x, y, z]} r={r} color="#ffffff" ink={0.05} />)}</group>;
export const SkyClouds: React.FC<{ t: number; z?: number; y?: number }> = ({ t, z = -45, y = 16 }) => <>{Array.from({ length: 6 }, (_, i) => <Cloud key={i} p={[-30 + i * 12 + Math.sin(t * 0.05 + i) * 1.5 + t * 0.15, y + rnd(i) * 6, z - rnd(i + 3) * 10]} s={1.3 + rnd(i + 7)} />)}</>;
export const Tree2: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (<group position={p} scale={s}><Cyl p={[0, 1.0, 0]} rt={0.18} rb={0.26} h={2} color="#7a4a2a" line={2} /><Ball p={[0, 2.6, 0]} r={1.1} color="#35b060" /><Ball p={[-0.7, 2.2, 0.2]} r={0.75} color="#43c46e" /><Ball p={[0.7, 2.3, -0.1]} r={0.8} color="#2c9c54" /></group>);

/* ---------- storefront (front face at z = 0 of the group, doors at x = 0) ---------- */
export const Storefront: React.FC<{ p: V3; t: number; open?: number; signOn?: number; banner?: boolean }> = ({ p, t, open = 0, signOn = 1, banner = true }) => {
  const W = 18, H = 8;
  return (<group position={p}>
    <Box p={[0, H / 2, -3]} s={[W, H, 6]} color="#b8483a" line={3} />
    <Surface p={[0, H / 2, 0.01]} s={[W, H]} kind="brick" a="#c4513f" b="#b2463a" unit={1.4} />
    <Box p={[0, H + 0.25, -2.9]} s={[W + 0.4, 0.5, 6.4]} color="#f2efe6" line={3} />
    {/* GYM sign */}
    <Box p={[0, 6.7, 0.25]} s={[6.4, 1.9, 0.4]} color="#271925" />
    <CanvasPlane p={[0, 6.7, 0.47]} s={[6.0, 1.6]} px={[600, 160]} draw={(c, W2, H2) => { c.fillStyle = "#1b1424"; c.fillRect(0, 0, W2, H2); c.shadowColor = "#ffe27a"; c.shadowBlur = 30 * signOn; txt(c, "GYM", W2 / 2, H2 / 2 + 6, H2 * 0.82, signOn > 0.5 ? "#fff3b0" : "#8a7a50", "#ff8a1c", 10); c.shadowBlur = 0; }} />
    <Glow p={[0, 6.7, 1.0]} r={4.2} color="rgba(255,225,120,1)" o={0.45 * signOn} />
    {/* awning */}
    <Box p={[0, 4.75, 0.9]} s={[8.6, 0.16, 1.8]} color="#14b8a6" rot={[0.25, 0, 0]} />
    {/* glass double doors */}
    <Box p={[0, 2.1, 0.06]} s={[4.0, 4.2, 0.1]} color="#2b2f3a" line={3} />
    <Box p={[0, 2.1, -0.4]} s={[3.6, 4.0, 0.1]} color="#fff2c8" line={1} />
    {[-1, 1].map((sd) => <group key={sd} position={[sd * 1.8, 0, 0.15]} rotation={[0, sd * open * 1.2, 0]}>
      <Box p={[-sd * 0.9, 2.05, 0]} s={[1.8, 4.0, 0.08]} color="#2b2f3a" line={3} />
      <Box p={[-sd * 0.9, 2.05, 0.05]} s={[1.55, 3.7, 0.02]} color="#a9dcf5" line={1} />
      <Box p={[-sd * 1.55, 2.0, 0.12]} s={[0.08, 1.0, 0.08]} color="#c9d0dc" line={1} />
    </group>)}
    {/* OPEN sign + windows + banner */}
    <CanvasPlane p={[3.2, 3.6, 0.1]} s={[1.3, 0.55]} px={[130, 55]} draw={(c, W2, H2) => { c.fillStyle = "#1b1424"; c.fillRect(0, 0, W2, H2); txt(c, "OPEN", W2 / 2, H2 / 2 + 2, H2 * 0.68, "#ff5f7a"); }} />
    <Glow p={[3.2, 3.6, 0.3]} r={1.0} color="rgba(255,90,120,1)" o={0.5} />
    {[-5.6, 5.6].map((x) => <React.Fragment key={x}><Box p={[x, 2.6, 0.06]} s={[4.2, 3.2, 0.1]} color="#2b2f3a" line={3} /><Box p={[x, 2.6, 0.12]} s={[3.9, 2.9, 0.02]} color="#9fd8f2" line={1} /><Box p={[x + 0.6, 2.6, 0.14]} s={[0.4, 2.9, 0.01]} color="#e8f8ff" line={0} /></React.Fragment>)}
    {banner ? <CanvasPlane p={[-5.6, 2.6, 0.2]} s={[3.6, 1.2]} px={[360, 120]} draw={(c, W2, H2) => { c.fillStyle = "#ffc928"; c.fillRect(0, 0, W2, H2); c.strokeStyle = INK; c.lineWidth = 8; c.strokeRect(4, 4, W2 - 8, H2 - 8); txt(c, "$10/MONTH", W2 / 2, H2 / 2 + 4, H2 * 0.55, "#e5233a", INK, 8); }} /> : null}
    {/* sidewalk + planters */}
    <Box p={[0, 0.06, 2.6]} s={[W + 8, 0.12, 5]} color="#c9ccd4" line={2} />
    {[-3.4, 3.4].map((x) => <group key={x} position={[x * 2.2, 0, 1.6]}><Box p={[0, 0.4, 0]} s={[1.2, 0.8, 1.2]} color="#7a4a2a" line={2} /><Ball p={[0, 1.2, 0]} r={0.65} color="#35b060" /></group>)}
    <Shaft p={[2, 4, 2]} s={[3, 9]} rot={[0, 0, 0.45]} color="255,240,170" o={0.12} />
  </group>);
};

/* ---------- gym interior ---------- */
export type GymOpts = { rackBar?: boolean; desk?: boolean; t: number; mirrors?: number; smoothie?: number; doorOpen?: number; door?: boolean; noRack?: boolean; equip?: number[]; clockSpeed?: number; lounge?: boolean };
// equipment pop-in helper: returns scale (squash-and-stretch overshoot) for piece i given start times
export const popK = (t: number, t0: number, d = 0.34) => { const u = clamp((t - t0) / d); if (u <= 0) return 0; const c1 = 2.6, c3 = c1 + 1, v = u - 1; return 1 + c3 * v * v * v + c1 * v * v; };
export const GymInterior: React.FC<GymOpts> = ({ t, mirrors = 0, smoothie = 0, doorOpen = 0, door = true, noRack, equip, clockSpeed = 1, rackBar = true, desk = true }) => {
  const k = (i: number) => (equip ? clamp(popK(t, equip[i] ?? 0), 0, 1.3) : 1);
  const sc = (i: number, p: V3, children: React.ReactNode) => { const s = k(i); return s <= 0.001 ? null : <group key={"sc" + i + p.join()} position={p} scale={[s * (2 - Math.max(1, s)), s, s * (2 - Math.max(1, s))]}>{children}</group>; };
  return (<>
    {/* floor: checkered rubber */}
    <Surface p={[0, 0, -2]} s={[26, 26]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#3c3f48" b="#585c66" unit={2.4} />
    {/* walls: mint with orange stripe */}
    <Surface p={[-7.5, 4.5, -8]} s={[11, 9]} kind="plain" a="#9fe3c4" b="#9fe3c4" />
    <Surface p={[7.5, 4.5, -8]} s={[11, 9]} kind="plain" a="#9fe3c4" b="#9fe3c4" />
    <Surface p={[0, 6.75, -8]} s={[4, 4.5]} kind="plain" a="#9fe3c4" b="#9fe3c4" />
    <Surface p={[-13, 4.5, -2]} s={[26, 9]} rot={[0, Math.PI / 2, 0]} kind="plain" a="#93d9b9" b="#93d9b9" />
    <Surface p={[13, 4.5, -2]} s={[26, 9]} rot={[0, -Math.PI / 2, 0]} kind="plain" a="#93d9b9" b="#93d9b9" />
    <Box p={[0, 2.7, -7.95]} s={[26, 0.4, 0.06]} color="#ff8a1c" line={2} />
    <Box p={[-12.95, 2.7, -2]} s={[0.06, 0.4, 26]} color="#ff8a1c" line={2} /><Box p={[12.95, 2.7, -2]} s={[0.06, 0.4, 26]} color="#ff8a1c" line={2} />
    <Box p={[0, 0.15, -7.95]} s={[26, 0.3, 0.08]} color="#2b2f3a" line={2} />
    {/* big windows (sunlight) on the back wall */}
    {[-9.2, -4.6].map((x) => <React.Fragment key={x}><Box p={[x, 5.6, -7.96]} s={[3.6, 3.2, 0.08]} color="#f2efe6" line={3} /><CanvasPlane p={[x, 5.6, -7.9]} s={[3.3, 2.9]} px={[160, 140]} draw={(c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#6cc4ff"); g.addColorStop(1, "#d8f1ff"); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(W * 0.3 + (t * 3) % 60, H * 0.35, 30, 12, 0, 0, 7); c.fill(); c.fillStyle = "#7bc96a"; c.fillRect(0, H * 0.82, W, H * 0.18); c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.stroke(); }} /></React.Fragment>)}
    <Shaft p={[-7, 3.2, -4]} s={[3.2, 8]} rot={[-0.5, 0, 0.5]} color="255,236,160" o={0.2} />
    <Shaft p={[-2.6, 3.2, -4]} s={[3.2, 8]} rot={[-0.5, 0, 0.5]} color="255,236,160" o={0.16} />
    {/* glass entrance (real opening in the back wall at x = 0..) */}
    {door ? <>
      <Box p={[0, 4.5, -8.0]} s={[4.2, 0.2, 0.3]} color="#2b2f3a" line={3} />
      <Box p={[-2.05, 2.2, -8.0]} s={[0.15, 4.4, 0.3]} color="#2b2f3a" line={3} /><Box p={[2.05, 2.2, -8.0]} s={[0.15, 4.4, 0.3]} color="#2b2f3a" line={3} />
      {[-1, 1].map((sd) => <group key={sd} position={[sd * 1.95, 0, -8.0]} rotation={[0, sd * doorOpen * 1.3, 0]}>
        <Box p={[-sd * 0.95, 2.15, 0]} s={[1.9, 4.2, 0.06]} color="#c9e9f8" line={3} /><Box p={[-sd * 1.6, 2.1, 0.08]} s={[0.07, 1.0, 0.07]} color="#c9d0dc" line={1} />
      </group>)}
      <Surface p={[0, 2.25, -13]} s={[20, 9]} kind="plain" a="#fff4d0" b="#fff4d0" />
      <Box p={[0, 0.02, -10.5]} s={[6, 0.04, 5]} color="#d6d8de" line={1} />
      <Glow p={[0, 2.4, -9.2]} r={4.0} color="rgba(255,244,200,1)" o={0.7} />
    </> : <Surface p={[0, 2.25, -8]} s={[4, 4.5]} kind="plain" a="#9fe3c4" b="#9fe3c4" />}
    {/* posters + clock */}
    <Poster p={[-11.8, 5.4, -7.9]} s={[1.6, 2.2]} text={"NO PAIN\nNO GAIN"} bg="#e5233a" />
    <Poster p={[4.6, 5.6, -7.9]} s={[1.6, 2.2]} text={"BEAST\nMODE"} bg="#2f8cff" />
    <Poster p={[11.2, 5.6, -7.9]} s={[1.6, 2.2]} text={"JUST\nLIFT"} bg="#7a54d6" />
    <ClockFace p={[-2.9, 6.2, -7.9]} t={t} speed={clockSpeed} />
    {/* hanging lights */}
    {[-8, -2.5, 3, 8.5].map((x) => <HangLamp key={x} p={[x, 7.4, -3.5]} color="#ff8a1c" o={0.7} />)}
    {/* treadmills on the left */}
    {[-10.6, -8.6, -6.6, -4.6].map((x, i) => sc(1 + i, [x, 0, -5.4], <><Treadmill p={[0, 0, 0]} t={t} rotY={Math.PI} /></>))}
    {/* squat rack centre */}
    {!noRack ? sc(5, [-2.2, 0, -4.3], <><SquatRack p={[0, 0, 0]} bar={rackBar} /></>) : null}
    {/* dumbbell racks on the right + benches */}
    {sc(0, [8.0, 0, -6.9], <><DumbbellRack p={[0, 0, 0]} w={4.4} /></>)}
    {sc(6, [12.1, 0, -2.6], <><DumbbellRack p={[0, 0, 0]} rotY={-Math.PI / 2} w={4.4} /></>)}
    {sc(7, [7.6, 0, -2.4], <><WBench p={[0, 0, 0]} rotY={0.3} /></>)}
    {sc(8, [10.2, 0, 0.6], <><Kettlebell p={[0, 0, 0]} color="#e5233a" /><Kettlebell p={[0.7, 0, 0.2]} color="#ffc928" s={0.8} /><Kettlebell p={[-0.6, 0, 0.3]} color="#2f8cff" s={0.9} /></>)}
    {sc(9, [-6.6, 0, -0.8], <><Mat p={[0, 0, 0]} color="#7a54d6" rotY={1.4} /><Mat p={[0, 0, 1.4]} color="#2fd46a" rotY={1.4} /></>)}
    {desk ? <FrontDesk p={[4.2, 0, -3.8]} w={3.4} /> : null}
    {/* plants + water cooler */}
    <group position={[-12.2, 0, 0.5]}><Cyl p={[0, 0.4, 0]} rt={0.45} rb={0.35} h={0.8} color="#c0643a" /><Ball p={[0, 1.4, 0]} r={0.7} color="#35b060" /><Ball p={[0.3, 1.9, 0]} r={0.45} color="#4ed17c" /></group>
    <group position={[12.1, 0, 3.2]}><Cyl p={[0, 0.7, 0]} rt={0.4} h={1.4} color="#e8eef8" /><Cyl p={[0, 1.8, 0]} rt={0.32} h={0.9} color="#7ec8ff" /></group>
    {/* upgrades */}
    {mirrors > 0 ? <>
      {[-11.3, -7.4].map((x, i) => <Mirror key={x} p={[x, 1.9, -7.86]} s={[3.4, 3.2]} k={clamp(popK(t, mirrors + i * 0.12), 0, 1.25)} t={t + i} />)}
      {[7.3, 11.0].map((x, i) => <Mirror key={x} p={[x, 4.2, -7.86]} s={[3.0, 2.6]} k={clamp(popK(t, mirrors + 0.24 + i * 0.12), 0, 1.25)} t={t + i * 2} />)}
      {[-4, 1, 6].map((z, i) => <Mirror key={z} p={[-12.88, 3.8, z]} rot={[0, Math.PI / 2, 0]} s={[4.2, 4.6]} k={clamp(popK(t, mirrors + 0.36 + i * 0.12), 0, 1.25)} t={t + i} />)}
    </> : null}
    {smoothie > 0 ? <SmoothieBar p={[8.6, 0, 1.6]} rotY={-0.5} t={t} k={clamp(popK(t, smoothie), 0, 1.25)} /> : null}
  </>);
};
export const ClockFace: React.FC<{ p: V3; t: number; speed?: number; r?: number }> = ({ p, t, speed = 1, r = 0.75 }) => (
  <CanvasPlane p={p} s={[r * 2, r * 2]} px={[200, 200]} draw={(c, W, H) => {
    c.clearRect(0, 0, W, H); c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 8, 0, 7); c.fill(); c.stroke();
    c.lineWidth = 5; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * 70, H / 2 + Math.sin(a) * 70); c.lineTo(W / 2 + Math.cos(a) * 82, H / 2 + Math.sin(a) * 82); c.stroke(); }
    const hand = (a: number, l: number, wd: number, col: string) => { c.strokeStyle = col; c.lineWidth = wd; c.lineCap = "round"; c.beginPath(); c.moveTo(W / 2, H / 2); c.lineTo(W / 2 + Math.sin(a) * l, H / 2 - Math.cos(a) * l); c.stroke(); };
    hand(t * speed * 0.08 + 1.2, 48, 10, INK); hand(t * speed + 0.3, 70, 6, "#e5233a"); c.fillStyle = INK; c.beginPath(); c.arc(W / 2, H / 2, 8, 0, 7); c.fill();
  }} />
);

/* ---------- 2D helpers drawn inside canvases (thought bubble, phone) ---------- */
const subCv = new Map<string, HTMLCanvasElement>();
export function puppetSprite(key: string, look: Look, pose: Pose, W = 256, H = 384) {
  let cv = subCv.get(key); if (!cv) { cv = document.createElement("canvas"); cv.width = W; cv.height = H; subCv.set(key, cv); }
  drawPuppet(cv.getContext("2d")!, W, H, look, pose); return cv;
}
export { THREE, Glow, lerp, rnd, txt };
