import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flame,
  Camera,
  Sparkles,
  Send,
  Zap,
  Trash2,
} from 'lucide-react';
import {
  SLAM_PAGES,
  PROGRESS_MILESTONES,
  RAPID_FIRE_PAIRS,
  ANSWER_REACTIONS,
  FUNNY_LOADING_MESSAGES,
} from '../data/slamData';
import { VibeStampCard } from './MemeWidgets';
import { soundFX } from '../utils/soundEffects';
import {
  submitSlamBook,
  updateSlamBook,
  fileToCompressedDataUrl,
} from '../services/slamService';

export const DRAFT_STORAGE_KEY = 'wizzys_slam_draft_v1';

export function loadSavedDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearSavedDraft() {
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export default function SlamBookWizard({
  initialFriendName,
  initialDraft,
  editingSubmission,
  onCancel,
  onComplete,
  onOpenToolbox,
}) {
  const [pageIdx, setPageIdx] = useState(() => initialDraft?.pageIdx || 0);
  const [direction, setDirection] = useState(1);

  const [answers, setAnswers] = useState(() => ({
    p1_name: initialFriendName || editingSubmission?.friendName || '',
    ...(initialDraft?.answers || {}),
    ...(editingSubmission?.answers || {}),
  }));
  const [rapidFire, setRapidFire] = useState(
    () => editingSubmission?.rapidFire || initialDraft?.rapidFire || {}
  );
  const [selectedReactions, setSelectedReactions] = useState(
    () =>
      editingSubmission?.selectedReactions ||
      initialDraft?.selectedReactions ||
      {}
  );
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(
    editingSubmission?.photoDataUrl || initialDraft?.photoPreview || null
  );
  const [signature, setSignature] = useState(
    editingSubmission?.signature ||
      initialDraft?.signature ||
      initialFriendName ||
      ''
  );
  const [publicConsent, setPublicConsent] = useState(
    editingSubmission?.publicConsent ?? initialDraft?.publicConsent ?? true
  );

  // Auto-save draft to browser cache so exiting never loses answers
  useEffect(() => {
    if (editingSubmission) return;
    const draft = {
      pageIdx,
      answers,
      rapidFire,
      selectedReactions,
      photoPreview,
      signature,
      publicConsent,
      savedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // If photo exceeds localStorage quota, still preserve all text answers
      try {
        localStorage.setItem(
          DRAFT_STORAGE_KEY,
          JSON.stringify({ ...draft, photoPreview: null })
        );
      } catch {
        // ignore
      }
    }
  }, [
    editingSubmission,
    pageIdx,
    answers,
    rapidFire,
    selectedReactions,
    photoPreview,
    signature,
    publicConsent,
  ]);

  const [reactionToast, setReactionToast] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);

  const currentPage = SLAM_PAGES[pageIdx];

  const progressPercent = useMemo(() => {
    const base = Math.round(((pageIdx + 1) / SLAM_PAGES.length) * 100);
    return Math.min(100, base);
  }, [pageIdx]);

  const milestone = useMemo(() => {
    return (
      PROGRESS_MILESTONES.find(
        (m) => progressPercent >= m.min && progressPercent <= m.max
      ) || PROGRESS_MILESTONES[0]
    );
  }, [progressPercent]);

  const roastScore = useMemo(() => {
    const roastPage = SLAM_PAGES.find((p) => p.hasRoastMeter);
    if (!roastPage) return 0;
    const totalChars = roastPage.questions.reduce(
      (sum, q) => sum + ((answers[q.id] || '').trim().length || 0),
      0
    );
    return Math.min(100, Math.round((totalChars / 180) * 100));
  }, [answers]);

  const triggerReaction = () => {
    const pick =
      ANSWER_REACTIONS[Math.floor(Math.random() * ANSWER_REACTIONS.length)];
    setReactionToast(pick);
  };

  const handleAnswerChange = (qId, val) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
    if (errorMsg) setErrorMsg('');
  };

  const handleRapidFirePick = (rfId, choice) => {
    soundFX.playPop();
    setRapidFire((prev) => ({ ...prev, [rfId]: choice }));
    triggerReaction();
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      setErrorMsg('Photo size 20MB-kku kulla irukkanum machi!');
      return;
    }
    setPhotoFile(file);
    try {
      const preview = await fileToCompressedDataUrl(file, 700);
      setPhotoPreview(preview);
      soundFX.playPop();
    } catch {
      setErrorMsg('Could not preview image.');
    }
  };

  const validateCurrentPage = () => {
    for (const q of currentPage.questions) {
      if (q.required && !(answers[q.id] || '').trim()) {
        setErrorMsg(`Dei! "${q.label}"-ku answer podama escape aaga mudiyadhu! 😄`);
        soundFX.playBoing();
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentPage()) return;
    soundFX.playPageFlip();
    setDirection(1);
    setErrorMsg('');
    setPageIdx((p) => Math.min(SLAM_PAGES.length - 1, p + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrev = () => {
    soundFX.playPageFlip();
    setDirection(-1);
    setErrorMsg('');
    setPageIdx((p) => Math.max(0, p - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    if (!validateCurrentPage()) return;
    if (!signature.trim()) {
      setErrorMsg('Bottom-la un digital signature podu machi! ✍️');
      soundFX.playBoing();
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    const msgTimer = setInterval(() => {
      setLoadingMsgIdx((i) => (i + 1) % FUNNY_LOADING_MESSAGES.length);
    }, 900);

    try {
      const friendName = (
        answers.p1_name ||
        initialFriendName ||
        signature ||
        ''
      ).trim();
      if (!friendName) {
        throw new Error('Please enter your name on Page 1 before submitting!');
      }
      const payload = {
        friendName,
        answers,
        rapidFire,
        selectedReactions,
        signature: signature.trim(),
        publicConsent,
        photoDataUrl: photoPreview,
      };

      const saved = editingSubmission
        ? await updateSlamBook(
            editingSubmission.id,
            editingSubmission.editCode,
            payload,
            photoFile
          )
        : await submitSlamBook(payload, photoFile);

      clearInterval(msgTimer);
      if (!editingSubmission) clearSavedDraft();
      soundFX.playFanfare();
      onComplete(saved, Boolean(editingSubmission));
    } catch (err) {
      console.error('Slam submit error:', err);
      clearInterval(msgTimer);
      setSubmitting(false);
      setErrorMsg(
        err?.message || err?.code || 'Submission failed! Check your internet & try again.'
      );
      soundFX.playBoing();
    }
  };

  return (
    <div className="relative z-10 max-w-4xl mx-auto px-3 sm:px-6 pt-4 pb-16">
      {/* Top Progress & Chapter Stepper */}
      <div className="rounded-2xl bg-[#151c2c] border border-slate-800 p-4 mb-5 text-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <button
            type="button"
            onClick={onCancel}
            className="text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 transition inline-flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Home
          </button>

          <span className="text-xs sm:text-sm font-bold text-amber-300">
            {milestone.emoji} {milestone.message}
          </span>

          <button
            type="button"
            onClick={onOpenToolbox}
            className="text-xs font-bold px-3 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-white transition inline-flex items-center gap-1 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" /> Spin &amp; Roast
          </button>
        </div>

        {/* Chapter Pill Bar */}
        <div className="flex gap-1.5 overflow-x-auto pb-1.5">
          {SLAM_PAGES.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                if (idx <= pageIdx || validateCurrentPage()) {
                  soundFX.playPageFlip();
                  setDirection(idx > pageIdx ? 1 : -1);
                  setPageIdx(idx);
                }
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition cursor-pointer ${
                idx === pageIdx
                  ? 'bg-amber-300 text-slate-950'
                  : idx < pageIdx
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {p.number} {p.emoji}
            </button>
          ))}
        </div>

        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden mt-2">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-orange-500 via-rose-500 to-amber-300"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
        <div className="flex justify-between text-[11px] text-slate-400 mt-1.5">
          <span>Auto-saved to device cache ✓</span>
          <span>{progressPercent}% Completed</span>
        </div>
      </div>

      {/* Dot-Grid Editorial Page with 3D Page Turn */}
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={currentPage.id}
          custom={direction}
          initial={{ opacity: 0, x: direction * 55, rotateY: direction * 12 }}
          animate={{ opacity: 1, x: 0, rotateY: 0 }}
          exit={{ opacity: 0, x: -direction * 55, rotateY: -direction * 12 }}
          transition={{ duration: 0.32, ease: 'easeOut' }}
          style={{ transformPerspective: 1200 }}
          className="relative dot-grid-paper rounded-3xl p-5 sm:p-9 text-slate-900"
        >
          {/* Kraft tape */}
          <div className="kraft-tape absolute -top-3 left-10 w-24 h-6 -rotate-2 rounded-sm" />

          {/* Page Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 mb-6 pb-5 border-b border-slate-300/80">
            <div>
              <span
                className={`inline-block text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full text-white bg-gradient-to-r ${currentPage.themeColor} shadow-sm mb-2`}
              >
                CHAPTER {currentPage.number} OF {SLAM_PAGES.length}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
                {currentPage.title} {currentPage.emoji}
              </h2>
              <p className="font-note text-lg text-slate-600 mt-0.5">
                {currentPage.subtitle}
              </p>
            </div>

            <div className="sticky-note bg-amber-100 border border-amber-300 px-3.5 py-2.5 rounded-xl max-w-xs rotate-1 font-note text-sm text-slate-800">
              📌 {currentPage.stickyNote}
            </div>
          </div>

          {/* Reaction Toast */}
          {reactionToast && (
            <motion.div
              key={reactionToast}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100 text-orange-800 text-xs font-bold border border-orange-200"
            >
              <span>✨</span> {reactionToast}
            </motion.div>
          )}

          {/* Vibe Stamps (Page 3) */}
          {currentPage.hasVibeStamps && (
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                Tap a Vibe Stamp for Wizzy:
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                {currentPage.captions.map((cap) => (
                  <VibeStampCard
                    key={cap.id}
                    caption={cap}
                    selected={selectedReactions.vibeStamp === cap.text}
                    onSelect={(txt) =>
                      setSelectedReactions((prev) => ({
                        ...prev,
                        vibeStamp: txt,
                      }))
                    }
                  />
                ))}
              </div>
            </div>
          )}

          {/* Roast Meter (Page 4) */}
          {currentPage.hasRoastMeter && (
            <div className="mb-6 rounded-2xl bg-gradient-to-r from-orange-50 to-rose-50 border border-orange-200 p-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-sm text-orange-800 flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-red-500" /> LIVE ROAST METER
                </span>
                <span className="font-bold text-sm text-red-600">
                  {roastScore}%{' '}
                  {roastScore > 70
                    ? '🌶️🔥 NUCLEAR!'
                    : roastScore > 30
                    ? '😈 SPICY!'
                    : '😇 MILD'}
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-orange-200 overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-amber-400 via-orange-500 to-red-600"
                  animate={{ width: `${roastScore}%` }}
                />
              </div>
            </div>
          )}

          {/* Rapid Fire Grid (Page 6) */}
          {currentPage.isRapidFire && (
            <div className="mb-6 space-y-3">
              <div className="flex items-center gap-2 text-amber-700 font-bold text-xs uppercase tracking-wider mb-2">
                <Zap className="w-4 h-4" /> Pick one for Wizzy!
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {RAPID_FIRE_PAIRS.map((pair) => {
                  const chosen = rapidFire[pair.id];
                  return (
                    <div
                      key={pair.id}
                      className="rounded-2xl bg-white border border-slate-200 p-2.5 shadow-xs flex items-center gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => handleRapidFirePick(pair.id, pair.left)}
                        className={`flex-1 py-2 px-2 rounded-xl text-sm font-bold transition cursor-pointer ${
                          chosen === pair.left
                            ? 'bg-slate-900 text-amber-300 shadow'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                        }`}
                      >
                        {pair.leftEmoji} {pair.left}
                      </button>
                      <span className="text-[10px] font-extrabold text-slate-400">
                        OR
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRapidFirePick(pair.id, pair.right)}
                        className={`flex-1 py-2 px-2 rounded-xl text-sm font-bold transition cursor-pointer ${
                          chosen === pair.right
                            ? 'bg-slate-900 text-amber-300 shadow'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                        }`}
                      >
                        {pair.rightEmoji} {pair.right}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Questions List */}
          <div className="space-y-4">
            {currentPage.questions.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs hover:border-orange-300 transition"
              >
                <label className="block text-sm sm:text-base font-bold text-slate-900 mb-2">
                  <span className="text-orange-500 mr-1.5">{idx + 1}.</span>
                  {q.label}
                  {q.required && <span className="text-rose-500 ml-1">*</span>}
                </label>

                {q.type === 'textarea' ? (
                  <textarea
                    rows={3}
                    value={answers[q.id] || ''}
                    onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                    onBlur={() => {
                      if ((answers[q.id] || '').trim()) triggerReaction();
                    }}
                    placeholder={q.placeholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-orange-400 focus:outline-none bg-[#fdfbf7] font-note text-lg text-slate-800 resize-y"
                  />
                ) : (
                  <input
                    type="text"
                    value={answers[q.id] || ''}
                    onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                    onBlur={() => {
                      if ((answers[q.id] || '').trim()) triggerReaction();
                    }}
                    placeholder={q.placeholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-orange-400 focus:outline-none bg-[#fdfbf7] font-note text-lg text-slate-800"
                  />
                )}
              </div>
            ))}
          </div>

          {/* Photo Upload (Page 5) */}
          {currentPage.hasPhotoUpload && (
            <div className="mt-6 rounded-2xl bg-emerald-50/70 border-2 border-dashed border-emerald-300 p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h4 className="font-bold text-base text-emerald-950 flex items-center gap-2">
                    <Camera className="w-5 h-5" /> 7. Upload a photo of us together (Optional)
                  </h4>
                  <p className="text-xs text-emerald-800 mt-1">
                    Only Wizzy sees uploaded photos in the private Owner Vault!
                  </p>
                </div>

                <label className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer transition shadow">
                  Choose Photo 📸
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </label>
              </div>

              {photoPreview && (
                <div className="mt-5 flex justify-center">
                  <div className="polaroid-frame max-w-xs -rotate-1 relative">
                    <img
                      src={photoPreview}
                      alt="Uploaded memory"
                      className="w-full h-52 object-cover rounded-sm"
                    />
                    <p className="font-hand text-xl text-center text-slate-700 mt-2">
                      Us ❤️ ({answers.p1_name || 'Besties'})
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoPreview(null);
                        setPhotoFile(null);
                      }}
                      className="absolute -top-3 -right-3 p-1.5 rounded-full bg-rose-600 text-white shadow cursor-pointer"
                      aria-label="Remove photo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Final Page Signature & Public Wall Consent (Page 8) */}
          {currentPage.isFinalPage && (
            <div className="mt-6 space-y-4">
              <div className="rounded-2xl bg-orange-50 border-2 border-orange-200 p-5">
                <label className="block font-hand text-2xl font-bold text-slate-900 mb-2">
                  &quot;Written with love and konjam kalaaichal by ______&quot;
                </label>
                <input
                  type="text"
                  value={signature}
                  onChange={(e) => setSignature(e.target.value)}
                  placeholder="Sign your name here..."
                  className="w-full px-4 py-3 rounded-xl border-2 border-orange-300 bg-white font-hand text-2xl text-slate-900 focus:border-orange-500 focus:outline-none"
                />
              </div>

              <label className="flex items-start gap-3 p-4 rounded-2xl bg-white border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={publicConsent}
                  onChange={(e) => setPublicConsent(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-orange-500"
                />
                <span className="text-xs sm:text-sm text-slate-700">
                  <strong>Optional Public Wall Consent:</strong> Allow Wizzy to feature my fun public-safe highlights (like 3 words &amp; movie title) on the Public Friends Wall if approved. Private messages &amp; photos are <strong>never</strong> shown publicly.
                </span>
              </label>
            </div>
          )}

          {errorMsg && (
            <div className="mt-4 p-3 rounded-xl bg-rose-100 border border-rose-300 text-rose-800 text-sm font-bold">
              {errorMsg}
            </div>
          )}

          {/* Navigation */}
          <div className="mt-8 pt-5 border-t border-slate-300/80 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handlePrev}
              disabled={pageIdx === 0}
              className="px-5 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-900 font-bold text-sm inline-flex items-center gap-2 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-4 h-4" /> Prev
            </button>

            {pageIdx < SLAM_PAGES.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-base inline-flex items-center gap-2 shadow-lg transition cursor-pointer"
              >
                Next Page <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-95 text-white font-bold text-base inline-flex items-center gap-2 shadow-xl transition cursor-pointer disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                {editingSubmission ? 'Update Slam Book!' : 'Submit Slam Book! 🎉'}
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Loading Overlay */}
      {submitting && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center text-white">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
            className="text-6xl mb-4"
          >
            📖
          </motion.div>
          <p className="font-display text-xl font-bold text-amber-300">
            {FUNNY_LOADING_MESSAGES[loadingMsgIdx]}
          </p>
          <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4" /> Saving to Wizzy&apos;s Memory Vault...
          </p>
        </div>
      )}
    </div>
  );
}
