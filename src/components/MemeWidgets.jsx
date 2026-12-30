import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Flame, RotateCw, X, Dices } from 'lucide-react';
import {
  RANDOM_PROMPTS,
  RANDOM_ROASTS,
  SPIN_WHEEL_QUESTIONS,
} from '../data/slamData';
import { soundFX } from '../utils/soundEffects';

export function VibeStampCard({ caption, selected, onSelect }) {
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => {
        soundFX.playBoing();
        onSelect(caption.text);
      }}
      className={`relative text-left rounded-2xl p-3.5 border-2 transition-all cursor-pointer ${
        selected
          ? 'border-orange-500 bg-orange-50 shadow-md ring-2 ring-orange-300/60'
          : 'border-slate-200 bg-white hover:border-orange-300 shadow-sm'
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-11 h-11 rounded-xl bg-gradient-to-br ${caption.color} flex items-center justify-center text-xl shrink-0 shadow`}
        >
          {caption.badge}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 mb-0.5">
            <span className="text-[10px] font-bold tracking-wider uppercase text-slate-500">
              {caption.mood} Vibe
            </span>
            {selected && (
              <span className="text-[10px] font-bold text-orange-700 bg-orange-200 px-2 py-0.5 rounded-full">
                Stamped ✓
              </span>
            )}
          </div>
          <p className="font-bold text-sm text-slate-900 leading-snug">
            {caption.text}
          </p>
        </div>
      </div>
    </motion.button>
  );
}

export function ComedyToolboxModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('prompt');
  const [promptIdx, setPromptIdx] = useState(0);
  const [roastIdx, setRoastIdx] = useState(0);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [wheelResult, setWheelResult] = useState(null);
  const [isSpinning, setIsSpinning] = useState(false);

  if (!isOpen) return null;

  const currentPrompt = RANDOM_PROMPTS[promptIdx];
  const currentRoast = RANDOM_ROASTS[roastIdx];

  const handleNextPrompt = () => {
    soundFX.playBoing();
    setPromptIdx((prev) => (prev + 1) % RANDOM_PROMPTS.length);
  };

  const handleNextRoast = () => {
    soundFX.playRoastSizzle();
    setRoastIdx((prev) => (prev + 1) % RANDOM_ROASTS.length);
  };

  const handleSpinWheel = () => {
    if (isSpinning) return;
    soundFX.playPop();
    setIsSpinning(true);
    const extraSpins = 1080 + Math.floor(Math.random() * 720);
    const nextRot = wheelRotation + extraSpins;
    setWheelRotation(nextRot);
    setTimeout(() => {
      const picked =
        SPIN_WHEEL_QUESTIONS[
          Math.floor(Math.random() * SPIN_WHEEL_QUESTIONS.length)
        ];
      setWheelResult(picked);
      setIsSpinning(false);
      soundFX.playFanfare();
    }, 1100);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.92, y: 18 }}
          animate={{ scale: 1, y: 0 }}
          className="w-full max-w-lg rounded-3xl bg-[#151c2c] border border-slate-700 text-white p-6 shadow-2xl relative"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 hover:bg-slate-700 transition cursor-pointer"
            aria-label="Close fun toolbox"
          >
            <X className="w-5 h-5" />
          </button>

          <h3 className="font-display text-2xl font-bold flex items-center gap-2 mb-4 text-amber-300">
            <span>🎲</span> Wizzy&apos;s Fun &amp; Roast Box
          </h3>

          <div className="flex gap-2 mb-5">
            {[
              { id: 'prompt', label: 'Icebreaker', icon: Sparkles },
              { id: 'wheel', label: 'Spin Wheel', icon: RotateCw },
              { id: 'roast', label: 'Roast Gen', icon: Flame },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    soundFX.playPop();
                    setActiveTab(tab.id);
                  }}
                  className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-orange-500 text-white shadow'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === 'prompt' && (
            <div className="dot-grid-paper text-slate-900 rounded-2xl p-6 text-center">
              <div className="text-4xl mb-2">{currentPrompt.emoji}</div>
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-slate-900 text-amber-300 mb-3">
                {currentPrompt.speaker} • {currentPrompt.tag}
              </span>
              <p className="font-display text-lg font-bold text-slate-800 mb-5">
                &quot;{currentPrompt.line}&quot;
              </p>
              <button
                onClick={handleNextPrompt}
                className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 transition inline-flex items-center gap-2 cursor-pointer"
              >
                <Dices className="w-4 h-4" /> Next Prompt
              </button>
            </div>
          )}

          {activeTab === 'wheel' && (
            <div className="bg-slate-900/70 rounded-2xl p-5 text-center border border-slate-700">
              <div className="relative w-36 h-36 mx-auto mb-4 flex items-center justify-center">
                <div className="absolute -top-2 z-10 text-2xl">🔻</div>
                <motion.div
                  animate={{ rotate: wheelRotation }}
                  transition={{ duration: 1.1, ease: 'easeOut' }}
                  className="w-32 h-32 rounded-full border-4 border-amber-300 bg-gradient-to-tr from-orange-500 via-rose-500 to-amber-400 flex items-center justify-center shadow-xl"
                >
                  <span className="text-3xl">🎡</span>
                </motion.div>
              </div>
              {wheelResult ? (
                <div className="bg-amber-300 text-slate-950 rounded-xl p-3 font-bold mb-4">
                  {wheelResult}
                </div>
              ) : (
                <p className="text-slate-300 text-sm mb-4">
                  Spin the wheel for a bonus friendship dare or question!
                </p>
              )}
              <button
                onClick={handleSpinWheel}
                disabled={isSpinning}
                className="px-6 py-2.5 rounded-xl bg-amber-300 text-slate-950 font-bold text-sm hover:bg-amber-200 transition cursor-pointer disabled:opacity-60"
              >
                {isSpinning ? 'Spinning...' : 'Spin Wheel! 🎡'}
              </button>
            </div>
          )}

          {activeTab === 'roast' && (
            <div className="bg-gradient-to-br from-orange-500/15 to-rose-500/15 border border-orange-400/30 rounded-2xl p-6 text-center">
              <div className="text-4xl mb-2">🔥🌶️</div>
              <p className="font-display text-lg font-bold text-amber-200 mb-5">
                &quot;{currentRoast}&quot;
              </p>
              <button
                onClick={handleNextRoast}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 text-white font-bold text-sm hover:opacity-95 transition inline-flex items-center gap-2 cursor-pointer"
              >
                <Flame className="w-4 h-4" /> Generate Another Roast
              </button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
