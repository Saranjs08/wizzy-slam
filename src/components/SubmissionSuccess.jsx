import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Home, Copy, Check, Heart } from 'lucide-react';

export default function SubmissionSuccess({ submission, isEdit, onBackHome }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const duration = 2600;
    const end = Date.now() + duration;
    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#f97316', '#fb7185', '#fde047', '#10b981'],
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#f97316', '#fb7185', '#fde047', '#10b981'],
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  }, []);

  const copyCode = () => {
    navigator.clipboard?.writeText(submission.editCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative z-10 max-w-2xl mx-auto px-4 py-12 text-center">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 180 }}
        className="dot-grid-paper rounded-3xl p-7 sm:p-10 text-slate-900 shadow-2xl"
      >
        <div className="text-6xl mb-3">🎉😂📖</div>
        <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900 mb-2">
          DEI! UN KADAMAIYA NERAVERTHITTA! 😂
        </h2>
        <p className="font-note text-xl text-orange-600 font-bold mb-6">
          {isEdit
            ? 'Un updated answers successfully save aayiduchu!'
            : 'Un answers successfully en slam book-la save aayiduchu!'}
        </p>

        {/* Thank-You Card */}
        <div className="rounded-2xl bg-[#151c2c] p-6 text-white shadow-xl mb-6 border border-slate-800">
          <div className="flex items-center justify-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-widest mb-2">
            <Heart className="w-4 h-4 fill-amber-300" /> Official Thank-You Card
          </div>
          <h3 className="font-hand text-4xl font-bold mb-2">
            Thank you, {submission.friendName}! 🧡
          </h3>
          <p className="text-sm text-slate-300 max-w-md mx-auto">
            &quot;Nalla ezhuthunaalum seri, roast panninaalum seri... ellame Jan 3 evening 6:00 PM-ku dhan open aagum! Can&apos;t wait to read it!&quot; — Wizzy
          </p>

          <div className="mt-5 inline-flex items-center gap-3 bg-slate-800 px-4 py-2.5 rounded-xl border border-slate-700">
            <div className="text-left">
              <div className="text-[10px] uppercase tracking-wider text-amber-300 font-bold">
                Your Secret Edit Code
              </div>
              <div className="text-lg font-bold tracking-wider">
                {submission.editCode}
              </div>
            </div>
            <button
              type="button"
              onClick={copyCode}
              className="p-2 rounded-lg bg-orange-500 text-white hover:bg-orange-400 transition cursor-pointer"
              title="Copy edit code"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Save this code if you want to edit your answers before Day 30!
          </p>
        </div>

        <button
          type="button"
          onClick={onBackHome}
          className="px-7 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-base inline-flex items-center gap-2 shadow-lg transition cursor-pointer"
        >
          <Home className="w-4 h-4" /> Return to Home
        </button>
      </motion.div>
    </div>
  );
}
