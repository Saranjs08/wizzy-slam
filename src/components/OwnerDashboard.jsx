import { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  Lock,
  Search,
  Download,
  LogOut,
  CheckCircle2,
  Eye,
  EyeOff,
  Clock,
  FileText,
} from 'lucide-react';
import { SLAM_PAGES, RAPID_FIRE_PAIRS } from '../data/slamData';
import { isFirebaseConfigured } from '../firebase/config';
import {
  getAllSubmissionsForOwner,
  togglePublicApproval,
  ownerSignIn,
  ownerSignOut,
  subscribeOwnerAuth,
  isRevealUnlocked,
  REVEAL_MS,
} from '../services/slamService';
import { soundFX } from '../utils/soundEffects';

export default function OwnerDashboard({ stats, onBackHome }) {
  const [authed, setAuthed] = useState(false);
  const [unlocked, setUnlocked] = useState(() => isRevealUnlocked());
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [authError, setAuthError] = useState('');

  const [submissions, setSubmissions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [activePageTab, setActivePageTab] = useState(0);
  const [printMode, setPrintMode] = useState('single'); // 'single' | 'all'

  useEffect(() => {
    const tick = setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (current >= REVEAL_MS) setUnlocked(true);
    }, 1000);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    const unsub = subscribeOwnerAuth((isAuthed) => {
      setAuthed(isAuthed);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (authed && unlocked) {
      getAllSubmissionsForOwner().then((list) => {
        setSubmissions(list);
        if (list.length > 0 && !selectedId) {
          setSelectedId(list[0].id);
        }
      });
    }
  }, [authed, unlocked]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      await ownerSignIn({ email, password, pin });
      soundFX.playFanfare();
    } catch (err) {
      setAuthError(err.message || 'Authentication failed');
      soundFX.playBoing();
    }
  };

  const handleLogout = async () => {
    await ownerSignOut();
    setAuthed(false);
  };

  const handleToggleApprove = async (sub) => {
    const nextVal = !sub.approvedForPublicWall;
    await togglePublicApproval(sub.id, nextVal);
    setSubmissions((prev) =>
      prev.map((item) =>
        item.id === sub.id ? { ...item, approvedForPublicWall: nextVal } : item
      )
    );
    soundFX.playPop();
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(submissions, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wizzys-slam-memories-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = (mode) => {
    soundFX.playPop();
    setPrintMode(mode);
    setTimeout(() => {
      window.print();
    }, 120);
  };

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return submissions;
    return submissions.filter((s) =>
      (s.friendName || '').toLowerCase().includes(q)
    );
  }, [submissions, searchTerm]);

  const selected =
    submissions.find((s) => s.id === selectedId) || filtered[0] || null;

  if (!authed) {
    return (
      <div className="relative z-10 max-w-md mx-auto px-4 py-12">
        <button
          onClick={onBackHome}
          className="mb-6 px-4 py-2 rounded-xl bg-slate-800 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer border border-slate-700"
        >
          <ArrowLeft className="w-4 h-4" /> Back Home
        </button>

        <form
          onSubmit={handleLogin}
          className="rounded-3xl bg-[#151c2c] border border-slate-800 p-7 text-white shadow-2xl"
        >
          <div className="w-12 h-12 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="font-display text-2xl font-bold mb-1">
            Wizzy&apos;s Owner Vault 🔐
          </h2>
          <p className="text-xs text-slate-400 mb-5">
            {isFirebaseConfigured
              ? 'Sign in with your Firebase Admin account to read all friends’ slam books.'
              : 'Local Demo Mode: Enter Owner PIN (default: WIZZY2026) to unlock all submissions.'}
          </p>

          {isFirebaseConfigured ? (
            <>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Admin Email"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white mb-3 text-sm"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white mb-3 text-sm"
              />
            </>
          ) : (
            <input
              type="password"
              required
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Enter Owner PIN (WIZZY2026)"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white mb-3 text-sm"
            />
          )}

          {authError && (
            <p className="text-xs font-bold text-rose-400 mb-3">{authError}</p>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 text-white font-bold text-base cursor-pointer"
          >
            Unlock My Memories 🔓
          </button>
        </form>
      </div>
    );
  }

  if (!unlocked) {
    const diff = Math.max(0, REVEAL_MS - nowMs);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    return (
      <div className="relative z-10 max-w-xl mx-auto px-4 py-12 text-center">
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={onBackHome}
            className="px-4 py-2 rounded-xl bg-slate-800 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer border border-slate-700"
          >
            <ArrowLeft className="w-4 h-4" /> Home
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl bg-rose-600 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Lock
          </button>
        </div>

        <div className="rounded-3xl bg-[#151c2c] border border-slate-800 p-8 text-white shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-amber-400/15 text-amber-300 flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8" />
          </div>
          <h2 className="font-display text-3xl font-bold mb-2">
            Vault Sealed Until End of Jan 4! 🔒
          </h2>
          <p className="text-sm text-slate-400 mb-6">
            Even you cannot peek at your friends&apos; slams yet, Wizzy! Come back after{' '}
            <strong className="text-amber-300">Jan 4 (11:59 PM IST)</strong> to read all{' '}
            <strong className="text-white">{stats.totalCompleted}</strong> collected slams.
          </p>
          <div className="inline-block px-6 py-3.5 rounded-2xl bg-slate-900 border border-slate-700 font-bold text-xl text-amber-300">
            {days}d : {hours}h : {mins}m : {secs}s
          </div>
        </div>
      </div>
    );
  }

  const activePage = SLAM_PAGES[activePageTab] || SLAM_PAGES[0];
  const printTargets =
    printMode === 'all' ? submissions : selected ? [selected] : [];

  return (
    <div className="relative z-10 max-w-7xl mx-auto px-4 pt-6 pb-16">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-6 bg-[#151c2c] border border-slate-800 rounded-2xl p-4 text-white">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackHome}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Home
          </button>
          <div>
            <h2 className="font-display text-xl font-bold">
              Wizzy&apos;s Memory Vault 📖
            </h2>
            <p className="text-xs text-slate-400">
              Total Submissions: <strong className="text-amber-300">{submissions.length}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selected && (
            <button
              onClick={() => handlePrintPdf('single')}
              className="px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" /> Save Friend PDF
            </button>
          )}
          {submissions.length > 0 && (
            <button
              onClick={() => handlePrintPdf('all')}
              className="px-3.5 py-2 rounded-xl bg-amber-300 hover:bg-amber-200 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" /> Save All PDF
            </button>
          )}
          <button
            onClick={handleExportJson}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export JSON
          </button>
          <button
            onClick={handleLogout}
            className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Lock
          </button>
        </div>
      </div>

      <div className="no-print grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search friend name..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#151c2c] border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-orange-400"
            />
          </div>

          <div className="space-y-2 max-h-[65vh] overflow-y-auto pr-1">
            {filtered.map((sub) => (
              <button
                key={sub.id}
                onClick={() => {
                  soundFX.playPageFlip();
                  setSelectedId(sub.id);
                }}
                className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer ${
                  selected?.id === sub.id
                    ? 'bg-amber-300 text-slate-950 border-amber-200 shadow-lg'
                    : 'bg-[#151c2c] hover:bg-slate-800 text-white border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-base">
                    {sub.friendName}
                  </span>
                  {sub.approvedForPublicWall && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-white">
                      Public
                    </span>
                  )}
                </div>
                <p
                  className={`text-xs mt-1 truncate ${
                    selected?.id === sub.id ? 'text-slate-800' : 'text-slate-400'
                  }`}
                >
                  {sub.answers?.p1_funny_title || 'Friend'} •{' '}
                  {new Date(sub.createdAt).toLocaleDateString()}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8">
          {selected ? (
            <div className="dot-grid-paper rounded-3xl p-6 sm:p-8 text-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-300">
                <div>
                  <h3 className="font-hand text-4xl font-bold text-slate-900">
                    {selected.friendName}&apos;s Slam Book 📖
                  </h3>
                  <p className="text-xs text-slate-600">
                    Signed: <strong>{selected.signature}</strong> • Edit Code:{' '}
                    <code className="bg-slate-200 px-1.5 py-0.5 rounded">
                      {selected.editCode}
                    </code>
                  </p>
                </div>

                {selected.publicConsent ? (
                  <button
                    onClick={() => handleToggleApprove(selected)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                      selected.approvedForPublicWall
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    {selected.approvedForPublicWall ? (
                      <>
                        <Eye className="w-3.5 h-3.5" /> Approved on Public Wall
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" /> Approve for Public Wall
                      </>
                    )}
                  </button>
                ) : (
                  <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-200 text-slate-700">
                    🔒 Private Only
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5 mb-6">
                {SLAM_PAGES.map((p, idx) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      soundFX.playPop();
                      setActivePageTab(idx);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      activePageTab === idx
                        ? 'bg-slate-900 text-amber-300 shadow'
                        : 'bg-white border border-slate-200 hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    P{p.number} {p.emoji}
                  </button>
                ))}
              </div>

              <div>
                <h4 className="font-display text-2xl font-bold text-slate-900 mb-4">
                  CHAPTER {activePage.number} – {activePage.title}
                </h4>

                {activePage.hasVibeStamps &&
                  selected.selectedReactions?.vibeStamp && (
                    <div className="mb-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100 text-orange-900 text-xs font-bold border border-orange-300">
                      <CheckCircle2 className="w-4 h-4" /> Vibe Stamp:{' '}
                      {selected.selectedReactions.vibeStamp}
                    </div>
                  )}

                {activePage.isRapidFire && (
                  <div className="grid sm:grid-cols-3 gap-2 mb-4">
                    {RAPID_FIRE_PAIRS.map((pair) => (
                      <div
                        key={pair.id}
                        className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-xs"
                      >
                        <div className="text-slate-500">
                          {pair.left} / {pair.right}
                        </div>
                        <div className="font-bold text-slate-900 text-sm mt-0.5">
                          ⚡ {selected.rapidFire?.[pair.id] || '—'}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-3">
                  {activePage.questions.map((q) => (
                    <div
                      key={q.id}
                      className="rounded-xl bg-white border border-slate-200 p-3.5"
                    >
                      <div className="text-xs font-bold text-orange-600 mb-1">
                        {q.label}
                      </div>
                      <div className="font-note text-lg text-slate-900">
                        {selected.answers?.[q.id] || (
                          <span className="text-slate-400 italic">
                            (No answer written)
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {activePage.hasPhotoUpload && selected.photoDataUrl && (
                  <div className="mt-6 flex justify-center">
                    <div className="polaroid-frame max-w-xs rotate-1">
                      <img
                        src={selected.photoDataUrl}
                        alt={`${selected.friendName} memory`}
                        className="w-full h-56 object-cover"
                      />
                      <p className="font-hand text-xl text-center text-slate-700 mt-2">
                        Memory with {selected.friendName} ❤️
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-3xl bg-[#151c2c] p-10 text-center text-white border border-slate-800">
              Select a friend from the left to read their slam book!
            </div>
          )}
        </div>
      </div>

      {/* Printable Scrapbook PDF View (Preserves exact dot-grid UI theme) */}
      <div className="print-only space-y-8">
        {printTargets.map((friend, fIdx) => (
          <div
            key={friend.id}
            className={
              fIdx < printTargets.length - 1 ? 'print-page-break' : ''
            }
          >
            <div className="dot-grid-paper rounded-3xl p-8 text-slate-900 border border-amber-300">
              <div className="border-b-2 border-dashed border-slate-300 pb-4 mb-6 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold uppercase tracking-widest text-orange-600">
                    WIZZY&apos;S SLAM (Sriii) • Memory Archive
                  </div>
                  <h2 className="font-hand text-5xl font-bold text-slate-900 mt-1">
                    {friend.friendName}&apos;s Slam Book 📖
                  </h2>
                </div>
                <div className="text-right text-xs text-slate-600">
                  <div>Signed: {friend.signature}</div>
                  <div>{new Date(friend.createdAt).toLocaleDateString()}</div>
                </div>
              </div>

              {friend.photoDataUrl && (
                <div className="mb-6 flex justify-center">
                  <div className="polaroid-frame max-w-xs">
                    <img
                      src={friend.photoDataUrl}
                      alt={`${friend.friendName} memory`}
                      className="w-full h-48 object-cover"
                    />
                    <p className="font-hand text-xl text-center text-slate-700 mt-2">
                      Memory with {friend.friendName} ❤️
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-6">
                {SLAM_PAGES.map((page) => (
                  <div
                    key={page.id}
                    style={{ breakInside: 'avoid' }}
                    className="rounded-2xl bg-white/95 border border-slate-200 p-5"
                  >
                    <h3 className="font-display text-lg font-bold text-slate-900 mb-3 border-b border-slate-200 pb-1.5">
                      CHAPTER {page.number} – {page.title} {page.emoji}
                    </h3>

                    {page.hasVibeStamps &&
                      friend.selectedReactions?.vibeStamp && (
                        <div className="mb-3 inline-block px-3 py-1 rounded-full bg-orange-100 text-orange-900 text-xs font-bold">
                          Vibe Stamp: {friend.selectedReactions.vibeStamp}
                        </div>
                      )}

                    {page.isRapidFire && (
                      <div className="grid grid-cols-3 gap-2 mb-3">
                        {RAPID_FIRE_PAIRS.map((pair) => (
                          <div
                            key={pair.id}
                            className="rounded-lg bg-amber-50 border border-amber-200 p-2 text-xs"
                          >
                            <div className="text-slate-500">
                              {pair.left} / {pair.right}
                            </div>
                            <div className="font-bold text-slate-900">
                              ⚡ {friend.rapidFire?.[pair.id] || '—'}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="space-y-2">
                      {page.questions.map((q) => (
                        <div key={q.id} className="text-sm">
                          <span className="font-bold text-orange-700">
                            {q.label}{' '}
                          </span>
                          <span className="font-note text-base text-slate-900">
                            {friend.answers?.[q.id] || '—'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
