import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Heart, ShieldCheck, Sparkles, Lock } from 'lucide-react';
import {
  getPublicWallEntries,
  isRevealUnlocked,
  REVEAL_MS,
} from '../services/slamService';

export default function PublicFriendsWall({ onBackHome }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unlocked, setUnlocked] = useState(() => isRevealUnlocked());
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const tick = setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (current >= REVEAL_MS) setUnlocked(true);
    }, 1000);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    if (!unlocked) {
      setLoading(false);
      return;
    }
    setLoading(true);
    getPublicWallEntries()
      .then(setEntries)
      .finally(() => setLoading(false));
  }, [unlocked]);

  const diff = Math.max(0, REVEAL_MS - nowMs);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  return (
    <div className="relative z-10 max-w-6xl mx-auto px-4 pt-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <button
          onClick={onBackHome}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm inline-flex items-center gap-2 transition cursor-pointer border border-slate-700"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Slam Book
        </button>

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
          <ShieldCheck className="w-4 h-4" /> Private messages &amp; photos are hidden
        </div>
      </div>

      <div className="text-center mb-10">
        <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-white mb-2">
          Public Friends Wall ❤️
        </h2>
        <p className="font-hand text-2xl text-amber-300">
          {unlocked
            ? "Approved highlights from Wizzy's gang!"
            : 'Sealed until End of Jan 4 IST!'}
        </p>
      </div>

      {!unlocked ? (
        <div className="max-w-lg mx-auto rounded-3xl bg-[#151c2c] border border-slate-800 p-8 text-center text-white shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-amber-400/15 text-amber-300 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7" />
          </div>
          <h3 className="font-display text-2xl font-bold mb-2">
            No Peeking Yet! 🤫
          </h3>
          <p className="text-sm text-slate-400 mb-5">
            Nobody—not even Wizzy—can view anyone&apos;s slam book until{' '}
            <strong className="text-amber-300">Jan 4 ends (11:59 PM IST)</strong>.
          </p>
          <div className="inline-block px-5 py-3 rounded-2xl bg-slate-900 border border-slate-700 font-bold text-lg text-amber-300">
            {days}d : {hours}h : {mins}m : {secs}s
          </div>
        </div>
      ) : loading ? (
        <div className="text-center text-slate-400 text-lg py-12">
          Loading Friends Wall... 📖
        </div>
      ) : entries.length === 0 ? (
        <div className="max-w-md mx-auto rounded-3xl bg-[#151c2c] border border-slate-800 p-8 text-center text-white">
          <Sparkles className="w-10 h-10 text-amber-300 mx-auto mb-3" />
          <p className="font-display text-lg font-bold">
            No approved public highlights yet!
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Wizzy can approve fun public snippets from the Owner Vault.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {entries.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="dot-grid-paper rounded-3xl p-6 text-slate-900 relative"
            >
              <div className="kraft-tape absolute -top-2.5 left-1/2 -translate-x-1/2 w-20 h-5 rounded-sm rotate-1" />

              <div className="flex items-center justify-between mb-3">
                <h3 className="font-hand text-3xl font-bold text-slate-900">
                  {item.friendName}
                </h3>
                <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
              </div>

              <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-900 text-amber-300 mb-3">
                🏷️ {item.funnyTitle}
              </span>

              <div className="space-y-2.5 text-sm">
                {item.threeWords && (
                  <p>
                    <strong className="text-slate-900">3 Words:</strong>{' '}
                    <span className="highlight-coral font-semibold">
                      {item.threeWords}
                    </span>
                  </p>
                )}
                {item.roast && (
                  <p className="bg-orange-50 border border-orange-200 rounded-xl p-2.5 font-note text-base">
                    🔥 &quot;{item.roast}&quot;
                  </p>
                )}
                {item.movieTitle && (
                  <p>
                    <strong className="text-slate-900">Movie Title:</strong>{' '}
                    🎬 {item.movieTitle}
                  </p>
                )}
                {item.friendshipLine && (
                  <p className="italic text-slate-700 border-l-4 border-orange-400 pl-2.5">
                    &quot;{item.friendshipLine}&quot;
                  </p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-300 text-right font-hand text-xl text-slate-700">
                — {item.signature}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
