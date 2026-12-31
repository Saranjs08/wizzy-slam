import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { Volume2, VolumeX, Sparkles, Palette } from 'lucide-react';
import FloatingDecor, { ANIMATED_THEMES } from './components/FloatingDecor';
import LandingPage from './components/LandingPage';
import { getSlamStats } from './services/slamService';
import { soundFX } from './utils/soundEffects';

const SlamBookWizard = lazy(() => import('./components/SlamBookWizard'));
const SubmissionSuccess = lazy(() => import('./components/SubmissionSuccess'));
const PublicFriendsWall = lazy(() => import('./components/PublicFriendsWall'));
const OwnerDashboard = lazy(() => import('./components/OwnerDashboard'));
const ComedyToolboxModal = lazy(() =>
  import('./components/MemeWidgets').then((m) => ({
    default: m.ComedyToolboxModal,
  }))
);

export default function App() {
  const [view, setView] = useState('landing');
  const [muted, setMuted] = useState(false);
  const [toolboxOpen, setToolboxOpen] = useState(false);
  const [themeKey, setThemeKey] = useState(
    () => localStorage.getItem('wizzys_theme_v1') || 'aurora'
  );
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);

  const [friendName, setFriendName] = useState('');
  const [resumeDraft, setResumeDraft] = useState(null);
  const [editingSubmission, setEditingSubmission] = useState(null);
  const [completedSubmission, setCompletedSubmission] = useState(null);
  const [wasEdit, setWasEdit] = useState(false);

  const [stats, setStats] = useState({
    totalCompleted: 0,
    todayCount: 0,
    daysRemaining: 30,
    endMs: Date.now() + 30 * 24 * 60 * 60 * 1000,
    isClosed: false,
    day30PreviewMode: false,
  });

  const refreshStats = useCallback(() => {
    getSlamStats().then(setStats).catch(() => {});
  }, []);

  useEffect(() => {
    refreshStats();
  }, [refreshStats]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundFX.setMuted(next);
    if (!next) soundFX.playPop();
  };

  const handleStartSlam = (name) => {
    setFriendName(name);
    setResumeDraft(null);
    setEditingSubmission(null);
    setView('wizard');
  };

  const handleResumeDraft = (draft) => {
    setFriendName(draft?.answers?.p1_name || '');
    setResumeDraft(draft);
    setEditingSubmission(null);
    setView('wizard');
  };

  const handleStartEdit = (submission) => {
    setFriendName(submission.friendName);
    setResumeDraft(null);
    setEditingSubmission(submission);
    setView('wizard');
  };

  const handleComplete = (saved, isEdit) => {
    setCompletedSubmission(saved);
    setWasEdit(isEdit);
    refreshStats();
    setView('success');
  };

  const activeTheme = ANIMATED_THEMES[themeKey] || ANIMATED_THEMES.aurora;

  const selectTheme = (key) => {
    soundFX.playPop();
    setThemeKey(key);
    localStorage.setItem('wizzys_theme_v1', key);
    setThemeMenuOpen(false);
  };

  return (
    <div
      className={`min-h-screen animate-gradient-bg ${activeTheme.bgClass} relative overflow-x-hidden transition-colors duration-700`}
    >
      <FloatingDecor themeKey={themeKey} />

      {/* Sleek 3D Floating Glass Navbar */}
      <header className="relative z-30 max-w-6xl mx-auto px-4 pt-4">
        <div className="rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 px-4 sm:px-5 py-3 flex items-center justify-between shadow-lg">
          <button
            onClick={() => {
              soundFX.playPop();
              setView('landing');
            }}
            className="font-display font-bold text-white text-lg sm:text-xl flex items-center gap-2 hover:text-orange-400 transition cursor-pointer text-left"
          >
            <span>📖</span>
            <span className="leading-tight">
              WIZZY&apos;S SLAM
              <span className="block text-[10px] font-sans font-semibold text-slate-300 tracking-wider">
                (Sriii)
              </span>
            </span>
          </button>

          <div className="flex items-center gap-2">
            {/* Animated Theme Switcher */}
            <div className="relative">
              <button
                onClick={() => {
                  soundFX.playPop();
                  setThemeMenuOpen((o) => !o);
                }}
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs inline-flex items-center gap-1.5 border border-white/15 transition cursor-pointer"
                title="Switch Animated Theme"
              >
                <Palette className="w-3.5 h-3.5 text-amber-300" />
                <span className="hidden sm:inline">{activeTheme.label}</span>
              </button>

              {themeMenuOpen && (
                <div className="absolute right-0 mt-2 w-44 rounded-2xl bg-[#151c2c]/95 backdrop-blur-xl border border-white/15 p-1.5 shadow-2xl z-50">
                  {Object.values(ANIMATED_THEMES).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => selectTheme(t.id)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                        themeKey === t.id
                          ? 'bg-orange-500 text-white'
                          : 'text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      <span>{t.emoji}</span>
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => {
                soundFX.playPop();
                setToolboxOpen(true);
              }}
              className="px-3.5 py-1.5 rounded-full bg-orange-500 hover:bg-orange-400 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" /> Fun Box
            </button>

            <button
              onClick={toggleMute}
              className="p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-white border border-white/10 transition cursor-pointer"
              title={muted ? 'Unmute SFX' : 'Mute SFX'}
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            >
              {muted ? (
                <VolumeX className="w-4 h-4 text-rose-400" />
              ) : (
                <Volume2 className="w-4 h-4 text-amber-300" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main>
        {view === 'landing' && (
          <LandingPage
            stats={stats}
            onStartSlam={handleStartSlam}
            onResumeDraft={handleResumeDraft}
            onStartEdit={handleStartEdit}
            onOpenWall={() => setView('wall')}
            onOpenOwner={() => setView('owner')}
            onOpenToolbox={() => setToolboxOpen(true)}
          />
        )}

        <Suspense
          fallback={
            <div className="relative z-10 text-center py-20 text-amber-300 font-bold">
              Loading page... 📖
            </div>
          }
        >
          {view === 'wizard' && (
            <SlamBookWizard
              initialFriendName={friendName}
              initialDraft={resumeDraft}
              editingSubmission={editingSubmission}
              onCancel={() => setView('landing')}
              onComplete={handleComplete}
              onOpenToolbox={() => setToolboxOpen(true)}
            />
          )}

          {view === 'success' && completedSubmission && (
            <SubmissionSuccess
              submission={completedSubmission}
              isEdit={wasEdit}
              onBackHome={() => setView('landing')}
            />
          )}

          {view === 'wall' && (
            <PublicFriendsWall onBackHome={() => setView('landing')} />
          )}

          {view === 'owner' && (
            <OwnerDashboard
              stats={stats}
              onRefreshStats={refreshStats}
              onBackHome={() => setView('landing')}
            />
          )}

          {toolboxOpen && (
            <ComedyToolboxModal
              isOpen={toolboxOpen}
              onClose={() => setToolboxOpen(false)}
            />
          )}
        </Suspense>
      </main>
    </div>
  );
}
