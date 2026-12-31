import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Clock,
  Users,
  Sparkles,
  Lock,
  Heart,
  Edit3,
  PenTool,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { TAMIL_SLOGANS } from '../data/slamData';
import { soundFX } from '../utils/soundEffects';
import { findSubmissionForEdit } from '../services/slamService';

function getTimeLeft(endMs) {
  const diff = Math.max(0, endMs - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  return { days, hours, mins, secs };
}

export default function LandingPage({
  stats,
  onStartSlam,
  onResumeDraft,
  onStartEdit,
  onOpenWall,
  onOpenOwner,
  onOpenToolbox,
}) {
  const [friendName, setFriendName] = useState('');
  const [nameError, setNameError] = useState('');
  const [sloganIdx, setSloganIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(stats.endMs));
  const [savedDraft, setSavedDraft] = useState(() => {
    try {
      const raw = localStorage.getItem('wizzys_slam_draft_v1');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const hasContent =
        Boolean(parsed?.answers && Object.values(parsed.answers).some((v) => String(v || '').trim())) ||
        Boolean(parsed?.rapidFire && Object.keys(parsed.rapidFire).length > 0);
      return hasContent ? parsed : null;
    } catch {
      return null;
    }
  });
  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState('');
  const [editCode, setEditCode] = useState('');
  const [editError, setEditError] = useState('');
  const [editLoading, setEditLoading] = useState(false);

  useEffect(() => {
    const sloganTimer = setInterval(() => {
      setSloganIdx((prev) => (prev + 1) % TAMIL_SLOGANS.length);
    }, 3800);
    return () => clearInterval(sloganTimer);
  }, []);

  useEffect(() => {
    const tick = setInterval(() => {
      setTimeLeft(getTimeLeft(stats.endMs));
    }, 1000);
    return () => clearInterval(tick);
  }, [stats.endMs]);

  const handleOpenBook = (e) => {
    e.preventDefault();
    if (stats.isClosed) return;
    if (!friendName.trim()) {
      setNameError('Dei! First un pera podu machi! 😄');
      soundFX.playBoing();
      return;
    }
    setNameError('');
    soundFX.playPageFlip();
    onStartSlam(friendName.trim());
  };

  const handleVerifyEdit = async (e) => {
    e.preventDefault();
    setEditError('');
    setEditLoading(true);
    try {
      const found = await findSubmissionForEdit(editName, editCode);
      if (!found) {
        setEditError('Name or Edit Code match aagala machi! Check pannu.');
        soundFX.playBoing();
      } else {
        soundFX.playPop();
        setShowEditModal(false);
        onStartEdit(found);
      }
    } catch (err) {
      setEditError(err.message || 'Could not verify edit code.');
    } finally {
      setEditLoading(false);
    }
  };

  return (
    <div className="relative z-10 max-w-6xl mx-auto px-4 pt-6 pb-16">
      {/* Editorial Hero Header */}
      <div className="flex flex-col items-center text-center mb-10">
        <motion.div
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-800/90 border border-slate-700 text-amber-300 font-semibold text-xs tracking-widest uppercase mb-4"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Closes &amp; Reveals End of Jan 4 IST</span>
        </motion.div>

        <motion.h1
          initial={{ y: -12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="font-display text-5xl sm:text-7xl font-extrabold text-white tracking-tight"
        >
          WIZZY&apos;S <span className="text-orange-400 italic">SLAM</span> 📖
        </motion.h1>
        <p className="text-sm sm:text-base font-semibold text-slate-300 tracking-widest mt-1">
          (Sriii)
        </p>

        <p className="font-hand text-2xl sm:text-3xl text-amber-300 mt-3">
          &quot;Enna pathi unakku enna theriyum? Sollitu po! 😂&quot;
        </p>
        <p className="text-slate-400 text-sm sm:text-base mt-1 max-w-xl">
          &quot;Dei! Enna pathi unakku enna theriyum? Vaanga paakalam!&quot;
        </p>
      </div>

      {/* Bento Grid Layout */}
      <div className="grid lg:grid-cols-12 gap-7 items-stretch">
        {/* Left: Warm Cream Editorial Journal Card (3D Tilt) */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          whileHover={{ rotateY: -4, rotateX: 3, y: -4 }}
          transition={{ type: 'spring', stiffness: 200, damping: 18 }}
          style={{ transformPerspective: 1000 }}
          className="lg:col-span-6 flex"
        >
          <div className="dot-grid-paper rounded-3xl p-7 sm:p-9 text-slate-900 w-full flex flex-col justify-between relative overflow-hidden">
            {/* Kraft tape */}
            <div className="kraft-tape absolute top-4 right-8 w-24 h-6 rotate-6 rounded-sm" />

            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="text-xs font-bold uppercase tracking-widest text-orange-600 border border-orange-200 bg-orange-50 px-3 py-1 rounded-full">
                  Issue #01 • Friends Edition
                </span>
                <span className="font-hand text-xl text-slate-500">
                  2026
                </span>
              </div>

              <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 leading-tight mb-4">
                The Official <br />
                <span className="highlight-coral">Slam Book</span> of Wizzy
              </h2>

              {/* Animated Pen Writing Slogan */}
              <div className="flex items-start gap-3 bg-white/80 border border-slate-200 rounded-2xl p-4 mb-6">
                <motion.div
                  animate={{ x: [0, 5, 0], rotate: [0, -10, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                  className="p-2 rounded-xl bg-orange-100 text-orange-600 shrink-0"
                >
                  <PenTool className="w-5 h-5" />
                </motion.div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">
                    Friend&apos;s Rule
                  </div>
                  <motion.p
                    key={sloganIdx}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="font-note text-xl text-slate-800"
                  >
                    &quot;{TAMIL_SLOGANS[sloganIdx]}&quot;
                  </motion.p>
                </div>
              </div>
            </div>

            {/* Chapter Preview Pills */}
            <div className="space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                What&apos;s Inside (8 Chapters):
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  '👋 About You',
                  '❤️ About Me',
                  '🎯 Vibe Check',
                  '🔥 Roast Me',
                  '📸 Polaroid Memories',
                  '⚡ Rapid Fire',
                  '🚀 Future',
                  '💌 Final Letter',
                ].map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 shadow-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right: Stats + Name Entry + Actions */}
        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="lg:col-span-6 flex flex-col justify-between gap-5"
        >
          {/* Stats Bento Row */}
          <div className="grid grid-cols-3 gap-3">
            <div className="card-3d rounded-2xl bg-[#151c2c]/90 backdrop-blur-xl border border-white/10 p-4">
              <div className="flex items-center gap-1.5 text-orange-400 text-[11px] font-bold uppercase mb-1">
                <Clock className="w-3.5 h-3.5" /> Timer
              </div>
              <div className="text-lg sm:text-xl font-bold text-white">
                {stats.isClosed
                  ? 'REVEALED!'
                  : `${timeLeft.days}d ${timeLeft.hours}h`}
              </div>
              <div className="text-[11px] text-slate-400">
                {stats.isClosed ? 'Jan 4 Ended' : `${timeLeft.mins}m ${timeLeft.secs}s`}
              </div>
            </div>

            <div className="card-3d rounded-2xl bg-[#151c2c]/90 backdrop-blur-xl border border-white/10 p-4">
              <div className="flex items-center gap-1.5 text-emerald-400 text-[11px] font-bold uppercase mb-1">
                <Users className="w-3.5 h-3.5" /> Filled
              </div>
              <div className="text-2xl font-bold text-white">
                {stats.totalCompleted}
              </div>
              <div className="text-[11px] text-slate-400">Friends wrote</div>
            </div>

            <div className="card-3d rounded-2xl bg-[#151c2c]/90 backdrop-blur-xl border border-white/10 p-4">
              <div className="flex items-center gap-1.5 text-amber-300 text-[11px] font-bold uppercase mb-1">
                <Calendar className="w-3.5 h-3.5" /> Today
              </div>
              <div className="text-2xl font-bold text-white">
                +{stats.todayCount}
              </div>
              <div className="text-[11px] text-slate-400">Entries today</div>
            </div>
          </div>

          {/* Start Writing Card */}
          {stats.isClosed ? (
            <div className="rounded-3xl bg-gradient-to-br from-amber-300 to-orange-300 text-slate-950 p-7 shadow-xl">
              <h3 className="font-display text-2xl font-bold mb-2">
                🎉 JAN 4 REVEAL IS LIVE!
              </h3>
              <p className="text-sm font-medium mb-5 text-slate-800">
                Submissions closed after Jan 4! All {stats.totalCompleted} friends&apos; memories are now unlocked to read.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={onOpenWall}
                  className="px-5 py-2.5 rounded-xl bg-slate-950 text-white font-bold text-sm hover:bg-slate-800 transition cursor-pointer"
                >
                  View Friends Wall ❤️
                </button>
                <button
                  onClick={onOpenOwner}
                  className="px-5 py-2.5 rounded-xl bg-white text-slate-950 font-bold text-sm hover:bg-slate-100 transition cursor-pointer"
                >
                  Open Owner Vault 🔐
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleOpenBook}
              className="card-3d rounded-3xl bg-[#151c2c]/95 backdrop-blur-md border border-slate-700/80 p-6 sm:p-7 flex-1 flex flex-col justify-center"
            >
              <h3 className="font-display text-2xl font-bold text-white mb-1">
                Ready to write, friend? ✍️
              </h3>
              <p className="text-sm text-slate-400 mb-5">
                Enter your name to open Wizzy&apos;s digital slam book and leave your memories &amp; roasts.
              </p>

              {savedDraft && (
                <div className="mb-5 rounded-2xl bg-amber-300/15 border border-amber-300/40 p-4">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                      💾 Unfinished Draft Saved
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        localStorage.removeItem('wizzys_slam_draft_v1');
                        setSavedDraft(null);
                      }}
                      className="text-[11px] text-slate-400 hover:text-rose-400 underline cursor-pointer"
                    >
                      Discard
                    </button>
                  </div>
                  <p className="text-xs text-slate-200 mb-3">
                    {savedDraft.answers?.p1_name
                      ? `Welcome back, ${savedDraft.answers.p1_name}! `
                      : ''}
                    Continue from Chapter {(savedDraft.pageIdx || 0) + 1} of 8 without losing your answers.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playPageFlip();
                      onResumeDraft(savedDraft);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-amber-300 hover:bg-amber-200 text-slate-950 font-bold text-sm transition cursor-pointer"
                  >
                    Resume Saved Draft ✍️
                  </button>
                </div>
              )}

              <label className="block text-[11px] font-bold uppercase tracking-wider text-orange-400 mb-1.5">
                Your Name
              </label>
              <input
                type="text"
                value={friendName}
                onChange={(e) => setFriendName(e.target.value)}
                placeholder="e.g., Karthik, Divya, Machi..."
                className="w-full px-4 py-3.5 rounded-2xl border border-slate-700 bg-slate-900/90 text-white placeholder-slate-500 focus:border-orange-400 focus:outline-none text-base mb-2"
              />
              {nameError && (
                <p className="text-xs font-bold text-rose-400 mb-3">{nameError}</p>
              )}

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                className="btn-3d-orange w-full mt-2 py-4 px-6 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 text-white font-bold text-base hover:opacity-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                <BookOpen className="w-5 h-5" />
                Open My Slam Book
                <ArrowRight className="w-4 h-4" />
              </motion.button>

              <div className="mt-5 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playPop();
                    setShowEditModal(true);
                  }}
                  className="text-slate-300 hover:text-orange-400 font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit my submitted entry
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playPop();
                    onOpenToolbox();
                  }}
                  className="text-amber-300 hover:text-amber-200 font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Spin Wheel &amp; Roasts
                </button>
              </div>
            </form>
          )}

          {/* Bottom Action Pills */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => {
                soundFX.playPop();
                onOpenWall();
              }}
              className="py-3.5 px-4 rounded-2xl bg-[#151c2c] hover:bg-slate-800 text-white font-semibold text-sm border border-slate-800 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Heart className="w-4 h-4 text-rose-400" /> Friends Wall
            </button>
            <button
              onClick={() => {
                soundFX.playPop();
                onOpenOwner();
              }}
              className="py-3.5 px-4 rounded-2xl bg-[#151c2c] hover:bg-slate-800 text-white font-semibold text-sm border border-slate-800 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4 text-amber-300" /> Owner Vault
            </button>
          </div>
        </motion.div>
      </div>

      {/* Edit Existing Submission Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleVerifyEdit}
            className="w-full max-w-md rounded-3xl bg-[#151c2c] border border-slate-700 p-6 text-white shadow-2xl"
          >
            <h3 className="font-display text-2xl font-bold mb-1">
              Edit Your Entry ✍️
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Enter your exact name and the Edit Code (e.g., WIZ-1042) you received after submitting.
            </p>
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Your Name"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white mb-3 text-sm"
            />
            <input
              type="text"
              required
              value={editCode}
              onChange={(e) => setEditCode(e.target.value)}
              placeholder="Edit Code (e.g., WIZ-1042)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white mb-3 text-sm uppercase"
            />
            {editError && (
              <p className="text-xs font-bold text-rose-400 mb-3">{editError}</p>
            )}
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={editLoading}
                className="px-5 py-2 rounded-xl bg-orange-500 text-white font-bold text-sm cursor-pointer disabled:opacity-60"
              >
                {editLoading ? 'Checking...' : 'Unlock & Edit'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
