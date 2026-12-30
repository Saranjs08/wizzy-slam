import { motion } from 'framer-motion';

const FLOATING_ITEMS = [
  { emoji: '✨', x: '6%', y: '16%', size: 'text-xl', delay: 0 },
  { emoji: '📸', x: '91%', y: '20%', size: 'text-2xl', delay: 0.7 },
  { emoji: '🧡', x: '14%', y: '74%', size: 'text-xl', delay: 1.4 },
  { emoji: '🔥', x: '85%', y: '68%', size: 'text-xl', delay: 2.1 },
  { emoji: '✍️', x: '92%', y: '48%', size: 'text-xl', delay: 0.4 },
  { emoji: '💌', x: '77%', y: '88%', size: 'text-xl', delay: 0.9 },
];

export default function FloatingDecor() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {/* Soft ambient radial glows */}
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-orange-500/10 blur-3xl" />
      <div className="absolute top-1/3 -right-32 w-96 h-96 rounded-full bg-rose-500/10 blur-3xl" />
      <div className="absolute -bottom-32 left-1/3 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl" />

      {FLOATING_ITEMS.map((item, idx) => (
        <motion.div
          key={idx}
          className={`absolute select-none opacity-25 ${item.size}`}
          style={{ left: item.x, top: item.y }}
          animate={{
            y: [0, -14, 0, 10, 0],
            rotate: [-5, 6, -3, 5, -5],
          }}
          transition={{
            duration: 7 + (idx % 3),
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
