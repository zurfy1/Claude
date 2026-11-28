// "How do gyms work?" — 9:16, 30 fps, 49.6 s. User script; flat doodle puppets in a sunlit toy-3D gym.
// S1 storefront | S2 equipment pops in | S3 the three-hour guy enters | S4 every day, 3 hrs, $10 | S5 stamping card tower
// S6 6,000 members vs capacity | S7 sly owner | S8 birthday-party thought bubble | S9 January 1 rush | S10 parking lot
// S11 treadmills full | S12 curling in the squat rack | S13 so you wait | S14 spring: empty, still paying | S15 join for $1
// S16 quitting is hard | S17 $25 premium + massage chairs | S18 mirrors, smoothie bar, still curling | S19 congratulations
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, Easing, Audio, staticFile, interpolate } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Box, Ball, CanvasPlane, Surface, INK } from "../style/toon";
import { Look, Pose } from "../style/puppet";
import { Person, Lights, Grade, seg, lerp, clamp, V3 } from "../style/kit";
import { Glow, Dust } from "../style/props";
import { Cam, Key, FaceGroup, hand, Mug } from "../style/extra";
import { Calendar } from "../style/kit";
import {
  GymInterior, Storefront, Dumbbell, Barbell, WaterJug, Clipboard, Label, PriceTag, Confetti, CoinRain, Coin, MemberCard, Register, Phone, Finger,
  Mailbox, Scroll, CancelForm, MassageChair, Car, Asphalt, SkyClouds, Tree2, popK, puppetSprite, rnd, txt,
} from "../style/gym";
import words from "../../public/words.json";
import SCRIPT from "../../public/script.json";

const FPS = 30, LEAD = 6, TAIL = 8, WALK = 3.4;
type Ctx = { t: number; f: number };
type Trans = "ghost" | "zoom" | "flash" | "whip";
type P = Omit<Pose, "t">;

/* ---------- cast ---------- */
const OWN: Look = { skin: "#fbe3c8", body: "#14b8a6", outfit: "polo", shirt: "#12a394", hair: "pony", hairColor: "#7a4a26", hairTie: "#e5233a", whistle: true, badge: "#e5233a", shoe: "#271925" };
const GUY: Look = { skin: "#f1c9a5", body: "#a3a8b3", outfit: "tank", build: "buff", band: "#e5233a", mustache: "#271925", smallStache: true, hair: "short", hairColor: "#3b2412", shoe: "#271925" };
const NEW: Look[] = [
  { skin: "#f6d2b0", body: "#ff5fa8", outfit: "shirt", hair: "bob", hairColor: "#3b2412", tag: "#e5233a", shoe: "#ffffff" },
  { skin: "#c98e62", body: "#ffc928", outfit: "hoodie", hair: "short", hairColor: "#1b1b2a", tag: "#e5233a", shoe: "#ffffff" },
  { skin: "#e8b98f", body: "#2f8cff", outfit: "shirt", hair: "swept", hairColor: "#c0782a", tag: "#e5233a", shoe: "#ffffff" },
  { skin: "#8a5a3c", body: "#2fd46a", outfit: "shirt", hair: "bob", hairColor: "#111111", tag: "#e5233a", shoe: "#ffffff" },
  { skin: "#f1c9a5", body: "#ff8a1c", outfit: "hoodie", hair: "short", hairColor: "#7a4a26", tag: "#e5233a", shoe: "#ffffff", glasses: true },
  { skin: "#e0b48c", body: "#7a54d6", outfit: "shirt", hair: "swept", hairColor: "#2a1a12", tag: "#e5233a", shoe: "#ffffff" },
];

/* ---------- scene wrapper (same grammar as earlier videos) ---------- */
const Scene: React.FC<{ start: number; end: number; first?: boolean; trans?: Trans; bg: string; children: (c: Ctx) => React.ReactNode }> = ({ start, end, first, trans = "ghost", bg, children }) => {
  const from = Math.round(start * FPS) - (first ? 0 : LEAD), dur = Math.round(end * FPS) - from + TAIL;
  return <Sequence from={from} durationInFrames={dur} layout="none"><Inner from={from} first={first} trans={trans} bg={bg} children={children} /></Sequence>;
};
const Inner: React.FC<{ from: number; first?: boolean; trans: Trans; bg: string; children: (c: Ctx) => React.ReactNode }> = ({ from, first, trans, bg, children }) => {
  const f = useCurrentFrame(), t = (f + from) / FPS;
  const k = first ? 1 : clamp(f / (LEAD + 2)), ke = Easing.out(Easing.cubic)(k);
  const sc = !first && trans === "zoom" ? lerp(1.35, 1, ke) : 1;
  const tx = !first && trans === "whip" ? (1 - ke) * 720 : 0, blur = !first && trans === "whip" ? (1 - ke) * 14 : 0;
  return (
    <AbsoluteFill style={{ opacity: first || trans === "flash" || trans === "whip" ? 1 : k, transform: `translateX(${tx}px) scale(${sc})`, background: bg, filter: `saturate(1.22) contrast(1.06) brightness(1.03)${blur > 0.2 ? ` blur(${blur.toFixed(1)}px)` : ""}` }}>
      <ThreeCanvas width={720} height={1280} camera={{ fov: 56, position: [0, 2, 8], near: 0.1, far: 300 }} gl={{ antialias: true }}>
        <color attach="background" args={[bg]} />{children({ t, f })}
      </ThreeCanvas>
      {!first && trans === "flash" ? <AbsoluteFill style={{ background: "#fff", opacity: 1 - clamp(f / 7) }} /> : null}
    </AbsoluteFill>
  );
};

/* ---------- helpers ---------- */
const backK = (t: number, t0: number, d = 0.34) => clamp(popK(t, t0, d), 0, 1.3);
const Gym: React.FC<{ t: number } & Partial<React.ComponentProps<typeof GymInterior>>> = (p) => (<><Lights warm="#fff0d0" /><GymInterior {...p} /><Dust t={p.t} area={[10, 6, 5]} color="rgba(255,240,200,.75)" /></>);
const Outside: React.FC<{ t: number }> = ({ t }) => (<>
  <Lights warm="#fff2d8" />
  <Surface p={[0, -0.01, -10]} s={[160, 120]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#8cc85a" b="#84c052" unit={4} />
  <SkyClouds t={t} z={-55} y={18} />
  {[-14, -11, 11, 14.5].map((x, i) => <Tree2 key={x} p={[x, 0, -8 - i % 2 * 2]} s={1.3} />)}
  <Glow p={[-22, 26, -60]} r={12} color="rgba(255,244,190,1)" o={0.75} />
</>);
// owner standing behind the front desk (desk at x 4.2, z -3.8)
const DESK_P: V3 = [4.2, 0, -4.75];
const curl = (t: number, ph = 0) => 0.5 - 0.5 * Math.cos(t * 6 + ph);

/* ---------- S1 0 – 1.22 storefront ---------- */
const K1: Key[] = [{ t: 0, pos: [0.6, 2.8, 9.0], look: [0.9, 2.6, -5], fov: 58 }, { t: 1.5, pos: [1.2, 2.3, 3.8], look: [1.2, 1.9, -4], fov: 54 }];
const S1 = ({ t, f }: Ctx) => (<>
  <Cam t={t} keys={K1} />
  <Outside t={t} /><Box p={[0, 0.02, 7]} s={[60, 0.04, 7]} color="#4a4f5c" line={1} />
  {[-12, -6, 0, 6, 12].map((x) => <Box key={x} p={[x, 0.06, 7]} s={[2.4, 0.02, 0.25]} color="#f2f2f2" line={0} />)}
  <Storefront p={[0, 0, -6]} t={t} />
  <Person p={[1.2, 0.12, -3.4]} sy={0.12} h={3.0} look={OWN} f={f} pose={{ mood: "grin", armR: [0.3 + 0.06 * Math.sin(t * 13), 0.95], armRK: 1, armL: [-0.22, 0.45], armLK: 1 }} />
  <FaceGroup p={[1.2, 0.12, -3.4]}><Clipboard p={hand(3.0, [-0.22, 0.45], 0, false, 0.12)} rot={[0, 0, 0.3]} /></FaceGroup>
</>);

/* ---------- S2 1.22 – 4.14 fill it with weights ---------- */
const EQ = [1.73, 2.0, 2.12, 2.24, 2.36, 2.77, 3.02, 3.2, 3.35, 3.5];
const K2: Key[] = [{ t: 1.1, pos: [-7.2, 3.8, 4.4], look: [-7.4, 1.2, -5], fov: 62 }, { t: 2.55, pos: [-6.0, 3.8, 5.0], look: [-5.8, 1.2, -5], fov: 62 }, { t: 3.4, pos: [-1.6, 3.7, 6.6], look: [-0.6, 1.3, -3], fov: 62 }, { t: 4.3, pos: [2.0, 3.6, 7.0], look: [1.2, 1.4, -2.5], fov: 60 }];
const S2 = ({ t, f }: Ctx) => {
  const up = seg(t, 1.3, 1.6), gym = backK(t, 3.64);
  return (<>
    <Cam t={t} keys={K2} />
    <Gym t={t} equip={EQ} />
    <Person p={[lerp(-5.4, 0.6, seg(t, 2.6, 3.5, Easing.inOut(Easing.quad))), 0, -1.2]} h={3.0} look={OWN} f={f} pose={{ mood: t > 3.6 ? "laugh" : "grin", walk: lerp(-5.4, 0.6, seg(t, 2.6, 3.5, Easing.inOut(Easing.quad))) * WALK, speed: t > 2.6 && t < 3.5 ? 0.7 : 0, arms: "up", armK: up * (t > 2.6 && t < 3.5 ? 0.3 : 0.85), squash: t > 3.64 && t < 3.9 ? -0.06 : 0 }} />
    <Label p={[0.6, 4.9, -1.2]} s={[3.2, 1.3]} text="GYM!" color="#14b8a6" k={gym} />
    <Confetti t={t} t0={3.64} o={[0.6, 4.2, -1.2]} n={36} r={3.5} />
  </>);
};

/* ---------- S3 4.14 – 5.23 the three-hour guy ---------- */
const K3: Key[] = [{ t: 4.0, pos: [0.9, 2.6, 2.6], look: [0, 2.5, -9], fov: 46 }, { t: 5.5, pos: [0.5, 2.9, -0.4], look: [0, 2.9, -7], fov: 44 }];
const S3 = ({ t, f }: Ctx) => {
  const op = seg(t, 4.12, 4.4, Easing.inOut(Easing.cubic)), wk = Math.max(0, t - 4.7), z = -9.8 + wk * 4.6, moving = wk > 0;
  const crack = t < 4.5, jit = crack ? Math.sin(t * 40) * 0.015 : 0;
  return (<>
    <Cam t={t} keys={K3} />
    <Gym t={t} doorOpen={op} />
    <Glow p={[0, 2.6, -10.6]} r={5.5} color="rgba(255,248,215,1)" o={0.9} />
    <Person p={[0, 0, z]} h={3.4} look={GUY} f={f} pose={{ mood: "sly", walk: wk * 4.6 * WALK * 0.8, speed: moving ? 0.55 : 0, armR: crack ? [0.06 + jit, 0.52] : moving ? undefined : [0.34, 0.5], armRK: 1, armL: crack ? [-0.06 - jit, 0.52] : moving ? undefined : [-0.34, 0.5], armLK: 1, tilt: moving ? Math.sin(wk * 9) * 0.05 : 0 }} />
    <FaceGroup p={[0, 0, z]}><WaterJug p={moving ? [-0.55 * 3.4 * 0.5, 0.33 * 3.4, 0.2] : [1.1, 0.35, 0.3]} s={1.1} /></FaceGroup>
  </>);
};

/* ---------- S4 5.23 – 8.90 every day, three hours, ten dollars ---------- */
const K4: Key[] = [{ t: 5.1, pos: [-2.2, 1.9, 8.0], look: [-2.9, 3.2, -6], fov: 58 }, { t: 9.0, pos: [-2.5, 1.9, 6.4], look: [-2.9, 3.3, -6], fov: 56 }];
const S4 = ({ t, f }: Ctx) => {
  const P: V3 = [-2.9, 0, -2.6], h = 3.4, y = 0.6 + 0.44 * (0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 1.2)), top = y > 0.95;
  const day = Math.round(lerp(1, 365, seg(t, 5.3, 6.2, Easing.in(Easing.quad))));
  return (<>
    <Cam t={t} keys={K4} />
    <Gym t={t} clockSpeed={28} />
    <Person p={P} h={h} look={GUY} f={f} pose={{ mood: top ? "grin" : "sly", armR: [0.3, y], armRK: 1, armL: [-0.3, y], armLK: 1, squash: top ? 0.03 : -0.02, sweat: 0.2 }} />
    <FaceGroup p={P}><Barbell p={[0, y * h * 1.0, 0.15]} w={3.3} /></FaceGroup>
    <WaterJug p={[-1.3, 0.35, -2.0]} s={1.1} />
    <Label p={[-2.4, 6.3, -3.4]} s={[2.6, 1.0]} text={`DAY ${day}`} color="#2f8cff" k={backK(t, 5.3)} />
    <Label p={[-4.5, 5.2, -3.0]} s={[2.2, 0.95]} text="3 HRS" color="#ff8a1c" k={backK(t, 6.4)} />
    <PriceTag p={[-1.6, 3.9, -1.4]} text="$10" k={backK(t, 7.93)} s={1.05} />
  </>);
};

/* ---------- S5 8.90 – 11.62 sell way more memberships ---------- */
const K5: Key[] = [{ t: 8.8, pos: [2.0, 2.6, 4.2], look: [4.4, 1.6, -4], fov: 56 }, { t: 10.2, pos: [2.1, 3.0, 4.6], look: [4.8, 2.9, -4], fov: 56 }, { t: 11.9, pos: [2.3, 4.2, 5.6], look: [5.2, 6.2, -4], fov: 58 }];
const S5 = ({ t, f }: Ctx) => {
  const hit = Math.abs(Math.sin((t - 8.9) * Math.PI * 3.2)), hy = 0.37 + 0.15 * hit;
  const H = 0.08 + 7.6 * seg(t, 9.05, 11.4, Easing.in(Easing.quad)), sway = Math.sin(t * 3) * 0.018 * H / 7;
  return (<>
    <Cam t={t} keys={K5} />
    <Gym t={t} />
    <Person p={DESK_P} h={3.0} look={OWN} f={f} pose={{ mood: "grin", armR: [0.24, hy], armRK: 1, armL: [-0.2, 0.37], armLK: 1 }} />
    <FaceGroup p={DESK_P}><group position={hand(3.0, [0.24, hy], 0, false, 0.2)}><Box p={[0, 0.25, 0]} s={[0.1, 0.4, 0.1]} color="#8a5a32" line={1} /><Box p={[0, 0.0, 0]} s={[0.34, 0.12, 0.26]} color="#e5233a" line={2} /></group></FaceGroup>
    <MemberCard p={[4.95, 1.11, -3.6]} rot={[-Math.PI / 2, 0, 0.1]} s={0.5} />
    <group position={[5.55, 1.09, -3.75]} rotation={[0, 0, sway]}>
      <Box p={[0, H / 2, 0]} s={[0.85, H, 0.55]} color="#f6f6f2" line={2} />
      {Array.from({ length: Math.floor(H / 0.3) }, (_, i) => <Box key={i} p={[0, 0.15 + i * 0.3, 0.28]} s={[0.85, 0.06, 0.02]} color={i % 3 ? "#14b8a6" : "#e5233a"} line={0.5} />)}
      <MemberCard p={[0, H + 0.03, 0]} rot={[-Math.PI / 2, 0, 0.2]} s={0.55} />
    </group>
  </>);
};

/* ---------- S6 11.62 – 14.49 six thousand people, room for a few hundred ---------- */
const K6: Key[] = [{ t: 11.5, pos: [0, 20, 13], look: [0, 0, -3], fov: 58 }, { t: 12.8, pos: [0, 23, 15], look: [0, 0, -3], fov: 58 }, { t: 14.7, pos: [0, 52, 30], look: [0, 0, -4], fov: 58 }];
const Crowd: React.FC<{ k: number }> = ({ k }) => (
  <CanvasPlane p={[0, 0.04, -2]} rot={[-Math.PI / 2, 0, 0]} s={[110, 110]} px={[880, 880]} draw={(c, W, H) => {
    c.clearRect(0, 0, W, H); const n = Math.floor(2600 * k), cols = ["#ff5fa8", "#ffc928", "#2f8cff", "#2fd46a", "#ff8a1c", "#7a54d6", "#e5233a", "#14b8a6"];
    const hole = 30 / 110 * W;
    for (let i = 0; i < n; i++) { const a = rnd(i) * Math.PI * 2, r = hole * 0.62 + Math.sqrt(rnd(i + 11)) * W * 0.36; const x = W / 2 + Math.cos(a) * r, y = H / 2 + Math.sin(a) * r * 0.95; if (Math.abs(x - W / 2) < hole / 2 && Math.abs(y - H / 2) < hole / 2) continue; c.fillStyle = cols[i % 8]; c.beginPath(); c.arc(x, y, 4.2, 0, 7); c.fill(); c.fillStyle = "#fbe3c8"; c.beginPath(); c.arc(x, y - 2, 2.2, 0, 7); c.fill(); }
  }} />
);
const S6 = ({ t, f }: Ctx) => {
  const n = Math.round(6000 * seg(t, 11.62, 12.6, Easing.out(Easing.quad))), crowd = seg(t, 11.7, 12.9);
  return (<>
    <Cam t={t} keys={K6} />
    <Lights warm="#fff0d0" />
    <Surface p={[0, -0.02, -2]} s={[200, 200]} rot={[-Math.PI / 2, 0, 0]} kind="tile" a="#c9ccd4" b="#bfc2ca" unit={4} />
    <GymInterior t={t} />
    {[[-13, 4.5, -2, 0.5, 9, 26], [13, 4.5, -2, 0.5, 9, 26], [0, 4.5, -8.2, 26.5, 9, 0.5]].map(([x, y, z, w, hh, d], i) => <Box key={i} p={[x, y, z]} s={[w, hh, d]} color="#93d9b9" line={3} />)}
    <Crowd k={crowd} />
    {[[-8, -1], [-3, 2], [2, -0.5], [6, 1.5], [9, -3], [-10, 3], [0, 4], [4, 4.5]].map(([x, z], i) => <Person key={i} p={[x, 0, z]} h={2.8} look={NEW[i % 6]} f={f + i * 9} pose={{ mood: "smile", walk: t * 6 + i, speed: 0.4 }} />)}
    <Label p={[0, 9.5, 1]} s={[10, 2.4]} text={`${n.toLocaleString("en-US")} MEMBERS`} color="#14b8a6" k={backK(t, 11.62) * (1 + seg(t, 12.8, 14.5) * 0.9)} face={false} rot={[-0.9, 0, 0]} />
    <Label p={[0, 9.5, 7.5]} s={[9, 2.0]} text="MAX CAPACITY: 300" color="#e5233a" k={backK(t, 13.6) * (1 + seg(t, 13.6, 14.5) * 0.7)} face={false} rot={[-0.9, 0, 0]} />
  </>);
};

/* ---------- S7 14.49 – 16.62 you're betting they never show up ---------- */
const K7: Key[] = [{ t: 14.3, pos: [3.5, 2.6, 3.4], look: [4.2, 1.9, -4.6], fov: 44 }, { t: 16.8, pos: [3.9, 2.6, 2.0], look: [4.2, 2.0, -4.6], fov: 42 }];
const S7 = ({ t, f }: Ctx) => {
  const tap = 0.37 + 0.035 * Math.abs(Math.sin(t * 9));
  return (<>
    <Cam t={t} keys={K7} />
    <Gym t={t} />
    <Person p={DESK_P} h={3.0} look={OWN} f={f} pose={{ mood: "sly", tilt: 0.08, armR: [0.2, tap], armRK: 1, armL: [-0.24, 0.37], armLK: 1, lookX: 0.6 }} />
    <Clipboard p={[4.75, 1.12, -3.55]} rot={[-Math.PI / 2 + 0.12, 0, -0.2]} s={1.2} />
    {t > 15.4 ? <Glow p={[3.5, 3.1, -4.2]} r={0.6} color="rgba(255,240,140,1)" o={0.8 * (1 - seg(t, 15.4, 16.0))} /> : null}
  </>);
};

/* ---------- S8 16.62 – 19.84 like your birthday party ---------- */
const K8: Key[] = [{ t: 16.4, pos: [3.0, 3.2, 6.8], look: [4.2, 3.5, -4.5], fov: 56 }, { t: 19.9, pos: [3.3, 3.4, 5.6], look: [4.2, 3.8, -4.5], fov: 54 }];
const S8 = ({ t, f }: Ctx) => {
  const bub = backK(t, 16.7, 0.4), pay = t > 18.85, sad = t > 17.3 && !pay;
  return (<>
    <Cam t={t} keys={K8} />
    <Gym t={t} />
    <Person p={DESK_P} h={3.0} look={OWN} f={f} pose={{ mood: pay ? "laugh" : sad ? "sad" : "deadpan", arms: pay ? "up" : undefined, armK: seg(t, 18.9, 19.15), armR: pay ? undefined : [0.18, 0.37], armRK: 1, armL: pay ? undefined : [-0.18, 0.37], armLK: 1, lookX: 0.4 }} />
    <Ball p={[4.6, 3.25, -4.2]} r={0.13 * bub} color="#ffffff" ink={0.04} /><Ball p={[4.85, 3.62, -4.2]} r={0.22 * bub} color="#ffffff" ink={0.05} />
    {bub > 0.01 ? <group position={[4.4, 5.6, -4.2]} scale={[bub, bub, bub]}><CanvasPlane p={[0, 0, 0]} s={[5.2, 3.9]} px={[640, 480]} face draw={(c, W, H) => {
      c.clearRect(0, 0, W, H);
      const blob = () => { c.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2, r = 1 + 0.07 * Math.cos(a * 9); const x = W / 2 + Math.cos(a) * W * 0.46 * r, y = H / 2 + Math.sin(a) * H * 0.44 * r; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); };
      c.fillStyle = "#ffffff"; blob(); c.fill(); c.save(); blob(); c.clip();
      c.fillStyle = "#ffd9ec"; c.fillRect(0, 0, W, H * 0.68); c.fillStyle = "#e8b88a"; c.fillRect(0, H * 0.68, W, H); // party room
      c.strokeStyle = "#ff8ac2"; c.lineWidth = 6; c.beginPath(); for (let x = 40; x < W; x += 60) { c.moveTo(x, 70); c.quadraticCurveTo(x + 30, 100, x + 60, 70); } c.stroke();
      ["#e5233a", "#2f8cff", "#ffc928", "#2fd46a"].forEach((col, i) => { const bx = 70 + i * 34, by = 150 - (i % 2) * 26 + Math.sin(t * 2 + i) * 4; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(bx, by + 30); c.lineTo(110, 300); c.stroke(); c.fillStyle = col; c.lineWidth = 4; c.beginPath(); c.ellipse(bx, by, 22, 28, 0, 0, 7); c.fill(); c.stroke(); });
      c.fillStyle = "#fffaf0"; c.strokeStyle = INK; c.lineWidth = 5; c.fillRect(150, 300, 340, 22); c.strokeRect(150, 300, 340, 22); c.fillRect(170, 322, 14, 80); c.fillRect(460, 322, 14, 80);
      c.fillStyle = "#ff8ac2"; c.fillRect(290, 250, 90, 50); c.strokeRect(290, 250, 90, 50); c.fillStyle = "#fff"; c.fillRect(290, 250, 90, 12); for (let k = 0; k < 4; k++) { c.fillStyle = "#ffc928"; c.fillRect(300 + k * 22, 232, 6, 18); c.fillStyle = "#ff8a1c"; c.beginPath(); c.ellipse(303 + k * 22, 226, 4, 7, 0, 0, 7); c.fill(); }
      [[520, 0], [560, 1]].forEach(([x]) => { c.fillStyle = "#7a54d6"; c.fillRect(x, 280, 40, 50); c.strokeRect(x, 280, 40, 50); c.fillRect(x, 330, 40, 12); c.strokeRect(x, 330, 40, 12); c.fillRect(x + 4, 342, 6, 50); c.fillRect(x + 30, 342, 6, 50); });
      const sp = puppetSprite("bub", OWN, { t: f, mood: pay ? "grin" : sad ? "sad" : "smile", hunch: sad ? 0.6 : 0, arms: pay ? "up" : undefined, armK: 1 });
      const dx = 190, dy = 160, dw = 150, dh = 225; c.drawImage(sp, dx, dy, dw, dh);
      const hx = dx + dw / 2, hy = dy + (0.47 * 384 - 0.1375 * 256) * dh / 384, hr = 70.4 * dh / 384; // party hat
      c.fillStyle = "#2f8cff"; c.lineWidth = 4; c.beginPath(); c.moveTo(hx - hr * 0.45, hy - hr * 0.8); c.lineTo(hx + 4, hy - hr * 2.0); c.lineTo(hx + hr * 0.45, hy - hr * 0.8); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#ffc928"; c.beginPath(); c.arc(hx + 4, hy - hr * 2.0, 7, 0, 7); c.fill(); c.stroke();
      if (sad) { c.fillStyle = "rgba(60,80,140,.18)"; c.fillRect(0, 0, W, H); }
      c.restore(); c.strokeStyle = INK; c.lineWidth = 9; blob(); c.stroke();
    }} /></group> : null}
    <CoinRain t={t} t0={18.85} area={[7, 2.6]} y0={9} z={-1.4} n={26} />
    {pay ? <Glow p={[4.2, 2.6, -3.8]} r={3} color="rgba(255,220,100,1)" o={0.35} /> : null}
  </>);
};

/* ---------- S9 19.84 – 22.06 every January, everybody shows up ---------- */
const CAL: V3 = [2.95, 4.6, -7.84];
const MONTHS = ["AUG", "SEP", "OCT", "NOV", "DEC"];
const K9: Key[] = [{ t: 19.7, pos: [2.9, 4.5, -2.6], look: [2.95, 4.45, -7.9], fov: 48 }, { t: 20.45, pos: [2.6, 4.3, -1.6], look: [2.6, 4.2, -7.9], fov: 50 }, { t: 21.3, pos: [1.4, 3.8, 5.0], look: [0.6, 2.4, -5.5], fov: 58 }, { t: 22.3, pos: [1.0, 3.8, 6.4], look: [0.4, 2.3, -5], fov: 60 }];
const FlipPage: React.FC<{ t: number; t0: number; month: string; at: V3 }> = ({ t, t0, month, at }) => {
  const u = (t - t0) / 0.45; if (u < 0 || u > 1) return null;
  void month; return <group position={[at[0] + u * 1.4, at[1] + 0.86 + u * 1.4, at[2] + 0.08 + u * 1.6]} rotation={[-u * 2.4, u * 0.8, u * 0.9]}><group position={[0, -0.86, 0]}><Box p={[0, 0, 0]} s={[1.5, 1.72, 0.02]} color="#fffaf0" line={2} /><Box p={[0, 0.66, 0.012]} s={[1.5, 0.4, 0.01]} color="#e23b3b" line={1} /></group></group>;
};
const S9 = ({ t, f }: Ctx) => {
  const jan = t >= 20.11, idx = Math.min(MONTHS.length - 1, Math.floor((t - 19.84) / 0.055)), op = seg(t, 20.55, 20.8);
  return (<>
    <Cam t={t} keys={K9} />
    <Gym t={t} doorOpen={op} />
    <Calendar p={CAL} month={jan ? "JAN" : MONTHS[Math.max(0, idx)]} day={jan ? "1" : String(28 - idx * 3)} s={1.5} mark={jan ? "NEW YOU!" : undefined} markK={seg(t, 20.2, 20.6)} />
    {MONTHS.map((m, i) => <FlipPage key={m} t={t} t0={19.84 + i * 0.055} month={m} at={CAL} />)}
    <Confetti t={t} t0={20.11} o={[2.95, 4.8, -7.2]} n={44} r={2.6} up={4} />
    {Array.from({ length: 9 }, (_, i) => { const st = 20.7 + i * 0.13, u = Math.max(0, t - st); if (t < st) return null; const tx = [-6.4, -4.5, 0.2, 2.0, -2.2, -3.4, -1.0, 1.2, -5.6][i], tz = i < 5 && i !== 4 ? -2.4 : -0.6, sx = (i % 3 - 1) * 0.7, sz = -10.2; const L = Math.hypot(tx - sx, tz - sz), d = Math.min(u * 5.2, L), k = d / L;
      return <Person key={i} p={[lerp(sx, tx, k), 0, lerp(sz, tz, k)]} h={2.9} look={NEW[i % 6]} f={f + i * 7} pose={{ mood: d < L ? "grin" : "laugh", walk: d * WALK, speed: d < L ? 0.7 : 0, flip: tx < sx, arms: d >= L ? "up" : undefined, armK: 0.8 }} />; })}
    <Person p={DESK_P} h={3.0} look={OWN} f={f} pose={{ mood: t > 20.7 ? "grin" : "smile", arms: t > 20.9 ? "up" : undefined, armK: 0.7 }} />
  </>);
};

/* ---------- S10 22.06 – 23.26 the parking lot's full ---------- */
const CARC = ["#e5233a", "#2f8cff", "#ffc928", "#2fd46a", "#ff8a1c", "#7a54d6", "#ff5fa8", "#14b8a6", "#f2f2f2", "#3a3f4c"];
const K10: Key[] = [{ t: 21.9, pos: [7.5, 9, 17], look: [0, 1, -5], fov: 56 }, { t: 23.4, pos: [2.8, 4.4, 6.8], look: [0.6, 1.2, -4], fov: 54 }];
const S10 = ({ t, f }: Ctx) => {
  const arr = seg(t, 22.2, 22.72, Easing.out(Easing.quad)), hitT = 22.72, sq = t > hitT ? Math.exp(-(t - hitT) * 4) * Math.cos((t - hitT) * 22) * 0.4 : 0;
  return (<>
    <Cam t={t} keys={K10} impacts={[[hitT, 0.03]]} />
    <Outside t={t} />
    <Storefront p={[0, 0, -14]} t={t} />
    <Asphalt p={[0, 0, -5]} s={[30, 14]} slots={14} slotW={2.05} />
    {Array.from({ length: 13 }, (_, i) => <Car key={"a" + i} p={[-12.3 + i * 2.05, 0, -9]} rotY={Math.PI} color={CARC[i % 10]} />)}
    {Array.from({ length: 13 }, (_, i) => { const x = -12.3 + i * 2.05; if (Math.abs(x - 0.0) < 0.5) return null; const near = Math.abs(x) < 2.2; return <Car key={"b" + i} p={[x + (near ? Math.sign(x) * Math.max(0, sq) * 0.2 : 0), 0, -3.4]} rotY={Math.PI} color={CARC[(i + 4) % 10]} sq={near ? Math.abs(sq) : 0} />; })}
    <Car p={[0, 0, lerp(9, -3.4, arr)]} rotY={Math.PI} color="#ffffff" sq={Math.abs(sq) * 0.7} />
    <Label p={[6.5, 4.6, -6]} s={[3.4, 1.3]} text="LOT FULL" color="#e5233a" k={backK(t, 22.85)} />
    {void f}
  </>);
};

/* ---------- treadmill runners (S11, S14) ---------- */
const TX = [-10.6, -8.6, -6.6, -4.6];
const Runner: React.FC<{ i: number; t: number; f: number; k?: number; tired?: boolean }> = ({ i, t, f, k = 1, tired }) => k <= 0.01 ? null : (
  <Person p={[TX[i], 0.34, -5.75]} sy={0.34} h={2.9 * k} look={NEW[i]} f={f + i * 5} pose={{ mood: tired ? "gulp" : i % 2 ? "worry" : "gulp", walk: t * (tired ? 7 : 11) + i, speed: tired ? 0.5 : 0.85, sweat: 1, nerv: tired ? 0.3 : 0,
    armR: [0.3 + 0.1 * Math.sin(t * 13 + i), 0.62 + 0.18 * Math.sin(t * 11 + i)], armRK: tired ? 0.3 : 1, armL: [-0.3 - 0.1 * Math.sin(t * 12 + i), 0.62 + 0.18 * Math.cos(t * 10 + i)], armLK: tired ? 0.3 : 1, hunch: tired ? 0.6 : 0 }} />
);
/* ---------- S11 23.26 – 24.39 the treadmills are full ---------- */
const K11: Key[] = [{ t: 23.1, pos: [-12.4, 3.3, 2.4], look: [-10.6, 1.6, -5.4], fov: 54 }, { t: 24.6, pos: [-4.8, 3.3, 2.4], look: [-4.6, 1.6, -5.4], fov: 54 }];
const S11 = ({ t, f }: Ctx) => (<>
  <Cam t={t} keys={K11} />
  <Gym t={t} />
  {TX.map((_, i) => <Runner key={i} i={i} t={t} f={f} />)}
</>);

/* ---------- curling guy + waiting line (S12, S18) ---------- */
const RACK: V3 = [-2.2, 0, -4.2];
const Curler: React.FC<{ t: number; f: number; wink: number }> = ({ t, f, wink }) => {
  const h = 3.4, yr = 0.36 + 0.26 * curl(t), yl = 0.36 + 0.26 * curl(t, Math.PI);
  return (<>
    <Person p={RACK} h={h} look={GUY} f={f} pose={{ mood: t > wink && t < wink + 0.9 ? "wink" : "grin", armR: [0.3, yr], armRK: 1, armL: [-0.3, yl], armLK: 1, squash: 0.02 * Math.sin(t * 6) }} />
    <FaceGroup p={RACK}><Dumbbell p={hand(h, [0.3, yr], 0, false, 0.2)} s={1.2} color="#e5233a" /><Dumbbell p={hand(h, [-0.3, yl], 0, false, 0.2)} s={1.2} color="#e5233a" /></FaceGroup>
    <WaterJug p={[-1.25, 0.37, -3.6]} s={1.05} />
  </>);
};
const Line: React.FC<{ t: number; f: number; bored?: boolean }> = ({ t, f, bored }) => (<>{[0.0, 1.1, 2.2, 3.3].map((x, i) => <Person key={i} p={[x, 0, -1.7 - (i % 2) * 0.25]} h={2.9} look={NEW[(i + 2) % 6]} f={f + i * 11} pose={{ mood: bored && i % 2 ? "deadpan" : "angry", arms: "chest", armK: 1, flip: true, lookX: -1, hunch: bored ? 0.4 : 0, squash: i === 1 ? Math.max(0, Math.sin(t * 10)) * 0.02 : 0 }} />)}</>);

/* ---------- S12 24.39 – 27.00 curling in the squat rack ---------- */
const K12: Key[] = [{ t: 24.2, pos: [2.4, 3.2, 6.0], look: [-0.2, 1.6, -3.4], fov: 56 }, { t: 25.6, pos: [0.0, 3.0, 3.9], look: [-1.6, 1.9, -4.0], fov: 52 }, { t: 27.2, pos: [-1.6, 2.8, 2.3], look: [-2.2, 2.1, -4.2], fov: 48 }];
const S12 = ({ t, f }: Ctx) => (<>
  <Cam t={t} keys={K12} />
  <Gym t={t} rackBar={false} />
  <Curler t={t} f={f} wink={26.25} />
  <Line t={t} f={f} />
  <Label p={[-2.2, 4.75, -3.3]} s={[2.8, 0.75]} text="SQUATS ONLY" color="#e5233a" k={backK(t, 26.1)} face={false} />
</>);

/* ---------- S13 27.00 – 28.40 so you wait ---------- */
const K13: Key[] = [{ t: 26.8, pos: [2.3, 3.0, 3.2], look: [3.6, 2.7, -5.5], fov: 52 }, { t: 28.6, pos: [2.7, 3.0, 2.1], look: [3.8, 2.7, -5.5], fov: 50 }];
const S13 = ({ t, f }: Ctx) => {
  const sip = seg(t, 27.05, 27.35) * (1 - seg(t, 27.8, 28.1)), hp: [number, number] = [lerp(0.24, 0.2, sip), lerp(0.38, 0.55, sip)];
  const ms = ["FEB", "MAR"], spring = t >= 27.95;
  return (<>
    <Cam t={t} keys={K13} />
    <Gym t={t} />
    <Calendar p={CAL} month={spring ? "APR" : t > 27.5 ? "MAR" : "FEB"} day={spring ? "1" : "14"} s={1.5} mark={spring ? "SPRING" : undefined} markK={seg(t, 28.0, 28.3)} />
    {Array.from({ length: 10 }, (_, i) => <FlipPage key={i} t={t} t0={27.0 + i * 0.095} month={ms[i % 2]} at={CAL} />)}
    <Person p={DESK_P} h={3.0} look={OWN} f={f} pose={{ mood: sip > 0.5 ? "deadpan" : "smile", armR: hp, armRK: 1, armL: [-0.22, 0.37], armLK: 1 }} />
    <FaceGroup p={DESK_P}><Mug p={hand(3.0, hp, 0, false, 0.22)} s={1.5} color="#ff8a1c" /></FaceGroup>
    {[0, 1, 2].map((i) => <Glow key={i} p={[4.5 + Math.sin(t * 2 + i) * 0.1, 2.4 + ((t * 0.6 + i / 3) % 1) * 0.8, -4.4]} r={0.18} color="rgba(255,255,255,1)" o={0.5} />)}
  </>);
};

/* ---------- S14 28.40 – 30.66 by spring they stop coming but keep paying ---------- */
const K14: Key[] = [{ t: 28.2, pos: [-4.0, 3.4, 4.0], look: [-7.4, 1.5, -5.0], fov: 58 }, { t: 30.9, pos: [-4.6, 3.2, 2.8], look: [-7.4, 1.5, -5.0], fov: 56 }];
const CHING = [29.0, 29.45, 29.88, 30.3];
const S14 = ({ t, f }: Ctx) => {
  const gone = [28.55, 28.9, -1, 29.3], pulse = Math.max(0, ...CHING.map((c) => (t > c ? Math.exp(-(t - c) * 6) : 0)));
  return (<>
    <Cam t={t} keys={K14} />
    <Gym t={t} />
    {TX.map((_, i) => { const g = gone[i], k = g < 0 ? 1 : 1 - seg(t, g, g + 0.22, Easing.in(Easing.back(2))); return <React.Fragment key={i}><Runner i={i} t={t} f={f} k={k} tired={g < 0} />{g > 0 && t > g && t < g + 0.6 ? <Glow p={[TX[i], 1.6, -5.6]} r={1.4} color="rgba(255,255,255,1)" o={0.8 * (1 - seg(t, g, g + 0.6))} /> : null}</React.Fragment>; })}
    <Box p={[-5.4, 0.6, -1.2]} s={[1.4, 1.2, 1.1]} color="#ff8a1c" />
    <Register p={[-5.4, 1.2, -1.2]} rotY={-0.35} open={pulse} flash={pulse} />
    {CHING.map((c, i) => { const u = (t - (c - 0.28)) / 0.28; return u > 0 && u < 1 ? <Coin key={i} p={[-5.3, 1.6 + 3 * (1 - u * u), -0.9]} rot={[u * 8, 0, 0]} s={0.9} /> : null; })}
    {CHING.map((c, i) => <PriceTag key={"p" + i} p={[-5.0 + i * 0.25, 2.5 + seg(t, c, c + 0.8) * 1.2, -1.0]} text="+$10" k={t > c && t < c + 0.8 ? backK(t, c, 0.2) * (1 - seg(t, c + 0.55, c + 0.8)) : 0} s={0.55} color="#1f9d55" />)}
  </>);
};

/* ---------- S15 30.66 – 34.06 joining is easy ---------- */
const PH: V3 = [0.5, 3.15, -1.6];
const K15: Key[] = [{ t: 30.5, pos: [1.0, 3.5, 8.8], look: [-0.5, 2.6, -1.6], fov: 56 }, { t: 32.3, pos: [0.8, 3.5, 6.6], look: [0.3, 3.0, -1.6], fov: 52 }, { t: 34.2, pos: [0.7, 3.4, 5.4], look: [0.5, 3.1, -1.6], fov: 50 }];
const S15 = ({ t, f }: Ctx) => {
  const press = seg(t, 32.15, 32.42, Easing.in(Easing.quad)) * (1 - seg(t, 32.6, 32.95)), tapped = t > 32.42, timer = t > 32.89, welcome = seg(t, 33.62, 33.85, Easing.out(Easing.back(1.8)));
  const pk = backK(t, 30.75, 0.4);
  return (<>
    <Cam t={t} keys={K15} />
    <Gym t={t} />
    {pk > 0.01 ? <group position={PH} scale={[pk, pk, pk]}><Phone p={[0, 0, 0]} draw={(c, W, H) => {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#14b8a6"); g.addColorStop(1, "#0d7f74"); c.fillStyle = g; c.fillRect(0, 0, W, H);
      txt(c, "GYM", W / 2, 110, 76, "#fff", INK, 8); txt(c, "JOIN TODAY!", W / 2, 200, 38, "#fff3b0");
      const bs = tapped && t < 32.75 ? 0.92 : 1; c.save(); c.translate(W / 2, H * 0.58); c.scale(bs, bs);
      c.fillStyle = tapped ? "#1f9d55" : "#2fd46a"; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.roundRect(-140, -70, 280, 140, 34); c.fill(); c.stroke();
      txt(c, "JOIN NOW", 0, -20, 44, "#fff", INK, 6); txt(c, "$1", 0, 34, 52, "#fff3b0", INK, 6); c.restore();
      txt(c, timer ? `⏱ ${Math.max(0, 120 - Math.floor((t - 32.89) * 60))}s` : "⏱ 2 MIN", W / 2, H * 0.78, 40, "#fff");
      if (welcome > 0) { c.save(); c.translate((1 - welcome) * -W, 0); c.fillStyle = "#ffc928"; c.strokeStyle = INK; c.lineWidth = 8; c.fillRect(-10, H * 0.3, W + 20, 120); c.strokeRect(-10, H * 0.3, W + 20, 120); txt(c, "WELCOME!", W / 2, H * 0.3 + 62, 58, "#e5233a", INK, 7); c.restore(); }
    }} /></group> : null}
    <Box p={[PH[0], 0.3, PH[2]]} s={[1.6, 0.6, 1.0]} color="#3a3f4c" />
    {t > 31.6 && t < 33.3 ? <Finger p={[PH[0] + 0.05, PH[1] - 0.37 + (1 - press) * 0.8, PH[2] + 0.25 + (1 - press) * 1.6]} rot={[1.3, 0, -0.5]} /> : null}
    <Confetti t={t} t0={32.45} o={[PH[0], PH[1], PH[2] + 0.6]} n={40} r={3} up={4} />
    <Person p={[-2.5, 0, -0.4]} h={3.0} look={OWN} f={f} pose={{ mood: tapped ? "laugh" : "grin", arms: t > 31.1 ? "point" : undefined, armK: seg(t, 31.1, 31.35) }} />
  </>);
};

/* ---------- S16 34.06 – 37.28 quitting is hard ---------- */
const K16: Key[] = [{ t: 33.9, pos: [6.2, 3.2, 4.6], look: [3.4, 1.6, -4.0], fov: 54 }, { t: 35.4, pos: [5.4, 3.6, 5.2], look: [2.2, 2.4, -4.8], fov: 58 }, { t: 37.5, pos: [4.4, 4.0, 5.6], look: [0.6, 2.4, -5.4], fov: 60 }];
const S16 = ({ t, f }: Ctx) => {
  const give = seg(t, 34.3, 34.7), held = t > 34.75 && t < 35.0, L = 9.6 * seg(t, 35.0, 36.4, Easing.inOut(Easing.quad)), op = seg(t, 35.4, 35.7);
  const NP: V3 = [3.0, 0, -1.9], nerv = t > 35.0;
  return (<>
    <Cam t={t} keys={K16} />
    <Gym t={t} doorOpen={op} />
    <Person p={DESK_P} h={3.0} look={OWN} f={f} pose={{ mood: "grin", armL: [lerp(-0.2, -0.38, give), lerp(0.37, 0.5, give)], armLK: 1 }} />
    {t < 34.75 ? <FaceGroup p={DESK_P}><CancelForm p={hand(3.0, [lerp(-0.2, -0.38, give), lerp(0.37, 0.5, give)], 0, false, 0.25)} s={0.9} /></FaceGroup> : null}
    <Person p={NP} h={2.9} look={NEW[1]} f={f} pose={{ mood: nerv ? "gulp" : "worry", sweat: nerv ? 1 : 0.4, nerv: nerv ? 0.6 : 0.2, hunch: 0.4, armR: held || t < 35.0 ? [0.3, 0.55] : undefined, armRK: seg(t, 34.5, 34.75), lookX: L > 1 ? -1 : 0.5, flip: false }} />
    {held ? <FaceGroup p={NP}><CancelForm p={hand(2.9, [0.3, 0.55], 0, false, 0.2)} s={0.9} /></FaceGroup> : null}
    {t >= 35.0 ? <Scroll p={[3.05, 0, -2.35]} L={L} rotY={-2.68} /> : null}
    <Label p={[1.3, 6.3, -5.6]} s={[3.8, 0.9]} text="1. COME IN PERSON" color="#271925" k={backK(t, 35.06)} />
    <Label p={[1.3, 5.4, -5.6]} s={[3.8, 0.9]} text="2. SIGN A FORM" color="#271925" k={backK(t, 35.77)} />
    <Label p={[1.3, 4.5, -5.6]} s={[3.8, 0.9]} text="3. MAIL A LETTER" color="#e5233a" k={backK(t, 36.53)} />
    <Mailbox p={[-2.8, 0, -5.4]} k={backK(t, 36.5)} flag={seg(t, 36.9, 37.1)} />
  </>);
};

/* ---------- S17 37.28 – 41.99 $25 premium card ---------- */
const CHAIRS = [-9.6, -7.6, -5.6];
const K17: Key[] = [{ t: 37.1, pos: [-7.4, 4.3, 7.4], look: [-7.4, 3.8, -1.5], fov: 56 }, { t: 39.3, pos: [-7.3, 3.9, 7.0], look: [-7.5, 3.1, -1.6], fov: 56 }, { t: 40.5, pos: [-5.6, 3.6, 6.6], look: [-5.6, 2.3, -1.4], fov: 56 }, { t: 41.6, pos: [-1.6, 3.4, 6.0], look: [-1.0, 2.3, -1.0], fov: 56 }, { t: 42.2, pos: [-1.2, 3.4, 5.6], look: [-0.8, 2.3, -1.0], fov: 56 }];
const S17 = ({ t, f }: Ctx) => {
  const ck = backK(t, 37.45, 0.5), spin = (1 - seg(t, 37.45, 38.3, Easing.out(Easing.cubic))) * Math.PI * 6, away = seg(t, 39.2, 39.8, Easing.in(Easing.quad));
  const chairs = backK(t, 39.5, 0.4), sw = (i: number) => t > 41.23 + i * 0.14;
  return (<>
    <Cam t={t} keys={K17} />
    <Gym t={t} />
    <CanvasPlane p={[-7.6, 0.03, -1.4]} rot={[-Math.PI / 2, 0, 0]} s={[7.4, 3.6]} px={[370, 180]} draw={(c, W, H) => { c.fillStyle = "#1b1b24"; c.fillRect(0, 0, W, H); c.strokeStyle = "#ffc928"; c.lineWidth = 8; c.strokeRect(10, 10, W - 20, H - 20); }} />
    {CHAIRS.map((x, i) => { const s = chairs; return s > 0.01 ? <group key={x} position={[x, 0, -1.6]} scale={[s, s, s]}><MassageChair p={[0, 0, 0]} buzz={Math.sin(t * 60 + i) * 0.012} /></group> : null; })}
    {chairs > 0.9 ? CHAIRS.map((x, i) => <Person key={"m" + i} p={[x, 0.62, -1.25]} sy={0.9} h={2.8} look={NEW[(i + 3) % 6]} f={f + i * 13} pose={{ mood: "laugh", squash: -0.2 + Math.sin(t * 60 + i) * 0.006, arms: "head", armK: 0.8, tilt: Math.sin(t * 50 + i) * 0.01 }} />) : null}
    {ck > 0.01 && away < 1 ? <group position={[-7.4 + away * 2, 4.0 + away * 3, 1.0]} rotation={[0.1, spin + Math.sin(t * 2) * 0.15, 0]} scale={[ck * 2 * (1 - away), ck * 2 * (1 - away), ck * 2]}><MemberCard p={[0, 0, 0]} premium /></group> : null}
    {ck > 0.5 && away < 1 ? [0, 1, 2, 3, 4].map((i) => <Glow key={i} p={[-7.4 + Math.cos(i * 1.3 + t * 2) * 2, 4.0 + Math.sin(i * 2.1 + t * 3) * 1.2, 1.2]} r={0.35 + 0.2 * Math.sin(t * 9 + i)} color="rgba(255,226,120,1)" o={0.9} />) : null}
    <PriceTag p={[-5.6, 5.5, 0.9]} text="$25" k={backK(t, 38.32) * (1 - away)} s={1.0} color="#c9971a" />
    <Box p={[-2.9, 0.7, -2.0]} s={[2.0, 1.4, 1.0]} color="#1b1b24" /><Box p={[-2.9, 1.45, -2.0]} s={[2.2, 0.1, 1.2]} color="#ffc928" />
    <Label p={[-2.9, 3.5, -2.2]} s={[3.0, 0.9]} text="UPGRADE $25" color="#c9971a" bg="#1b1b24" face={false} />
    {[-1.4, -0.1, 1.2].map((x, i) => <React.Fragment key={x}>
      <Person p={[x, 0, -1.1 + i * 0.15]} h={2.9} look={NEW[i]} f={f + i * 9} pose={{ mood: sw(i) ? "laugh" : "smile", flip: true, armR: [0.3, sw(i) ? 0.75 : 0.55], armRK: 1, lookX: -1 }} />
      <FaceGroup p={[x, 0, -1.1 + i * 0.15]}><MemberCard p={hand(2.9, [0.3, sw(i) ? 0.75 : 0.55], 0, true, 0.2)} s={0.45} premium={sw(i)} />{sw(i) && t < 41.23 + i * 0.14 + 0.4 ? <Glow p={hand(2.9, [0.3, 0.75], 0, true, 0.3)} r={0.8} color="rgba(255,226,120,1)" o={0.9} /> : null}</FaceGroup>
    </React.Fragment>)}
  </>);
};

/* ---------- S18 41.99 – 47.03 mirrors, smoothie bar, still curling ---------- */
const K18: Key[] = [{ t: 41.8, pos: [4.2, 4.6, 9.0], look: [-4.6, 3.2, -5], fov: 62 }, { t: 43.1, pos: [3.2, 4.4, 8.4], look: [-2.2, 3.0, -5], fov: 62 }, { t: 43.75, pos: [3.0, 3.8, 7.4], look: [7.6, 1.8, 0.6], fov: 60 }, { t: 45.1, pos: [-0.2, 3.2, 3.9], look: [-1.8, 1.9, -4.2], fov: 54 }, { t: 47.2, pos: [-1.6, 2.8, 2.3], look: [-2.2, 2.1, -4.2], fov: 48 }];
const S18 = ({ t, f }: Ctx) => (<>
  <Cam t={t} keys={K18} />
  <Gym t={t} mirrors={42.2} smoothie={43.47} rackBar={false} />
  <Curler t={t} f={f} wink={46.45} />
  <Line t={t} f={f} bored />
  <Person p={[7.6, 0, 3.2]} h={2.9} look={NEW[4]} f={f} pose={{ mood: "laugh", armR: [0.12, 0.6], armRK: seg(t, 43.6, 43.9) }} />
  <FaceGroup p={[7.6, 0, 3.2]}>{t > 43.6 ? <group position={hand(2.9, [0.12, 0.6], 0, false, 0.2)}><Box p={[0, 0, 0]} s={[0.3, 0.5, 0.3]} color="#ff5fa8" line={2} /><Box p={[0.05, 0.4, 0]} s={[0.05, 0.4, 0.05]} color="#fff" line={1} /></group> : null}</FaceGroup>
  {[42.2, 42.5, 42.8].map((s, i) => t > s && t < s + 0.5 ? <Glow key={i} p={[-9 + i * 3, 3.6, -7.4]} r={1.6} color="rgba(255,255,255,1)" o={0.9 * (1 - seg(t, s, s + 0.5))} /> : null)}
</>);

/* ---------- S19 47.03 – 49.6 congratulations ---------- */
const K19: Key[] = [{ t: 46.9, pos: [0.5, 2.0, 5.0], look: [0.3, 1.3, -4], fov: 52 }, { t: 49.7, pos: [1.0, 4.6, 13.5], look: [0.2, 3.0, -5], fov: 56 }];
const S19 = ({ t, f }: Ctx) => {
  const blink = Math.sin(t * 18) > 0 ? 1 : 0.4;
  return (<>
    <Cam t={t} keys={K19} />
    <Outside t={t} />
    <Storefront p={[0, 0, -6]} t={t} open={1} signOn={blink} />
    <Box p={[0, 0.02, 7]} s={[60, 0.04, 7]} color="#4a4f5c" line={1} />
    {Array.from({ length: 6 }, (_, i) => { const side = i % 2 ? 1 : -1, st = 47.0 + i * 0.3, u = Math.max(0, t - st), x0 = side * (6 + (i >> 1) * 1.6), d = Math.min(u * 2.6, Math.abs(x0) - 0.4), x = x0 - side * d; return <Person key={i} p={[x, 0.12, -4.4 - (i % 3) * 0.3]} sy={0.12} h={2.8} look={NEW[i]} f={f + i * 7} pose={{ mood: "grin", walk: d * WALK, speed: 0.6, flip: side > 0 }} />; })}
    <Person p={[3.4, 0.12, -2.6]} sy={0.12} h={3.3} look={GUY} f={f} pose={{ mood: t > 48.3 ? "wink" : "grin", arms: "up", armK: 0.9 }} />
    <Person p={[0.2, 0.12, -2.2]} sy={0.12} h={3.0} look={OWN} f={f} pose={{ mood: "laugh", arms: "up", armK: seg(t, 47.05, 47.3), squash: t > 48.63 && t < 48.9 ? 0.06 : 0 }} />
    <Confetti t={t} t0={47.08} o={[0.2, 4.4, -2]} n={50} r={4} up={5} life={2.6} />
    <Confetti t={t} t0={48.63} o={[0.2, 5.2, -2]} n={50} r={5} up={6} life={2.0} />
  </>);
};

/* ---------- captions: Title Case, 1–3 words, numbers merged ---------- */
const MERGE: [string[], string][] = [[["ten", "dollars"], "$10"], [["Six", "thousand"], "6,000"], [["One", "dollar"], "$1"], [["twenty-five", "dollar"], "$25"]];
type G = { text: string; a: number };
const title = (s: string) => s.split(/(\s+|-)/).map((w) => (w.length ? w[0].toUpperCase() + w.slice(1) : w)).join("");
const groups: G[] = (() => {
  const toks = (SCRIPT as string[]).map(String), clean = (s: string) => s.replace(/[.,!?;:]$/, "");
  const g: G[] = []; let i = 0;
  while (i < words.length) {
    const m = MERGE.find(([seq]) => seq.every((w, k) => clean(toks[i + k] ?? "") === w));
    if (m) { g.push({ text: m[1], a: words[i].start }); i += m[0].length; continue; }
    const cur = [i]; i++;
    while (i < words.length && cur.length < 2 && !/[.,!?;:]$/.test(toks[cur[cur.length - 1]]) && !MERGE.some(([seq]) => clean(toks[i]) === seq[0] && seq.every((w, k) => clean(toks[i + k] ?? "") === w))) { cur.push(i); i++; }
    g.push({ text: title(cur.map((j) => clean(toks[j])).join(" ")), a: words[cur[0]].start });
  }
  return g;
})();
const Captions: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const idx = groups.findIndex((g, i) => t >= g.a - 0.02 && t < (groups[i + 1]?.a ?? 99) - 0.02); if (idx < 0) return null; const g = groups[idx];
  const sc = interpolate(t - g.a, [0, 0.12], [0.75, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2.6)) });
  return <div style={{ position: "absolute", left: 24, right: 24, top: 740, textAlign: "center", fontFamily: "Inter, Arial", fontWeight: 900, fontSize: 84, lineHeight: 1.05, color: "#fff", WebkitTextStroke: "13px #000", paintOrder: "stroke fill", transform: `scale(${sc})`, textShadow: "0 7px 0 rgba(0,0,0,.35)" }}>{g.text}</div>;
};

const CUTS = [0, 1.22, 4.14, 5.23, 8.9, 11.62, 14.49, 16.62, 19.84, 22.06, 23.26, 24.39, 27.0, 28.4, 30.66, 34.06, 37.28, 41.99, 47.03, 49.6];
const SC: [(c: Ctx) => React.ReactNode, string, Trans][] = [
  [S1, "#8fd0ff", "ghost"], [S2, "#f4e9d8", "zoom"], [S3, "#f4e9d8", "whip"], [S4, "#f4e9d8", "whip"], [S5, "#f4e9d8", "whip"], [S6, "#c9ccd4", "zoom"], [S7, "#f4e9d8", "whip"],
  [S8, "#f4e9d8", "ghost"], [S9, "#f4e9d8", "flash"], [S10, "#8fd0ff", "whip"], [S11, "#f4e9d8", "whip"], [S12, "#f4e9d8", "whip"], [S13, "#f4e9d8", "whip"], [S14, "#f4e9d8", "whip"],
  [S15, "#f4e9d8", "zoom"], [S16, "#f4e9d8", "whip"], [S17, "#f4e9d8", "whip"], [S18, "#f4e9d8", "whip"], [S19, "#8fd0ff", "flash"],
];
export const GYM_FRAMES = Math.round(CUTS[CUTS.length - 1] * FPS);
export const GymEconomics: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("mix.wav")} />
      {SC.map(([S, bg, tr], i) => <Scene key={i} first={i === 0} start={CUTS[i]} end={CUTS[i + 1]} bg={bg} trans={tr}>{(c) => S(c)}</Scene>)}
      <Grade t={t} shaft={false} tint="rgba(255,210,140,.05)" />
      <Captions />
    </AbsoluteFill>
  );
};
