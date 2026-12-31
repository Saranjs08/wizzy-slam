import { motion } from 'framer-motion';

export const ANIMATED_THEMES = {
  aurora: {
    id: 'aurora',
    label: 'Aurora 3D',
    emoji: '🌌',
    bgClass: 'bg-gradient-to-br from-[#0b2530] via-[#17153b] to-[#3a1030]',
    glowA: 'bg-teal-400/25',
    glowB: 'bg-rose-500/25',
    glowC: 'bg-amber-400/20',
    orbs: [
      'radial-gradient(circle at 30% 30%, #fde047, #f97316 55%, #7c2d12)',
      'radial-gradient(circle at 30% 30%, #5eead4, #0ea5e9 55%, #0f172a)',
      'radial-gradient(circle at 30% 30%, #fda4af, #e11d48 58%, #4c0519)',
      'radial-gradient(circle at 30% 30%, #d8b4fe, #7c3aed 58%, #2e1065)',
    ],
    stickers: ['✨', '📸', '🧡', '💌'],
  },
  cyber: {
    id: 'cyber',
    label: 'Cyber Neon',
    emoji: '⚡',
    bgClass: 'bg-gradient-to-br from-[#090d24] via-[#1e0b36] to-[#082f49]',
    glowA: 'bg-cyan-400/25',
    glowB: 'bg-fuchsia-500/25',
    glowC: 'bg-indigo-400/20',
    orbs: [
      'radial-gradient(circle at 30% 30%, #67e8f9, #06b6d4 55%, #164e63)',
      'radial-gradient(circle at 30% 30%, #f0abfc, #c026d3 55%, #4a044e)',
      'radial-gradient(circle at 30% 30%, #93c5fd, #2563eb 58%, #1e1b4b)',
      'radial-gradient(circle at 30% 30%, #fde047, #eab308 58%, #422006)',
    ],
    stickers: ['⚡', '🎮', '💎', '🚀'],
  },
  sunset: {
    id: 'sunset',
    label: 'Golden Sunset',
    emoji: '🌅',
    bgClass: 'bg-gradient-to-br from-[#2a1215] via-[#3b1526] to-[#1c102b]',
    glowA: 'bg-orange-400/25',
    glowB: 'bg-amber-300/20',
    glowC: 'bg-pink-500/20',
    orbs: [
      'radial-gradient(circle at 30% 30%, #fef08a, #f97316 55%, #7c2d12)',
      'radial-gradient(circle at 30% 30%, #fda4af, #f43f5e 55%, #4c0519)',
      'radial-gradient(circle at 30% 30%, #fcd34d, #d97706 58%, #451a03)',
      'radial-gradient(circle at 30% 30%, #f9a8d4, #db2777 58%, #500724)',
    ],
    stickers: ['🌅', '🔥', '✨', '❤️'],
  },
  starlight: {
    id: 'starlight',
    label: 'Emerald Stars',
    emoji: '🌠',
    bgClass: 'bg-gradient-to-br from-[#042422] via-[#0a192f] to-[#132a13]',
    glowA: 'bg-emerald-400/25',
    glowB: 'bg-teal-300/20',
    glowC: 'bg-lime-400/15',
    orbs: [
      'radial-gradient(circle at 30% 30%, #6ee7b7, #10b981 55%, #064e3b)',
      'radial-gradient(circle at 30% 30%, #5eead4, #0d9488 55%, #134e4a)',
      'radial-gradient(circle at 30% 30%, #bef264, #65a30d 58%, #1a2e05)',
      'radial-gradient(circle at 30% 30%, #93c5fd, #0284c7 58%, #0c4a6e)',
    ],
    stickers: ['🌠', '🌿', '💫', '📖'],
  },
};

const ORB_POSITIONS = [
  { size: 'w-28 h-28', x: '4%', y: '14%', delay: 0 },
  { size: 'w-36 h-36', x: '86%', y: '12%', delay: 0.8 },
  { size: 'w-24 h-24', x: '9%', y: '72%', delay: 1.5 },
  { size: 'w-32 h-32', x: '82%', y: '68%', delay: 1.1 },
];

const STICKER_POSITIONS = [
  { x: '18%', y: '22%', size: 'text-2xl', delay: 0.3 },
  { x: '91%', y: '44%', size: 'text-2xl', delay: 1.2 },
  { x: '48%', y: '8%', size: 'text-xl', delay: 0.6 },
  { x: '74%', y: '86%', size: 'text-2xl', delay: 1.8 },
];

const STARS = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 19 + 7) % 94}%`,
  top: `${(i * 23 + 11) % 88}%`,
  delay: (i % 5) * 0.6,
  duration: 2.5 + (i % 3),
}));

export default function FloatingDecor({ themeKey = 'aurora' }) {
  const theme = ANIMATED_THEMES[themeKey] || ANIMATED_THEMES.aurora;

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {/* 3D Perspective Floor Grid */}
      <div className="bg-3d-grid absolute inset-x-0 bottom-0 h-[55vh]" />

      {/* Animated Breathing Aurora Glows */}
      <motion.div
        animate={{ scale: [1, 1.18, 1], x: [0, 30, 0], y: [0, 20, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute -top-32 -left-32 w-[30rem] h-[30rem] rounded-full blur-3xl ${theme.glowA}`}
      />
      <motion.div
        animate={{ scale: [1.1, 0.95, 1.1], x: [0, -25, 0], y: [0, -15, 0] }}
        transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute top-1/3 -right-32 w-[30rem] h-[30rem] rounded-full blur-3xl ${theme.glowB}`}
      />
      <motion.div
        animate={{ scale: [0.95, 1.15, 0.95], y: [0, -25, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute -bottom-24 left-1/3 w-[28rem] h-[28rem] rounded-full blur-3xl ${theme.glowC}`}
      />

      {/* Twinkling Animated Particles */}
      {STARS.map((star, i) => (
        <motion.div
          key={`star-${i}`}
          className="absolute w-1.5 h-1.5 rounded-full bg-white/50"
          style={{ left: star.left, top: star.top }}
          animate={{ opacity: [0.15, 0.85, 0.15], scale: [0.8, 1.4, 0.8] }}
          transition={{
            duration: star.duration,
            repeat: Infinity,
            delay: star.delay,
          }}
        />
      ))}

      {/* 3D Shaded Floating Spheres */}
      {ORB_POSITIONS.map((orb, idx) => (
        <motion.div
          key={`orb-${idx}`}
          className={`absolute rounded-full opacity-35 shadow-[0_25px_50px_rgba(0,0,0,0.45)] ${orb.size}`}
          style={{
            left: orb.x,
            top: orb.y,
            background: theme.orbs[idx],
          }}
          animate={{
            y: [0, -22, 0, 14, 0],
            rotateX: [0, 18, 0, -14, 0],
            rotateY: [0, 22, 0, -18, 0],
            scale: [1, 1.06, 1, 0.96, 1],
          }}
          transition={{
            duration: 8 + idx * 1.3,
            repeat: Infinity,
            delay: orb.delay,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* 3D Floating Theme Stickers */}
      {STICKER_POSITIONS.map((item, idx) => (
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
          {theme.stickers[idx]}
        </motion.div>
      ))}
    </div>
  );
}
