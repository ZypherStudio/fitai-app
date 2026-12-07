import React, { useEffect, useState } from 'react';

interface ExerciseVisualProps {
  name: string;
  muscleGroup: string;
  isDone?: boolean;
  size?: 'sm' | 'lg';
}

type MotionType =
  | 'bench'
  | 'squat'
  | 'pushup'
  | 'pullup'
  | 'row'
  | 'curl'
  | 'lateral'
  | 'plank'
  | 'legraise'
  | 'jacks'
  | 'climber';

function detectMotion(name: string, muscleGroup: string): MotionType {
  const n = name.toLowerCase();
  if (n.includes('bench') || n.includes('incline') || n.includes('chest') || n.includes('fly')) return 'bench';
  if (n.includes('şınav') || n.includes('push-up') || n.includes('pushup')) return 'pushup';
  if (n.includes('squat') || n.includes('lunge') || n.includes('leg press') || n.includes('deadlift') || n.includes('rdl')) return 'squat';
  if (n.includes('barfiks') || n.includes('pull-up') || n.includes('pulldown')) return 'pullup';
  if (n.includes('row') || n.includes('face pull')) return 'row';
  if (n.includes('lateral') || n.includes('shoulder press')) return 'lateral';
  if (n.includes('curl') || n.includes('triceps') || n.includes('skull') || n.includes('extension')) return 'curl';
  if (n.includes('leg raise') || n.includes('hollow')) return 'legraise';
  if (n.includes('plank') || n.includes('twist')) return 'plank';
  if (n.includes('mountain')) return 'climber';
  if (n.includes('jump') || n.includes('burpee') || n.includes('ip') || muscleGroup === 'Kardiyo') return 'jacks';
  if (muscleGroup === 'Göğüs') return 'bench';
  if (muscleGroup === 'Bacak') return 'squat';
  if (muscleGroup === 'Sırt') return 'pullup';
  if (muscleGroup === 'Karın') return 'plank';
  return 'curl';
}

/**
 * Joint-based 60fps biomechanical stickman animation.
 * Smoothly interpolates limb joints (shoulders, elbows, hips, knees) through real exercise phases.
 */
export const ExerciseVisual: React.FC<ExerciseVisualProps> = ({
  name,
  muscleGroup,
  isDone = false,
  size = 'sm',
}) => {
  const [phase, setPhase] = useState(0); // 0..1 smooth oscillation
  const motion = detectMotion(name, muscleGroup);

  useEffect(() => {
    let rafId: number;
    const speed = motion === 'jacks' || motion === 'climber' ? 0.0055 : 0.0028;
    const tick = (now: number) => {
      // Smooth ease-in-out oscillation between 0 and 1
      const p = (Math.sin(now * speed) + 1) / 2;
      setPhase(p);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [motion]);

  const accent = isDone ? '#16C784' : '#F05273';
  const dark = '#1F2937';
  const bg = isDone ? 'bg-[#E8FAF2]' : 'bg-[#FFF0F3]';
  const boxClass = size === 'lg' ? 'w-48 h-48 rounded-3xl' : 'w-14 h-14 rounded-2xl';
  const svgClass = size === 'lg' ? 'w-40 h-40' : 'w-12 h-12';

  const lerp = (a: number, b: number) => a + (b - a) * phase;

  return (
    <div className={`${boxClass} ${bg} flex items-center justify-center shrink-0 border border-black/5 overflow-hidden`}>
      <svg viewBox="0 0 80 80" className={svgClass}>
        {/* BENCH PRESS: lying on bench, elbows bend & press barbell up/down */}
        {motion === 'bench' && (() => {
          const barY = lerp(34, 16);
          const elbowX = lerp(34, 38);
          const elbowY = lerp(47, 30);
          return (
            <g>
              {/* Bench */}
              <rect x="14" y="48" width="44" height="5" rx="2.5" fill="#9CA3AF" />
              <path d="M22 53v13M50 53v13" stroke="#9CA3AF" strokeWidth="3.5" strokeLinecap="round" />
              {/* Lifter lying */}
              <circle cx="20" cy="40" r="4.5" fill={dark} />
              <path d="M24 44h28l6 14" fill="none" stroke={dark} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
              {/* Upper arm & forearm bending */}
              <path d={`M30 44 L${elbowX} ${elbowY} L34 ${barY}`} fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              {/* Barbell */}
              <path d={`M18 ${barY}h32`} stroke={dark} strokeWidth="3" strokeLinecap="round" />
              <rect x="15" y={barY - 6} width="5" height="12" rx="2" fill={accent} />
              <rect x="48" y={barY - 6} width="5" height="12" rx="2" fill={accent} />
            </g>
          );
        })()}

        {/* SQUAT / DEADLIFT: hips drop back, knees bend forward, arms hold bar */}
        {motion === 'squat' && (() => {
          const hipX = lerp(36, 28);
          const hipY = lerp(38, 50);
          const shoulderX = lerp(38, 36);
          const shoulderY = lerp(21, 34);
          const headX = lerp(39, 38);
          const headY = lerp(13, 25);
          const kneeX = lerp(40, 47);
          const kneeY = lerp(52, 51);
          return (
            <g>
              <path d="M16 68h48" stroke="#D1D5DB" strokeWidth="2.5" strokeLinecap="round" />
              {/* Legs */}
              <path d={`M${hipX} ${hipY} L${kneeX} ${kneeY} L38 67`} fill="none" stroke={accent} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
              {/* Torso */}
              <path d={`M${hipX} ${hipY} L${shoulderX} ${shoulderY}`} stroke={dark} strokeWidth="5" strokeLinecap="round" />
              {/* Head */}
              <circle cx={headX} cy={headY} r="4.8" fill={dark} />
              {/* Arms + Barbell */}
              <path d={`M${shoulderX} ${shoulderY} L${shoulderX + 8} ${shoulderY + 9}`} stroke={accent} strokeWidth="3.5" strokeLinecap="round" />
              <circle cx={shoulderX + 9} cy={shoulderY + 10} r="4" fill={dark} />
            </g>
          );
        })()}

        {/* PUSHUP: straight body pivots on toes, elbows bend */}
        {motion === 'pushup' && (() => {
          const shoulderY = lerp(42, 54);
          const headY = lerp(35, 48);
          const elbowX = lerp(24, 18);
          const elbowY = lerp(52, 57);
          return (
            <g>
              <path d="M10 64h60" stroke="#D1D5DB" strokeWidth="2.5" strokeLinecap="round" />
              {/* Body plank line from toe (64,62) to shoulder */}
              <path d={`M64 62 L28 ${shoulderY}`} stroke={dark} strokeWidth="5" strokeLinecap="round" />
              <circle cx="20" cy={headY} r="4.5" fill={dark} />
              {/* Bending arm */}
              <path d={`M28 ${shoulderY} L${elbowX} ${elbowY} L27 63`} fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        })()}

        {/* PULLUP: hanging on bar, pulling chest to bar with bending elbows */}
        {motion === 'pullup' && (() => {
          const bodyY = lerp(34, 18);
          const elbowX = lerp(31, 22);
          const elbowY = lerp(22, 26);
          const elbowXR = lerp(49, 58);
          return (
            <g>
              <path d="M16 12h48" stroke="#6B7280" strokeWidth="4" strokeLinecap="round" />
              {/* Arms from bar (28,12) & (52,12) to shoulders */}
              <path d={`M28 12 L${elbowX} ${elbowY} L35 ${bodyY + 8}`} fill="none" stroke={accent} strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d={`M52 12 L${elbowXR} ${elbowY} L45 ${bodyY + 8}`} fill="none" stroke={accent} strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
              {/* Head & Torso */}
              <circle cx="40" cy={bodyY} r="4.5" fill={dark} />
              <path d={`M40 ${bodyY + 5}v20l-4 13M40 ${bodyY + 25}l4 13`} fill="none" stroke={dark} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        })()}

        {/* ROW: hinged torso, pulling dumbbell from down to hip */}
        {motion === 'row' && (() => {
          const handX = lerp(46, 34);
          const handY = lerp(55, 38);
          const elbowX = lerp(43, 27);
          const elbowY = lerp(42, 26);
          return (
            <g>
              <path d="M14 68h52" stroke="#D1D5DB" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M32 42l-6 25M32 42l10 25" stroke={dark} strokeWidth="4.5" strokeLinecap="round" />
              <path d="M32 42L48 30" stroke={dark} strokeWidth="5" strokeLinecap="round" />
              <circle cx="53" cy="24" r="4.5" fill={dark} />
              <path d={`M45 32 L${elbowX} ${elbowY} L${handX} ${handY}`} fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={handX} cy={handY} r="3.5" fill={dark} />
            </g>
          );
        })()}

        {/* BICEPS CURL / TRICEPS: forearm curls up & down */}
        {motion === 'curl' && (() => {
          const handX = lerp(24, 31);
          const handY = lerp(48, 25);
          const handXR = lerp(56, 49);
          return (
            <g>
              <path d="M18 68h44" stroke="#D1D5DB" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="40" cy="14" r="5" fill={dark} />
              <path d="M40 20v24l-6 23M40 44l6 23" fill="none" stroke={dark} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
              {/* Left & Right curling arms */}
              <path d={`M34 25L30 39L${handX} ${handY}`} fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={handX} cy={handY} r="3.5" fill={dark} />
              <path d={`M46 25L50 39L${handXR} ${handY}`} fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={handXR} cy={handY} r="3.5" fill={dark} />
            </g>
          );
        })()}

        {/* LATERAL RAISE / SHOULDER PRESS */}
        {motion === 'lateral' && (() => {
          const handX = lerp(28, 16);
          const handY = lerp(44, 24);
          const handXR = lerp(52, 64);
          return (
            <g>
              <path d="M18 68h44" stroke="#D1D5DB" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="40" cy="14" r="5" fill={dark} />
              <path d="M40 20v24l-6 23M40 44l6 23" fill="none" stroke={dark} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d={`M34 25L${handX} ${handY}`} stroke={accent} strokeWidth="4" strokeLinecap="round" />
              <circle cx={handX} cy={handY} r="3.5" fill={dark} />
              <path d={`M46 25L${handXR} ${handY}`} stroke={accent} strokeWidth="4" strokeLinecap="round" />
              <circle cx={handXR} cy={handY} r="3.5" fill={dark} />
            </g>
          );
        })()}

        {/* LEG RAISE: lying flat, legs lift up to 80 deg */}
        {motion === 'legraise' && (() => {
          const footX = lerp(68, 44);
          const footY = lerp(56, 24);
          return (
            <g>
              <path d="M10 62h62" stroke="#D1D5DB" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="18" cy="52" r="4.5" fill={dark} />
              <path d="M22 57h20" stroke={dark} strokeWidth="5" strokeLinecap="round" />
              <path d={`M42 57 L${footX} ${footY}`} stroke={accent} strokeWidth="4.5" strokeLinecap="round" />
            </g>
          );
        })()}

        {/* PLANK: core brace + subtle knee/hip pulse */}
        {motion === 'plank' && (() => {
          const hipY = lerp(42, 44.5);
          return (
            <g>
              <path d="M10 60h60" stroke="#D1D5DB" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="18" cy="36" r="4.5" fill={dark} />
              <path d={`M23 41 L44 ${hipY} L64 58`} fill="none" stroke={dark} strokeWidth="4.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M24 42l-2 16h8" fill="none" stroke={accent} strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d={`M34 ${hipY - 2}h16`} stroke={accent} strokeWidth="3" strokeLinecap="round" strokeDasharray="4 3" />
            </g>
          );
        })()}

        {/* MOUNTAIN CLIMBER: alternating knees driving to chest */}
        {motion === 'climber' && (() => {
          const knee1X = lerp(48, 34);
          const knee1Y = lerp(58, 47);
          const knee2X = lerp(34, 52);
          const knee2Y = lerp(47, 58);
          return (
            <g>
              <path d="M10 62h60" stroke="#D1D5DB" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="20" cy="34" r="4.5" fill={dark} />
              <path d="M25 38l22 10" stroke={dark} strokeWidth="4.8" strokeLinecap="round" />
              <path d="M26 39l-2 21" stroke={dark} strokeWidth="3.8" strokeLinecap="round" />
              <path d={`M47 48 L${knee1X} ${knee1Y} L${knee1X + 8} 60`} fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" />
              <path d={`M47 48 L${knee2X} ${knee2Y} L${knee2X + 8} 60`} fill="none" stroke={dark} strokeWidth="4" strokeLinecap="round" />
            </g>
          );
        })()}

        {/* JUMPING JACKS / CARDIO: arms & legs open and close synchronously */}
        {motion === 'jacks' && (() => {
          const armX = lerp(26, 16);
          const armY = lerp(40, 12);
          const armXR = lerp(54, 64);
          const legSpread = lerp(5, 14);
          const jumpY = lerp(0, -4);
          return (
            <g transform={`translate(0, ${jumpY})`}>
              <path d="M16 70h48" stroke="#D1D5DB" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="40" cy="14" r="4.8" fill={dark} />
              <path d="M40 20v23" stroke={dark} strokeWidth="4.8" strokeLinecap="round" />
              <path d={`M36 24 L${armX} ${armY}`} stroke={accent} strokeWidth="3.8" strokeLinecap="round" />
              <path d={`M44 24 L${armXR} ${armY}`} stroke={accent} strokeWidth="3.8" strokeLinecap="round" />
              <path d={`M40 43 L${40 - legSpread} 66`} stroke={dark} strokeWidth="4.2" strokeLinecap="round" />
              <path d={`M40 43 L${40 + legSpread} 66`} stroke={dark} strokeWidth="4.2" strokeLinecap="round" />
            </g>
          );
        })()}
      </svg>
    </div>
  );
};
