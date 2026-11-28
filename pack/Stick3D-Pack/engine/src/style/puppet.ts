// 2D stick-figure puppet v3: thick bean body, thin sticks, shading, physics-driven transforms, nervous acting.
export type Look = {
  skin: string; body: string; outfit?: "suit" | "leather" | "blazer" | "hoodie" | "shirt" | "polo" | "tank"; tie?: string; shirt?: string;
  hair?: "none" | "short" | "bob" | "swept" | "grey" | "pony"; hairColor?: string; hairTie?: string; whistle?: boolean;
  build?: "buff"; band?: string; smallStache?: boolean; tag?: string; shorts?: string; glasses?: boolean; badge?: string; hat?: string; shoe?: string;
  cap?: "peaked" | "ushanka" | "spartan" | "laurel" | "hardhat"; beard?: string; capColor?: string; mustache?: string; monocle?: boolean;
};
export type Arms = "down" | "up" | "hold" | "point" | "head" | "chest" | "box" | "shrug";
export type Pose = {
  t: number; walk?: number /* phase radians */; speed?: number /* 0..1 stride amplitude */; mood?: "grin" | "smile" | "shock" | "deadpan" | "worry" | "angry" | "laugh" | "gulp" | "wink" | "sly" | "sad";
  arms?: Arms; armK?: number; armR?: [number, number]; armL?: [number, number]; armRK?: number; armLK?: number; /* IK hand targets in puppet-height units: x from body centre (screen right +), y from feet up */ nerv?: number; sweat?: number; squash?: number; tilt?: number; lookX?: number; flip?: boolean; hunch?: number; air?: number;
};
export const INK = "#271925"; // dark plum ink (never pure black)
const sh = (c: CanvasRenderingContext2D, color: string, f: () => void) => { c.save(); f(); c.restore(); };
export function drawPuppet(c: CanvasRenderingContext2D, W: number, H: number, look: Look, p: Pose) {
  c.clearRect(0, 0, W, H); c.save();
  const S = W / 400, cx = W / 2, feetY = H * 0.983, nerv = p.nerv ?? 0;
  const sq = p.squash ?? 0, tilt = p.tilt ?? 0;
  if (p.flip) { c.translate(W, 0); c.scale(-1, 1); }
  // shiver: whole-body jitter
  const jx = nerv > 0.5 ? Math.sin(p.t * 2.9) * 1.6 * S * (nerv - 0.5) * 2 : 0, jy = 0;
  c.translate(cx + jx, feetY + jy); c.rotate(tilt); c.scale(1 - sq * 0.55, 1 + sq); c.translate(-cx, -feetY);
  c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = INK;
  const w = p.walk, amp = p.speed ?? 0, moving = w !== undefined && amp > 0;
  const breath = Math.sin(p.t * 0.12) * 0.012, hunch = p.hunch ?? 0;
  const buff = look.build === "buff";
  const bodyTopBase = buff ? H * 0.38 : H * 0.47, bodyH = (buff ? H * 0.38 : H * 0.27) * (1 + breath), bodyW = buff ? W * 0.74 : W * 0.48;
  const bob = moving ? Math.abs(Math.sin(w!)) * 9 * S * amp : 0;
  const bodyTop = bodyTopBase - bob + hunch * 8 * S;
  const shoe = look.shoe ?? INK;
  // legs
  for (const s of [-1, 1]) {
    const ph = moving ? Math.sin(w! + (s > 0 ? Math.PI : 0)) : 0, lift = moving ? Math.max(0, Math.cos(w! + (s > 0 ? Math.PI : 0))) : 0;
    const sw = moving ? ph * 44 * S * amp : s * 12 * S + (p.air ? s * 14 * S : 0);
    const x0 = cx + s * 24 * S, y0 = bodyTop + bodyH - 8 * S, fy = feetY - 12 * S - (moving ? lift * 14 * S * amp : 0) - (p.air ?? 0) * 18 * S;
    c.lineWidth = (buff ? 8 : 10) * S; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + sw * 0.2, (y0 + fy) / 2, x0 + sw, fy); c.stroke();
    c.fillStyle = shoe; c.lineWidth = 5 * S; c.beginPath(); c.ellipse(x0 + sw + 10 * S, fy + 6 * S, 21 * S, 10 * S, 0, 0, 7); c.fill(); c.stroke();
  }
  // arms
  const mode = p.arms ?? "down", ak = p.armK ?? 1;
  const hr = buff ? W * 0.21 : W * 0.275;
  const hyBase = bodyTop - hr * 0.5, hxBase = cx + hunch * 14 * S;
  for (const s of [-1, 1]) {
    const swing = moving ? Math.sin(w! + (s > 0 ? 0 : Math.PI)) * 30 * S * amp : 0;
    const sx = cx + s * bodyW * (buff ? 0.4 : 0.46), sy = bodyTop + bodyH * (buff ? 0.14 : 0.22);
    let ex = sx + s * (buff ? 26 : 38) * S, ey = bodyTop + bodyH * (buff ? 0.78 : 0.85) + swing * 0.3, bend = 12 * S;
    const tremble = nerv ? Math.sin(p.t * 3.1 + s) * 5 * S * nerv : 0;
    const target = (tx: number, ty: number) => { ex = ex + (tx - ex) * ak; ey = ey + (ty - ey) * ak; };
    if (mode === "up") target(sx + s * 20 * S, sy - 118 * S);
    if (mode === "head") { target(hxBase + s * hr * 0.98, hyBase + hr * 0.05); bend = 40 * S; }
    if (mode === "chest") target(cx + s * 14 * S, bodyTop + bodyH * 0.38);
    if (mode === "hold") target(cx + s * 30 * S, bodyTop + bodyH * 0.5);
    if (mode === "box") target(cx + s * 52 * S, bodyTop + bodyH * 0.6);
    if (mode === "shrug") target(sx + s * 52 * S, sy + 24 * S);
    if (mode === "point" && s > 0) target(sx + 120 * S, sy - 14 * S);
    const ik = s > 0 ? p.armR : p.armL, ikK = s > 0 ? (p.armRK ?? 1) : (p.armLK ?? 1);
    if (ik) { const tx = cx + ik[0] * H, ty = (0.983 - ik[1]) * H; ex = ex + (tx - ex) * ikK; ey = ey + (ty - ey) * ikK; bend = 14 * S; }
    ex += tremble; ey += tremble * 0.6;
    if (buff) { // giant round arms: ink tube + skin tube + bicep ball
      const mx = (sx + ex) / 2 + s * bend * 2, my = (sy + ey) / 2 + 6 * S;
      c.lineWidth = 40 * S; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
      c.fillStyle = look.skin; c.beginPath(); c.arc(mx * 0.5 + (sx + ex) / 4, my * 0.5 + (sy + ey) / 4, 26 * S, 0, 7); c.fill(); c.lineWidth = 6 * S; c.stroke();
      c.strokeStyle = look.skin; c.lineWidth = 29 * S; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(mx, my, ex, ey); c.stroke(); c.strokeStyle = INK;
      c.fillStyle = INK; c.beginPath(); c.arc(ex, ey, 17 * S, 0, 7); c.fill();
    } else {
    c.lineWidth = 9 * S; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo((sx + ex) / 2 + s * bend, (sy + ey) / 2 + 12 * S, ex, ey); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.arc(ex, ey, 13 * S, 0, 7); c.fill(); }
  }
  // torso
  const torso = () => { c.beginPath(); if (buff) { const wb = W * 0.17; c.moveTo(cx - bodyW / 2, bodyTop + 30 * S); c.quadraticCurveTo(cx, bodyTop - 26 * S, cx + bodyW / 2, bodyTop + 30 * S); c.quadraticCurveTo(cx + bodyW / 2 + 6 * S, bodyTop + bodyH * 0.45, cx + wb, bodyTop + bodyH); c.quadraticCurveTo(cx, bodyTop + bodyH + 8 * S, cx - wb, bodyTop + bodyH); c.quadraticCurveTo(cx - bodyW / 2 - 6 * S, bodyTop + bodyH * 0.45, cx - bodyW / 2, bodyTop + 30 * S); return; } c.moveTo(cx - bodyW / 2, bodyTop + 26 * S); c.quadraticCurveTo(cx - bodyW / 2 - 10 * S, bodyTop + bodyH * 0.9, cx, bodyTop + bodyH); c.quadraticCurveTo(cx + bodyW / 2 + 10 * S, bodyTop + bodyH * 0.9, cx + bodyW / 2, bodyTop + 26 * S); c.quadraticCurveTo(cx, bodyTop - 16 * S, cx - bodyW / 2, bodyTop + 26 * S); };
  c.lineWidth = 10 * S; c.fillStyle = look.body; torso(); c.fill();
  c.save(); torso(); c.clip();
  const o = look.outfit ?? "shirt"; c.lineWidth = 6 * S;
  if (o === "suit" || o === "blazer") {
    c.fillStyle = look.shirt ?? "#f4f4f4"; c.beginPath(); c.moveTo(cx - 28 * S, bodyTop - 4 * S); c.lineTo(cx + 28 * S, bodyTop - 4 * S); c.lineTo(cx, bodyTop + bodyH * 0.64); c.closePath(); c.fill(); c.stroke();
    if (look.tie && o === "suit") { const sway = Math.sin(p.t * 0.2) * 3 * S + (moving ? Math.sin(w!) * 5 * S : 0); c.fillStyle = look.tie; c.beginPath(); c.moveTo(cx, bodyTop + 8 * S); c.lineTo(cx + 14 * S, bodyTop + 34 * S); c.lineTo(cx + sway, bodyTop + bodyH * 0.74); c.lineTo(cx - 14 * S, bodyTop + 34 * S); c.closePath(); c.fill(); c.stroke(); }
    c.beginPath(); c.moveTo(cx - 40 * S, bodyTop - 6 * S); c.lineTo(cx, bodyTop + bodyH * 0.68); c.lineTo(cx + 40 * S, bodyTop - 6 * S); c.stroke();
    c.fillStyle = INK; for (const k of [0.8, 0.92]) { c.beginPath(); c.arc(cx, bodyTop + bodyH * k, 4.5 * S, 0, 7); c.fill(); }
    c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(cx - bodyW * 0.35, bodyTop + bodyH * 0.35, 18 * S, 6 * S); // pocket square
  } else if (o === "tank") { // skin shoulders + scoop neck, grey tank in the middle
    c.fillStyle = look.skin; for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(cx + sd * bodyW * 0.42, bodyTop + 14 * S, 46 * S, 58 * S, 0, 0, 7); c.fill(); }
    c.beginPath(); c.ellipse(cx, bodyTop - 4 * S, 46 * S, 44 * S, 0, 0, 7); c.fill();
    c.lineWidth = 6 * S; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(cx + sd * 46 * S, bodyTop - 10 * S); c.quadraticCurveTo(cx + sd * 40 * S, bodyTop + 50 * S, cx + sd * 30 * S, bodyTop + 40 * S); c.stroke(); c.beginPath(); c.moveTo(cx + sd * bodyW * 0.3, bodyTop + 4 * S); c.quadraticCurveTo(cx + sd * bodyW * 0.3, bodyTop + bodyH * 0.35, cx + sd * bodyW * 0.42, bodyTop + bodyH * 0.42); c.stroke(); }
    c.beginPath(); c.moveTo(cx - 46 * S, bodyTop + 36 * S); c.quadraticCurveTo(cx, bodyTop + 66 * S, cx + 46 * S, bodyTop + 36 * S); c.stroke();
    c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx - 60 * S, bodyTop + bodyH * 0.42); c.quadraticCurveTo(cx - 20 * S, bodyTop + bodyH * 0.52, cx, bodyTop + bodyH * 0.44); c.quadraticCurveTo(cx + 20 * S, bodyTop + bodyH * 0.52, cx + 60 * S, bodyTop + bodyH * 0.42); c.stroke(); c.strokeStyle = INK;
  } else if (o === "polo") { // collar flaps + placket
    c.fillStyle = look.shirt ?? look.body; c.lineWidth = 5 * S;
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(cx, bodyTop + 4 * S); c.lineTo(cx + sd * 40 * S, bodyTop - 10 * S); c.lineTo(cx + sd * 30 * S, bodyTop + 22 * S); c.closePath(); c.fill(); c.stroke(); }
    c.beginPath(); c.moveTo(cx, bodyTop + 6 * S); c.lineTo(cx, bodyTop + 46 * S); c.stroke(); c.fillStyle = "#fff"; for (const k of [20, 36]) { c.beginPath(); c.arc(cx + 5 * S, bodyTop + k * S, 3.5 * S, 0, 7); c.fill(); }
    c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath(); c.ellipse(cx - 34 * S, bodyTop + 50 * S, 12 * S, 36 * S, 0.2, 0, 7); c.fill();
  } else if (o === "leather") {
    c.fillStyle = "#eceef5"; c.beginPath(); c.moveTo(cx - 30 * S, bodyTop - 4 * S); c.lineTo(cx + 30 * S, bodyTop - 4 * S); c.lineTo(cx, bodyTop + bodyH * 0.58); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#3a3d4a";
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * 44 * S, bodyTop - 8 * S); c.lineTo(cx + s * 7 * S, bodyTop + 22 * S); c.lineTo(cx + s * 11 * S, bodyTop + bodyH + 6); c.lineTo(cx + s * bodyW, bodyTop + bodyH); c.closePath(); c.fill(); c.stroke(); }
    c.strokeStyle = "#9aa0b8"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx - 8 * S, bodyTop + bodyH * 0.45); c.lineTo(cx - 12 * S, bodyTop + bodyH * 0.95); c.moveTo(cx + 8 * S, bodyTop + bodyH * 0.45); c.lineTo(cx + 12 * S, bodyTop + bodyH * 0.95); c.stroke();
    c.fillStyle = "rgba(255,255,255,.22)"; c.beginPath(); c.ellipse(cx - bodyW * 0.3, bodyTop + bodyH * 0.3, 10 * S, 28 * S, 0.3, 0, 7); c.fill(); // leather shine
  } else if (o === "hoodie") {
    c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(cx, bodyTop + 6 * S, 46 * S, 18 * S, 0, 0, 7); c.fill();
    c.strokeStyle = "#fff"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx - 12 * S, bodyTop + 16 * S); c.lineTo(cx - 12 * S, bodyTop + 70 * S); c.moveTo(cx + 12 * S, bodyTop + 16 * S); c.lineTo(cx + 12 * S, bodyTop + 70 * S); c.stroke();
  } else { c.fillStyle = "rgba(255,255,255,.3)"; c.beginPath(); c.ellipse(cx - 34 * S, bodyTop + 44 * S, 14 * S, 42 * S, 0.2, 0, 7); c.fill(); c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx - 20 * S, bodyTop + bodyH * 0.8); c.quadraticCurveTo(cx, bodyTop + bodyH * 0.68, cx + 24 * S, bodyTop + bodyH * 0.8); c.stroke(); }
  // form shading (right side darker, bottom darker)
  const g = c.createLinearGradient(cx - bodyW / 2, 0, cx + bodyW / 2, 0); g.addColorStop(0, "rgba(255,255,255,.10)"); g.addColorStop(0.55, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,20,.34)"); c.fillStyle = g; c.fillRect(cx - bodyW, bodyTop - 20, bodyW * 2, bodyH + 40);
  c.restore();
  c.lineWidth = 10 * S; torso(); c.stroke();
  if (look.whistle) { const sw = Math.sin(p.t * 0.17) * 3 * S + (moving ? Math.sin(w!) * 6 * S : 0), wy = bodyTop + bodyH * 0.5; c.strokeStyle = "#e8eef8"; c.lineWidth = 3 * S; c.beginPath(); c.moveTo(cx - 30 * S, bodyTop - 4 * S); c.quadraticCurveTo(cx - 14 * S + sw, wy, cx - 6 * S + sw, wy); c.moveTo(cx + 30 * S, bodyTop - 4 * S); c.quadraticCurveTo(cx + 6 * S + sw, wy - 10 * S, cx - 6 * S + sw, wy); c.stroke(); c.strokeStyle = INK; c.fillStyle = "#cfd6e2"; c.lineWidth = 4 * S; c.beginPath(); c.roundRect(cx - 20 * S + sw, wy - 2 * S, 30 * S, 16 * S, 8 * S); c.fill(); c.stroke(); c.beginPath(); c.rect(cx + 8 * S + sw, wy, 12 * S, 8 * S); c.fill(); c.stroke(); c.fillStyle = "#fff"; c.beginPath(); c.arc(cx - 12 * S + sw, wy + 3 * S, 3 * S, 0, 7); c.fill(); }
  if (look.tag) { const sw = Math.sin(p.t * 0.31) * 0.35 + (moving ? Math.sin(w! * 2) * 0.5 : 0), ax = cx + bodyW * 0.42, ay = bodyTop + 26 * S; c.save(); c.translate(ax, ay); c.rotate(sw); c.strokeStyle = INK; c.lineWidth = 2.5 * S; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 28 * S); c.stroke(); c.fillStyle = "#fffbe8"; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(-14 * S, 34 * S); c.lineTo(0, 26 * S); c.lineTo(14 * S, 34 * S); c.lineTo(14 * S, 66 * S); c.lineTo(-14 * S, 66 * S); c.closePath(); c.fill(); c.stroke(); c.fillStyle = look.tag; c.font = `900 ${13 * S}px Inter, Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("$", 0, 50 * S); c.restore(); }
  if (look.badge) { const sw = Math.sin(p.t * 0.15) * 2 * S + (moving ? Math.sin(w!) * 4 * S : 0); c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 4 * S; c.fillRect(cx + 22 * S + sw, bodyTop + bodyH * 0.42, 36 * S, 46 * S); c.strokeRect(cx + 22 * S + sw, bodyTop + bodyH * 0.42, 36 * S, 46 * S); c.fillStyle = look.badge; c.fillRect(cx + 26 * S + sw, bodyTop + bodyH * 0.42 + 4 * S, 28 * S, 11 * S); c.fillStyle = "#99a"; c.fillRect(cx + 28 * S + sw, bodyTop + bodyH * 0.42 + 22 * S, 24 * S, 4 * S); c.fillRect(cx + 28 * S + sw, bodyTop + bodyH * 0.42 + 31 * S, 16 * S, 4 * S); }
  // head
  const hy = hyBase + Math.sin(p.t * 0.12) * 1.5 * S + (moving ? Math.sin((w ?? 0) * 2) * 3 * S * amp : 0), hx = hxBase;
  const hc = look.hairColor ?? "#2a1a12", hair = look.hair ?? "none";
  c.lineWidth = 11 * S;
  if (hair === "pony") { const sw = Math.sin(p.t * 0.21) * 0.12 + (moving ? Math.sin(w!) * 0.25 : 0); c.save(); c.translate(hx + hr * 0.78, hy - hr * 0.55); c.rotate(0.5 + sw); c.fillStyle = hc; c.lineWidth = 8 * S; c.beginPath(); c.moveTo(-14 * S, 0); c.quadraticCurveTo(hr * 0.75, hr * 0.1, hr * 0.55, hr * 1.05); c.quadraticCurveTo(hr * 0.35, hr * 0.55, -6 * S, 20 * S); c.closePath(); c.fill(); c.stroke(); c.fillStyle = look.hairTie ?? "#e5233a"; c.beginPath(); c.ellipse(4 * S, 8 * S, 13 * S, 17 * S, 0.4, 0, 7); c.fill(); c.lineWidth = 5 * S; c.stroke(); c.restore(); }
  if (hair === "bob") { c.fillStyle = hc; c.beginPath(); c.ellipse(hx, hy + hr * 0.18, hr * 1.05, hr * 1.12, 0, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = look.skin; c.beginPath(); c.arc(hx, hy, hair === "bob" ? hr * 0.88 : hr, 0, 7); c.fill();
  c.save(); c.beginPath(); c.arc(hx, hy, hair === "bob" ? hr * 0.88 : hr, 0, 7); c.clip();
  const hg = c.createRadialGradient(hx - hr * 0.35, hy - hr * 0.35, hr * 0.1, hx, hy, hr * 1.1); hg.addColorStop(0, "rgba(255,255,255,.28)"); hg.addColorStop(0.6, "rgba(0,0,0,0)"); hg.addColorStop(1, "rgba(60,20,0,.25)"); c.fillStyle = hg; c.fillRect(hx - hr, hy - hr, hr * 2, hr * 2);
  if (nerv > 0.2 || p.mood === "shock" || p.mood === "worry") { c.fillStyle = `rgba(255,90,90,${0.18 + nerv * 0.2})`; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(hx + s * hr * 0.55, hy + hr * 0.3, hr * 0.2, hr * 0.12, 0, 0, 7); c.fill(); } }
  c.restore(); c.strokeStyle = INK; c.lineWidth = 11 * S; c.beginPath(); c.arc(hx, hy, hair === "bob" ? hr * 0.88 : hr, 0, 7); c.stroke();
  if (hair !== "none" && hair !== "bob") {
    c.fillStyle = hair === "grey" ? "#a9aab4" : hc; c.lineWidth = 8 * S; c.beginPath(); c.arc(hx, hy, hr - 4 * S, Math.PI * 1.04, Math.PI * 1.96);
    if (hair === "pony") c.quadraticCurveTo(hx + hr * 0.2, hy - hr * 0.62, hx - hr * 0.95, hy - hr * 0.22); else if (hair === "swept") c.quadraticCurveTo(hx + hr * 0.35, hy - hr * 0.7, hx - hr * 0.95, hy - hr * 0.18); else c.quadraticCurveTo(hx, hy - hr * 0.3, hx - hr * 0.95, hy - hr * 0.3);
    c.fill(); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.25)"; c.lineWidth = 4 * S; c.beginPath(); c.arc(hx, hy, hr * 0.78, Math.PI * 1.2, Math.PI * 1.45); c.stroke(); c.strokeStyle = INK;
  }
  if (hair === "bob") { c.fillStyle = hc; c.lineWidth = 7 * S; c.beginPath(); c.arc(hx, hy - hr * 0.1, hr * 0.85, Math.PI * 1.03, Math.PI * 1.97); c.quadraticCurveTo(hx, hy - hr * 0.4, hx - hr * 0.82, hy - hr * 0.1); c.fill(); }
  // face
  c.lineWidth = 6 * S; c.strokeStyle = INK; const m = p.mood ?? "smile";
  const blink = (p.t % 100) > 96, eyeY = hy + hr * 0.03, ex0 = hx - hr * 0.38, ex1 = hx + hr * 0.38;
  const dartX = (nerv ? Math.sin(p.t * 0.33) * 6 * S * nerv : 0) + (p.lookX ?? 0) * 7 * S;
  const eye = (ex: number) => {
    if (m === "grin" || m === "laugh") { c.beginPath(); c.arc(ex, eyeY + 9 * S, 16 * S, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); return; }
    if (blink || (m === "wink" && ex > hx)) { c.beginPath(); if (m === "wink") { c.moveTo(ex - 16 * S, eyeY + 2 * S); c.quadraticCurveTo(ex, eyeY - 10 * S, ex + 16 * S, eyeY + 2 * S); } else { c.moveTo(ex - 14 * S, eyeY); c.lineTo(ex + 14 * S, eyeY); } c.stroke(); return; }
    const r = m === "shock" ? 23 * S : 14.5 * S; c.fillStyle = "#fff"; c.beginPath(); c.arc(ex, eyeY, r, 0, 7); c.fill(); c.stroke();
    if (m === "sly") { c.fillStyle = INK; c.beginPath(); c.arc(ex + dartX + 4 * S, eyeY + 3, 6 * S, 0, 7); c.fill(); c.fillStyle = look.skin; c.beginPath(); c.arc(ex, eyeY, r + 3 * S, Math.PI, 0); c.closePath(); c.fill(); c.beginPath(); c.moveTo(ex - r - 3 * S, eyeY); c.lineTo(ex + r + 3 * S, eyeY); c.stroke(); return; }
    c.fillStyle = INK; c.beginPath(); c.arc(ex + dartX, eyeY + 1, m === "shock" ? 4.5 * S : 5.8 * S, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(ex + dartX - 1.5 * S, eyeY - 1.5 * S, 1.6 * S, 0, 7); c.fill();
  };
  eye(ex0); eye(ex1);
  c.lineWidth = 6 * S; c.strokeStyle = INK; c.beginPath();
  if (m === "angry") { c.moveTo(ex0 - 20 * S, eyeY - 32 * S); c.lineTo(ex0 + 16 * S, eyeY - 17 * S); c.moveTo(ex1 + 20 * S, eyeY - 32 * S); c.lineTo(ex1 - 16 * S, eyeY - 17 * S); }
  else if (m === "worry" || m === "gulp") { const tw = nerv ? Math.sin(p.t * 0.7) * 3 * S : 0; c.moveTo(ex0 - 16 * S, eyeY - 16 * S + tw); c.lineTo(ex0 + 16 * S, eyeY - 32 * S); c.moveTo(ex1 + 16 * S, eyeY - 16 * S - tw); c.lineTo(ex1 - 16 * S, eyeY - 32 * S); }
  else if (m === "shock") { c.moveTo(ex0 - 16 * S, eyeY - 40 * S); c.lineTo(ex0 + 16 * S, eyeY - 40 * S); c.moveTo(ex1 - 16 * S, eyeY - 40 * S); c.lineTo(ex1 + 16 * S, eyeY - 40 * S); }
  else if (m === "sly") { c.moveTo(ex0 - 16 * S, eyeY - 22 * S); c.lineTo(ex0 + 16 * S, eyeY - 20 * S); c.moveTo(ex1 - 16 * S, eyeY - 30 * S); c.quadraticCurveTo(ex1, eyeY - 44 * S, ex1 + 18 * S, eyeY - 34 * S); }
  else if (m === "sad") { c.moveTo(ex0 - 16 * S, eyeY - 18 * S); c.lineTo(ex0 + 16 * S, eyeY - 28 * S); c.moveTo(ex1 + 16 * S, eyeY - 18 * S); c.lineTo(ex1 - 16 * S, eyeY - 28 * S); }
  else if (m === "deadpan") { c.moveTo(ex0 - 16 * S, eyeY - 26 * S); c.lineTo(ex0 + 16 * S, eyeY - 22 * S); c.moveTo(ex1 - 16 * S, eyeY - 22 * S); c.lineTo(ex1 + 16 * S, eyeY - 26 * S); }
  c.stroke();
  const my = hy + hr * 0.46; c.beginPath();
  if (m === "grin" || m === "laugh") { c.fillStyle = "#fff"; c.roundRect(hx - 34 * S, my - 12 * S, 68 * S, m === "laugh" ? 46 * S : 30 * S, 9 * S); c.fill(); c.stroke(); c.lineWidth = 3 * S; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(hx + i * 13 * S, my - 12 * S); c.lineTo(hx + i * 13 * S, my + 18 * S); c.stroke(); } }
  else if (m === "shock") { c.fillStyle = "#3a1020"; c.ellipse(hx, my + 8 * S, 13 * S, 21 * S, 0, 0, 7); c.fill(); c.stroke(); }
  else if (m === "worry" || m === "gulp") { const wob = nerv ? Math.sin(p.t * 1.9) * 3 * S : 0; c.moveTo(hx - 26 * S, my + 12 * S); c.quadraticCurveTo(hx, my - 6 * S + wob, hx + 26 * S, my + 12 * S); c.stroke(); }
  else if (m === "angry") { c.moveTo(hx - 26 * S, my + 14 * S); c.quadraticCurveTo(hx, my - 8 * S, hx + 26 * S, my + 14 * S); c.stroke(); }
  else if (m === "deadpan") { c.moveTo(hx - 20 * S, my + 4 * S); c.lineTo(hx + 20 * S, my + 4 * S); c.stroke(); }
  else if (m === "sly" || m === "wink") { c.moveTo(hx - 22 * S, my - 2 * S); c.quadraticCurveTo(hx + 4 * S, my + 14 * S, hx + 28 * S, my - 8 * S); c.stroke(); }
  else if (m === "sad") { c.moveTo(hx - 22 * S, my + 14 * S); c.quadraticCurveTo(hx, my - 2 * S, hx + 22 * S, my + 14 * S); c.stroke(); }
  else { c.arc(hx, my - 14 * S, 30 * S, 0.35, Math.PI - 0.35); c.stroke(); }
  if (look.glasses) { c.lineWidth = 6 * S; c.fillStyle = "rgba(190,225,255,.28)"; for (const ex of [ex0, ex1]) { c.beginPath(); c.arc(ex, eyeY, 28 * S, 0, 7); c.fill(); c.stroke(); } c.beginPath(); c.moveTo(ex0 + 28 * S, eyeY); c.lineTo(ex1 - 28 * S, eyeY); c.stroke(); }
  // sweat: drops sliding down the face + flung drops
  const sw = p.sweat ?? 0;
  if (sw > 0) {
    c.fillStyle = "#9bdcff"; c.strokeStyle = "#3f8fc4"; c.lineWidth = 3 * S;
    for (let k = 0; k < 3; k++) {
      const u = ((p.t * 0.035 + k / 3) % 1), x = hx + hr * (0.7 + 0.1 * k) * (k % 2 ? -1 : 1), y = hy - hr * 0.6 + u * hr * 1.4, r = (1 - u * 0.5) * 11 * S * sw;
      c.beginPath(); c.moveTo(x, y - r * 1.6); c.quadraticCurveTo(x + r, y, x, y + r * 0.6); c.quadraticCurveTo(x - r, y, x, y - r * 1.6); c.fill(); c.stroke();
    }
    if (sw > 0.6) for (let k = 0; k < 2; k++) { const u = ((p.t * 0.06 + k * 0.5) % 1), dir = k ? -1 : 1, x = hx + dir * (hr + u * 70 * S), y = hy - hr * 0.5 - Math.sin(u * Math.PI) * 40 * S + u * u * 60 * S; c.globalAlpha = 1 - u; c.beginPath(); c.arc(x, y, 6 * S, 0, 7); c.fill(); c.globalAlpha = 1; }
  }
  if (look.hat) { c.fillStyle = look.hat; c.lineWidth = 8 * S; c.beginPath(); c.ellipse(hx, hy - hr * 0.8, hr * 0.95, hr * 0.28, 0, Math.PI, 0); c.fill(); c.stroke(); }
  // v6 accessories: mustache, monocle, officer peaked cap, ushanka with goggles
  if (look.band) { c.save(); c.beginPath(); c.arc(hx, hy, hr, 0, 7); c.clip(); c.fillStyle = look.band; c.fillRect(hx - hr, hy - hr * 0.62, hr * 2, hr * 0.3); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(hx - hr, hy - hr * 0.6, hr * 2, hr * 0.06); c.restore(); c.lineWidth = 6 * S; c.beginPath(); c.moveTo(hx - hr * 0.95, hy - hr * 0.62); c.quadraticCurveTo(hx, hy - hr * 0.7, hx + hr * 0.95, hy - hr * 0.62); c.moveTo(hx - hr * 0.98, hy - hr * 0.32); c.quadraticCurveTo(hx, hy - hr * 0.4, hx + hr * 0.98, hy - hr * 0.32); c.stroke(); }
  if (look.mustache && look.smallStache) { c.fillStyle = look.mustache; c.lineWidth = 4 * S; const mY = hy + hr * 0.3; c.beginPath(); c.roundRect(hx - 18 * S, mY - 6 * S, 36 * S, 11 * S, 5 * S); c.fill(); c.stroke(); }
  else if (look.mustache) { c.fillStyle = look.mustache; c.lineWidth = 5 * S; c.beginPath(); const mY = hy + hr * 0.36; c.moveTo(hx, mY - 6 * S); c.quadraticCurveTo(hx - 30 * S, mY - 16 * S, hx - 58 * S, mY + 6 * S); c.quadraticCurveTo(hx - 30 * S, mY + 8 * S, hx, mY + 4 * S); c.quadraticCurveTo(hx + 30 * S, mY + 8 * S, hx + 58 * S, mY + 6 * S); c.quadraticCurveTo(hx + 30 * S, mY - 16 * S, hx, mY - 6 * S); c.fill(); c.stroke(); }
  if (look.monocle) { c.lineWidth = 6 * S; c.strokeStyle = "#c9a227"; c.fillStyle = "rgba(200,235,255,.3)"; c.beginPath(); c.arc(ex1, eyeY, 27 * S, 0, 7); c.fill(); c.stroke(); c.lineWidth = 3 * S; c.beginPath(); c.moveTo(ex1 + 20 * S, eyeY + 20 * S); c.quadraticCurveTo(ex1 + 40 * S, eyeY + 80 * S, ex1 + 10 * S, eyeY + 130 * S); c.stroke(); c.strokeStyle = INK; }
  if (look.beard) { c.fillStyle = look.beard; c.lineWidth = 6 * S; c.beginPath(); c.moveTo(hx - hr * 0.78, hy + hr * 0.15); c.quadraticCurveTo(hx - hr * 0.7, hy + hr * 1.25, hx, hy + hr * 1.35); c.quadraticCurveTo(hx + hr * 0.7, hy + hr * 1.25, hx + hr * 0.78, hy + hr * 0.15); c.quadraticCurveTo(hx + hr * 0.4, hy + hr * 0.75, hx, hy + hr * 0.72); c.quadraticCurveTo(hx - hr * 0.4, hy + hr * 0.75, hx - hr * 0.78, hy + hr * 0.15); c.fill(); c.stroke(); c.fillStyle = "#3a1020"; c.beginPath(); c.ellipse(hx, hy + hr * 0.55, 16 * S, 7 * S, 0, 0, 7); c.fill(); }
  const cc = look.capColor ?? "#55606a";
  if (look.cap === "spartan") { c.lineWidth = 7 * S;
    c.fillStyle = "#d63a2a"; c.beginPath(); c.moveTo(hx - hr * 1.15, hy - hr * 0.75); c.quadraticCurveTo(hx - hr * 0.6, hy - hr * 1.85, hx + hr * 0.2, hy - hr * 1.75); c.quadraticCurveTo(hx + hr * 1.0, hy - hr * 1.6, hx + hr * 1.2, hy - hr * 0.9); c.quadraticCurveTo(hx, hy - hr * 1.25, hx - hr * 1.15, hy - hr * 0.75); c.fill(); c.stroke();
    c.strokeStyle = "rgba(120,10,10,.6)"; c.lineWidth = 3 * S; for (let k = -4; k <= 4; k++) { c.beginPath(); c.moveTo(hx + k * hr * 0.2, hy - hr * 1.2); c.lineTo(hx + k * hr * 0.24, hy - hr * 1.62); c.stroke(); } c.strokeStyle = INK; c.lineWidth = 7 * S;
    c.fillStyle = cc === "#55606a" ? "#d9a441" : cc; c.beginPath(); c.arc(hx, hy - hr * 0.05, hr * 1.02, Math.PI * 1.02, Math.PI * 1.98); c.lineTo(hx + hr * 1.0, hy + hr * 0.45); c.lineTo(hx + hr * 0.62, hy + hr * 0.5); c.lineTo(hx + hr * 0.6, hy - hr * 0.3); c.lineTo(hx - hr * 0.6, hy - hr * 0.3); c.lineTo(hx - hr * 0.62, hy + hr * 0.5); c.lineTo(hx - hr * 1.0, hy + hr * 0.45); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "rgba(255,240,180,.5)"; c.beginPath(); c.ellipse(hx - hr * 0.45, hy - hr * 0.7, hr * 0.25, hr * 0.1, -0.4, 0, 7); c.fill(); }
  if (look.cap === "laurel") { c.fillStyle = "#3f9a3a"; c.lineWidth = 3 * S; for (let k = 0; k < 9; k++) { const a = Math.PI * (1.08 + k * 0.105); for (const sd of [-1, 1]) { const x = hx + Math.cos(a) * hr * 0.98, y = hy - hr * 0.1 + Math.sin(a) * hr * 0.98; c.beginPath(); c.ellipse(x + sd * 6 * S, y - 6 * S, 16 * S, 7 * S, a + sd * 0.6, 0, 7); c.fill(); c.stroke(); } } }
  if (look.cap === "hardhat") { c.lineWidth = 7 * S; c.fillStyle = cc === "#55606a" ? "#ffc928" : cc; c.beginPath(); c.arc(hx, hy - hr * 0.42, hr * 0.92, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.ellipse(hx, hy - hr * 0.42, hr * 1.15, hr * 0.14, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = "#3a3f46"; c.beginPath(); c.rect(hx - 16 * S, hy - hr * 1.05, 32 * S, 26 * S); c.fill(); c.stroke(); c.fillStyle = "#fff6b0"; c.beginPath(); c.arc(hx, hy - hr * 1.05 + 13 * S, 9 * S, 0, 7); c.fill(); }
  if (look.cap === "peaked") { c.lineWidth = 7 * S;
    c.fillStyle = cc; c.beginPath(); c.moveTo(hx - hr * 0.86, hy - hr * 0.62); c.quadraticCurveTo(hx - hr * 1.05, hy - hr * 1.32, hx - hr * 0.2, hy - hr * 1.42); c.quadraticCurveTo(hx + hr * 0.9, hy - hr * 1.5, hx + hr * 1.12, hy - hr * 1.08); c.lineTo(hx + hr * 0.86, hy - hr * 0.62); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#2a2f35"; c.beginPath(); c.rect(hx - hr * 0.88, hy - hr * 0.78, hr * 1.76, hr * 0.2); c.fill(); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.moveTo(hx - hr * 0.9, hy - hr * 0.6); c.quadraticCurveTo(hx, hy - hr * 0.42, hx + hr * 0.95, hy - hr * 0.6); c.lineTo(hx + hr * 0.9, hy - hr * 0.68); c.lineTo(hx - hr * 0.9, hy - hr * 0.68); c.fill();
    c.fillStyle = "#e6e6ea"; c.beginPath(); c.arc(hx, hy - hr * 0.98, 11 * S, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#c9c9d2"; c.beginPath(); c.moveTo(hx - 34 * S, hy - hr * 1.18); c.lineTo(hx, hy - hr * 1.1); c.lineTo(hx + 34 * S, hy - hr * 1.18); c.lineTo(hx, hy - hr * 1.24); c.closePath(); c.fill(); c.stroke(); }
  if (look.cap === "ushanka") { c.lineWidth = 7 * S; c.fillStyle = look.capColor ?? "#6b4a2a";
    for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(hx + sd * hr * 0.92, hy - hr * 0.05, hr * 0.22, hr * 0.45, sd * 0.15, 0, 7); c.fill(); c.stroke(); }
    c.beginPath(); c.arc(hx, hy - hr * 0.45, hr * 1.0, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#8a6a42"; c.beginPath(); c.roundRect(hx - hr * 1.02, hy - hr * 0.72, hr * 2.04, hr * 0.32, 14 * S); c.fill(); c.stroke();
    c.fillStyle = "#e53e3e"; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 7 * S : 16 * S; c.lineTo(hx + Math.cos(a) * r, hy - hr * 0.56 + Math.sin(a) * r); } c.closePath(); c.fill(); c.lineWidth = 3 * S; c.stroke(); c.lineWidth = 7 * S;
    for (const sd of [-1, 1]) { c.fillStyle = "#3a3f46"; c.beginPath(); c.arc(hx + sd * hr * 0.4, hy - hr * 0.98, hr * 0.22, 0, 7); c.fill(); c.stroke(); c.fillStyle = "rgba(160,220,255,.85)"; c.beginPath(); c.arc(hx + sd * hr * 0.4, hy - hr * 0.98, hr * 0.13, 0, 7); c.fill(); }
    c.beginPath(); c.moveTo(hx - hr * 0.18, hy - hr * 0.98); c.lineTo(hx + hr * 0.18, hy - hr * 0.98); c.stroke(); }
  c.restore();
}
