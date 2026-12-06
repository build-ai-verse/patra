/**
 * "Golu", an original 2D cartoon character rigged in SVG for the promo shorts.
 *
 * Rig (local units, origin = between the feet, y up is negative):
 *   hips → legs (walk cycle) → torso → neck → head (tilt) → eyes (blink, look, shock),
 *   brows (worry), mouth (lip-sync open / smile / frown), shoulders → upper arm → elbow → forearm → hand → prop.
 * Costumes swap clothes, hats and props on the same rig. Everything is driven by a `Pose`, so a scene
 * only has to describe the pose for the current frame.
 */

export type Outfit = "casual" | "iti" | "ee" | "bcom" | "ai";
export type Item = "none" | "phone" | "screwdriver" | "thumb" | "calculator" | "laptop";
export type Arm = { raise: number; bend: number };

export interface Pose {
  /** Feet position on screen and scale. */
  x: number;
  y: number;
  s: number;
  walkPhase: number;
  walkAmp: number;
  /** Vertical offset (negative = up), e.g. jumps and bounces. */
  lift: number;
  /** 0..1 landing squash. */
  squash: number;
  lean: number;
  headTilt: number;
  /** raise = shoulder angle outwards (0 = hanging), bend = elbow angle inwards / up. */
  armL: Arm;
  armR: Arm;
  /** -1 determined .. 1 worried. */
  brow: number;
  /** Eye openness (1 normal, 1.5 shocked). */
  eyes: number;
  happyEyes: boolean;
  /** Pupil offset -1..1 (positive = looks to screen right). */
  look: number;
  /** -1 frown .. 1 big smile. */
  smile: number;
  /** 0..1 mouth open (lip-sync). */
  mouth: number;
  sweat: number;
  blink: number;
  itemR: Item;
  outfit: Outfit;
  /** Global frame, for small secondary motion (sparks, sweat drops, screen glow). */
  frame: number;
}

const OUT = "#24160F";
const SW = 6;
const SKIN = "#C98B5E";
const SKIN_DARK = "#A86E45";
const HAIR = "#1B1210";

type Look = { shirt: string; sleeve: string; longSleeve: boolean; pants: string; shoe: string };
const LOOKS: Record<Outfit, Look> = {
  casual: { shirt: "#F97316", sleeve: "#F97316", longSleeve: false, pants: "#2563EB", shoe: "#F8FAFC" },
  iti: { shirt: "#1E3A8A", sleeve: "#1E3A8A", longSleeve: true, pants: "#1E3A8A", shoe: "#3F2A1D" },
  ee: { shirt: "#93C5FD", sleeve: "#93C5FD", longSleeve: true, pants: "#374151", shoe: "#1F2937" },
  bcom: { shirt: "#F8FAFC", sleeve: "#F8FAFC", longSleeve: true, pants: "#4B5563", shoe: "#111827" },
  ai: { shirt: "#4C1D95", sleeve: "#4C1D95", longSleeve: true, pants: "#111827", shoe: "#F8FAFC" },
};

const SHOULDER_X = 88;
const SHOULDER_Y = -540;
const UPPER = 120;
const FORE = 112;

function Leg({ side, angle, look }: { side: -1 | 1; angle: number; look: Look }) {
  return (
    <g transform={`translate(${side * 40} -292) rotate(${angle})`}>
      <rect x={-25} y={-10} width={50} height={268} rx={24} fill={look.pants} stroke={OUT} strokeWidth={SW} />
      <ellipse cx={side * 12} cy={262} rx={46} ry={24} fill={look.shoe} stroke={OUT} strokeWidth={SW} />
      <path d={`M${side * 12 - 30} 270 L${side * 12 + 30} 270`} stroke={OUT} strokeWidth={3} opacity={0.35} />
    </g>
  );
}

function Prop({ item, frame, outfit }: { item: Item; frame: number; outfit: Outfit }) {
  switch (item) {
    case "phone": {
      const glow = 0.75 + 0.25 * Math.sin(frame * 0.4);
      return (
        <g transform="translate(0 -40)">
          <rect x={-36} y={-62} width={72} height={124} rx={12} fill="#111827" stroke={OUT} strokeWidth={SW} />
          <rect x={-28} y={-52} width={56} height={100} rx={6} fill="#FDE68A" opacity={glow} />
          <rect x={-20} y={-42} width={40} height={8} rx={4} fill="#7A1C3A" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={-20} y={-26 + i * 20} width={40} height={12} rx={3} fill="#fff" />
          ))}
        </g>
      );
    }
    case "screwdriver": {
      const sparks = Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2 + frame * 0.7;
        const r = 18 + ((frame * 7 + i * 13) % 22);
        return `M${Math.cos(a) * 8} ${-128 + Math.sin(a) * 8} L${Math.cos(a) * r} ${-128 + Math.sin(a) * r}`;
      });
      return (
        <g>
          <rect x={-5} y={-125} width={10} height={95} fill="#CBD5E1" stroke={OUT} strokeWidth={4} />
          <rect x={-16} y={-40} width={32} height={62} rx={10} fill="#DC2626" stroke={OUT} strokeWidth={SW} />
          {sparks.map((d, i) => (
            <path key={i} d={d} stroke={i % 2 ? "#FDE047" : "#FFFFFF"} strokeWidth={5} strokeLinecap="round" />
          ))}
        </g>
      );
    }
    case "thumb":
      return <rect x={-9} y={-52} width={20} height={40} rx={10} fill={SKIN} stroke={OUT} strokeWidth={SW} />;
    case "calculator":
      return (
        <g transform="translate(0 -30)">
          <rect x={-46} y={-64} width={92} height={128} rx={12} fill="#374151" stroke={OUT} strokeWidth={SW} />
          <rect x={-34} y={-52} width={68} height={28} rx={4} fill="#A7F3D0" />
          <text x={28} y={-31} textAnchor="end" fontSize={22} fontWeight={700} fill="#065F46" fontFamily="PoppinsV">
            ₹5
          </text>
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={-34 + (i % 3) * 24} y={-14 + Math.floor(i / 3) * 24} width={18} height={16} rx={4} fill={i === 8 ? "#F59E0B" : "#E5E7EB"} />
          ))}
        </g>
      );
    case "laptop": {
      const glow = 0.8 + 0.2 * Math.sin(frame * 0.3);
      return (
        <g transform="translate(-20 -50)">
          <rect x={-90} y={-70} width={180} height={115} rx={10} fill="#0F172A" stroke={OUT} strokeWidth={SW} />
          <rect x={-80} y={-60} width={160} height={95} rx={5} fill="#1E1B4B" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={-70 + (i % 2) * 14} y={-50 + i * 20} width={[90, 60, 110, 70][i]} height={9} rx={4} fill={["#A78BFA", "#22D3EE", "#F0ABFC", "#A78BFA"][i]} opacity={glow} />
          ))}
          <path d="M-104 45 L104 45 L90 60 L-90 60 Z" fill="#94A3B8" stroke={OUT} strokeWidth={SW} />
        </g>
      );
    }
    default:
      return null;
  }
}

function ArmRig({ side, arm, look, item, frame, outfit }: { side: -1 | 1; arm: Arm; look: Look; item: Item; frame: number; outfit: Outfit }) {
  // Left arm (side -1) raises with +rotation; right arm mirrored.
  const sh = side === -1 ? arm.raise : -arm.raise;
  const el = side === -1 ? -arm.bend : arm.bend;
  const hold = item === "phone" || item === "calculator" || item === "laptop";
  const hand = <circle cx={0} cy={FORE} r={23} fill={SKIN} stroke={OUT} strokeWidth={SW} />;
  return (
    <g transform={`translate(${side * SHOULDER_X} ${SHOULDER_Y}) rotate(${sh})`}>
      <rect x={-19} y={-12} width={38} height={UPPER + 20} rx={19} fill={look.sleeve} stroke={OUT} strokeWidth={SW} />
      <g transform={`translate(0 ${UPPER}) rotate(${el})`}>
        <rect x={-16} y={-8} width={32} height={FORE + 8} rx={16} fill={look.longSleeve ? look.sleeve : SKIN} stroke={OUT} strokeWidth={SW} />
        {look.longSleeve ? <rect x={-17} y={FORE - 22} width={34} height={10} rx={5} fill={outfit === "ai" ? "#22D3EE" : "#fff"} opacity={0.6} /> : null}
        {hold ? hand : null}
        {item !== "none" ? (
          <g transform={`translate(0 ${FORE}) rotate(${-(sh + el)})`}>
            <Prop item={item} frame={frame} outfit={outfit} />
          </g>
        ) : null}
        {hold ? null : hand}
      </g>
    </g>
  );
}

function Torso({ outfit, look, frame }: { outfit: Outfit; look: Look; frame: number }) {
  return (
    <g>
      {/* hood behind the neck */}
      {outfit === "ai" ? <path d="M-80 -560 C-90 -620 90 -620 80 -560 Z" fill="#5B21B6" stroke={OUT} strokeWidth={SW} /> : null}
      <rect x={-98} y={-568} width={196} height={300} rx={62} fill={look.shirt} stroke={OUT} strokeWidth={SW} />
      <rect x={-92} y={-330} width={184} height={62} rx={22} fill={look.pants} stroke={OUT} strokeWidth={SW} />
      {outfit === "casual" ? (
        <g>
          <path d="M-36 -560 Q0 -520 36 -560" fill="none" stroke={OUT} strokeWidth={5} />
          <path d="M0 -480 l14 28 31 4 -23 21 6 31 -28 -15 -28 15 6 -31 -23 -21 31 -4 z" fill="#FDE047" stroke={OUT} strokeWidth={4} />
        </g>
      ) : null}
      {outfit === "iti" ? (
        <g>
          <path d="M0 -560 L0 -335" stroke="#CBD5E1" strokeWidth={5} />
          <rect x={22} y={-505} width={46} height={40} rx={6} fill="#1D4ED8" stroke={OUT} strokeWidth={4} />
          <rect x={-92} y={-345} width={184} height={34} rx={8} fill="#7C4A1E" stroke={OUT} strokeWidth={SW} />
          <rect x={-78} y={-320} width={40} height={46} rx={8} fill="#92400E" stroke={OUT} strokeWidth={4} />
          <rect x={40} y={-320} width={40} height={46} rx={8} fill="#92400E" stroke={OUT} strokeWidth={4} />
          <rect x={-10} y={-344} width={20} height={30} rx={4} fill="#FACC15" stroke={OUT} strokeWidth={4} />
        </g>
      ) : null}
      {outfit === "ee" ? (
        <g>
          <path d="M-98 -500 C-98 -560 -60 -568 -40 -568 L-30 -300 L-92 -300 Z" fill="#F97316" stroke={OUT} strokeWidth={SW} />
          <path d="M98 -500 C98 -560 60 -568 40 -568 L30 -300 L92 -300 Z" fill="#F97316" stroke={OUT} strokeWidth={SW} />
          <rect x={-94} y={-430} width={62} height={14} fill="#E2E8F0" />
          <rect x={32} y={-430} width={62} height={14} fill="#E2E8F0" />
          <rect x={-94} y={-380} width={60} height={14} fill="#E2E8F0" />
          <rect x={34} y={-380} width={60} height={14} fill="#E2E8F0" />
          <path d="M8 -520 L-8 -488 L4 -488 L-6 -458 L14 -496 L2 -496 Z" fill="#FDE047" stroke={OUT} strokeWidth={3} />
        </g>
      ) : null}
      {outfit === "bcom" ? (
        <g>
          <path d="M-40 -566 L0 -530 L40 -566" fill="#fff" stroke={OUT} strokeWidth={5} />
          <path d="M-14 -532 L14 -532 L22 -400 L0 -372 L-22 -400 Z" fill="#9F1239" stroke={OUT} strokeWidth={5} />
          <rect x={46} y={-500} width={8} height={40} rx={3} fill="#1D4ED8" />
          <rect x={38} y={-470} width={40} height={5} fill={OUT} opacity={0.3} />
        </g>
      ) : null}
      {outfit === "ai" ? (
        <g>
          <path d="M-30 -560 L-26 -470 M30 -560 L26 -470" stroke="#E9D5FF" strokeWidth={5} strokeLinecap="round" />
          <rect x={-60} y={-400} width={120} height={50} rx={18} fill="#3B0764" stroke={OUT} strokeWidth={4} />
          {/* glowing circuit chip */}
          <g opacity={0.75 + 0.25 * Math.sin(frame * 0.25)}>
            <rect x={-24} y={-470} width={48} height={48} rx={8} fill="none" stroke="#22D3EE" strokeWidth={5} />
            <circle cx={0} cy={-446} r={8} fill="#22D3EE" />
            {[-12, 0, 12].map((d) => (
              <path key={d} d={`M${d} -470 L${d} -482 M${d} -422 L${d} -410 M-24 ${-446 + d} L-36 ${-446 + d} M24 ${-446 + d} L36 ${-446 + d}`} stroke="#22D3EE" strokeWidth={4} />
            ))}
          </g>
        </g>
      ) : null}
    </g>
  );
}

function Hat({ outfit }: { outfit: Outfit }) {
  if (outfit === "iti" || outfit === "ee") {
    const c = outfit === "iti" ? "#FACC15" : "#F8FAFC";
    return (
      <g>
        <path d="M-104 -716 C-104 -818 104 -818 104 -716 Z" fill={c} stroke={OUT} strokeWidth={SW} />
        <path d="M0 -812 L0 -720" stroke={OUT} strokeWidth={4} opacity={0.35} />
        <rect x={-126} y={-728} width={252} height={24} rx={12} fill={c} stroke={OUT} strokeWidth={SW} />
        {outfit === "ee" ? <path d="M-6 -790 L-22 -756 L-8 -756 L-18 -728 L8 -766 L-6 -766 L4 -790 Z" fill="#F59E0B" /> : null}
      </g>
    );
  }
  return null;
}

function Face({ p }: { p: Pose }) {
  const eyeY = -690;
  const blink = 1 - p.blink;
  const browLift = (p.eyes - 1) * 26;
  const eye = (side: -1 | 1) => {
    const cx = side * 37;
    if (p.happyEyes) return <path d={`M${cx - 17} ${eyeY + 5} Q${cx} ${eyeY - 16} ${cx + 17} ${eyeY + 5}`} fill="none" stroke={OUT} strokeWidth={7} strokeLinecap="round" />;
    const ry = 23 * p.eyes * Math.max(0.08, blink);
    const pr = p.eyes > 1.25 ? 7 : 10;
    return (
      <g>
        <ellipse cx={cx} cy={eyeY} rx={19 * Math.min(1.25, p.eyes)} ry={ry} fill="#fff" stroke={OUT} strokeWidth={5} />
        {blink > 0.3 ? (
          <g>
            <circle cx={cx + p.look * 7} cy={eyeY + 3} r={pr} fill={OUT} />
            <circle cx={cx + p.look * 7 + 3} cy={eyeY - 1} r={3} fill="#fff" />
          </g>
        ) : null}
      </g>
    );
  };
  const brow = (side: -1 | 1) => {
    const cx = side * 37;
    const y = eyeY - 38 - browLift;
    const a = side === -1 ? -p.brow * 16 : p.brow * 16;
    return <rect x={cx - 20} y={y - 5} width={40} height={10} rx={5} fill={HAIR} transform={`rotate(${a} ${cx} ${y})`} />;
  };
  const mouthY = -628;
  const mouth =
    p.mouth > 0.06 ? (
      <g>
        <ellipse cx={0} cy={mouthY + 4} rx={20 + 8 * p.mouth} ry={5 + 22 * p.mouth} fill="#5B1717" stroke={OUT} strokeWidth={5} />
        <ellipse cx={0} cy={mouthY + 8 + 14 * p.mouth} rx={11 + 4 * p.mouth} ry={4 + 6 * p.mouth} fill="#F472B6" />
      </g>
    ) : (
      <path d={`M-28 ${mouthY} Q0 ${mouthY + p.smile * 26} 28 ${mouthY}`} fill="none" stroke={OUT} strokeWidth={7} strokeLinecap="round" />
    );
  return (
    <g>
      {eye(-1)}
      {eye(1)}
      {brow(-1)}
      {brow(1)}
      <path d="M-3 -668 Q12 -650 -2 -646" fill="none" stroke={SKIN_DARK} strokeWidth={5} strokeLinecap="round" />
      <ellipse cx={-64} cy={-646} rx={15} ry={9} fill="#F472B6" opacity={0.35} />
      <ellipse cx={64} cy={-646} rx={15} ry={9} fill="#F472B6" opacity={0.35} />
      {mouth}
    </g>
  );
}

function Head({ p }: { p: Pose }) {
  const ai = p.outfit === "ai";
  return (
    <g transform={`rotate(${p.headTilt} 0 -600)`}>
      <rect x={-22} y={-610} width={44} height={52} fill={SKIN_DARK} stroke={OUT} strokeWidth={SW} />
      <circle cx={-100} cy={-676} r={19} fill={SKIN} stroke={OUT} strokeWidth={SW} />
      <circle cx={100} cy={-676} r={19} fill={SKIN} stroke={OUT} strokeWidth={SW} />
      <circle cx={0} cy={-680} r={100} fill={SKIN} stroke={OUT} strokeWidth={SW} />
      {/* hair with a quiff (combed flat for B.Com) */}
      <path
        d={
          p.outfit === "bcom"
            ? "M-100 -688 C-108 -790 108 -800 100 -688 C90 -732 50 -752 -10 -744 C-60 -746 -88 -724 -100 -688 Z"
            : "M-101 -684 C-112 -800 96 -812 101 -684 C92 -730 64 -748 28 -742 C40 -770 6 -778 -22 -756 C-50 -760 -86 -730 -101 -684 Z"
        }
        fill={HAIR}
        stroke={OUT}
        strokeWidth={SW}
      />
      <Face p={p} />
      {ai ? (
        <g>
          <rect x={-66} y={-714} width={58} height={46} rx={14} fill="rgba(34,211,238,0.12)" stroke={OUT} strokeWidth={7} />
          <rect x={8} y={-714} width={58} height={46} rx={14} fill="rgba(34,211,238,0.12)" stroke={OUT} strokeWidth={7} />
          <path d="M-8 -694 L8 -694" stroke={OUT} strokeWidth={7} />
          <path d="M-46 -706 L-30 -706" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
          <path d="M28 -706 L44 -706" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
        </g>
      ) : null}
      <Hat outfit={p.outfit} />
      {p.sweat > 0
        ? [0, 1].map((i) => {
            const t = ((p.frame * 2 + i * 23) % 40) / 40;
            return (
              <path
                key={i}
                d={`M${92 + i * 18} ${-760 + t * 70} q10 18 0 26 q-10 -8 0 -26 z`}
                fill="#7DD3FC"
                stroke={OUT}
                strokeWidth={3}
                opacity={p.sweat * (1 - t)}
              />
            );
          })
        : null}
    </g>
  );
}

export function Golu({ p }: { p: Pose }) {
  const look = LOOKS[p.outfit];
  const leg = Math.sin(p.walkPhase) * 26 * p.walkAmp;
  const breathe = 1 + 0.012 * Math.sin(p.frame * 0.18);
  const sx = p.s * (1 + 0.08 * p.squash);
  const sy = p.s * (1 - 0.1 * p.squash) * breathe;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {/* contact shadow stays on the floor while Golu jumps */}
      <ellipse cx={p.x} cy={p.y + 6} rx={150 * p.s * (1 + p.lift / 600)} ry={22 * p.s} fill="rgba(0,0,0,0.25)" />
      <g transform={`translate(${p.x} ${p.y + p.lift}) scale(${sx} ${sy}) rotate(${p.lean} 0 -300)`}>
        {p.outfit === "ai" ? (
          // headphones resting on the neck sit behind the arms
          <path d="M-70 -580 C-70 -530 70 -530 70 -580" fill="none" stroke="#111827" strokeWidth={12} />
        ) : null}
        <Leg side={-1} angle={leg} look={look} />
        <Leg side={1} angle={-leg} look={look} />
        <Torso outfit={p.outfit} look={look} frame={p.frame} />
        {p.outfit === "ai" ? (
          <g>
            <rect x={-86} y={-596} width={30} height={42} rx={12} fill="#22D3EE" stroke={OUT} strokeWidth={SW} />
            <rect x={56} y={-596} width={30} height={42} rx={12} fill="#22D3EE" stroke={OUT} strokeWidth={SW} />
          </g>
        ) : null}
        <Head p={p} />
        <ArmRig side={-1} arm={p.armL} look={look} item="none" frame={p.frame} outfit={p.outfit} />
        <ArmRig side={1} arm={p.armR} look={look} item={p.itemR} frame={p.frame} outfit={p.outfit} />
      </g>
    </svg>
  );
}
