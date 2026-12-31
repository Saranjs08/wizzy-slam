import { motion } from 'framer-motion';

const FLOATING_3D_ORBS = [
  {
    size: 'w-28 h-28',
    x: '5%',
    y: '14%',
    gradient: 'radial-gradient(circle at 30% 30%, #fde047, #f97316 55%, #7c2d12)',
    delay: 0,
  },
  {
    size: 'w-36 h-36',
    x: '86%',
    y: '12%',
    gradient: 'radial-gradient(circle at 30% 30%, #5eead4, #0ea5e9 55%, #0f172a)',
    delay: 0.8,
  },
  {
    size: 'w-24 h-24',
    x: '10%',
    y: '72%',
    gradient: 'radial-gradient(circle at 30% 30%, #fda4af, #e11d48 58%, #4c0519)',
    delay: 1.5,
  },
  {
    size: 'w-32 h-32',
    x: '82%',
    y: '68%',
    gradient: 'radial-gradient(circle at 30% 30%, #d8b4fe, #7c3aed 58%, #2e1065)',
    delay: 1.1,
  },
];

const FLOATING_ITEMS = [
  { emoji: '✨', x: '18%', y: '22%', size: 'text-2xl', delay: 0.3 },
  { emoji: '📸', x: '91%', y: '44%', size: 'text-2xl', delay: 1.2 },
  { emoji: '🧡', x: '48%', y: '8%', size: 'text-xl', delay: 0.6 },
  { emoji: '💌', x: '74%', y: '86%', size: 'text-2xl', delay: 1.8 },
];

export default function FloatingDecor() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {/* 3D Perspective Floor Grid */}
      <div className="bg-3d-grid absolute inset-x-0 bottom-0 h-[55vh]" />

      {/* Ambient Depth Glows */}
      <div className="absolute -top-32 -left-32 w-[28rem] h-[28rem] rounded-full bg-teal-400/20 blur-3xl" />
      <div className="absolute top-1/3 -right-32 w-[28rem] h-[28rem] rounded-full bg-rose-500/20 blur-3xl" />
      <div className="absolute -bottom-24 left-1/3 w-[28rem] h-[28rem] rounded-full bg-amber-400/15 blur-3xl" />

      {/* 3D Shaded Floating Spheres (Subtle & Clean at Edges) */}
      {FLOATING_3D_ORBS.map((orb, idx) => (
        <motion.div
          key={`orb-${idx}`}
          className={`absolute rounded-full opacity-30 shadow-[0_25px_50px_rgba(0,0,0,0.45)] ${orb.size}`}
          style={{
            left: orb.x,
            top: orb.y,
            background: orb.gradient,
          }}
          animate={{
            y: [0, -20, 0, 14, 0],
            rotateX: [0, 18, 0, -14, 0],
            rotateY: [0, 22, 0, -18, 0],
            scale: [1, 1.05, 1, 0.97, 1],
          }}
          transition={{
            duration: 8 + idx * 1.3,
            repeat: Infinity,
            delay: orb.delay,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* 3D Floating Sticker Badges */}
      {FLOATING_ITEMS.map((item, idx) => (
        <motion.div
          key={idx}
          className={`absolute select-none opacity-45 drop-shadow-[0_10px_12px_rgba(0,0,0,0.6)] ${item.size}`}
          style={{ left: item.x, top: item.y }}
          animate={{
            y: [0, -14, 0, 10, 0],
            rotate: [-8, 10, -5, 8, -8],
          }}
          transition={{
            duration: 6 + (idx % 3),
            repeat: Infinity,
            delay: item.delay,
            ease: 'easeInOut',
          }}
        >
          {item.emoji}
        </motion.div>
      ))}
    </div>
  );
}
