import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';
import FloatingDecor from './components/FloatingDecor';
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b2530] via-[#17153b] to-[#3a1030] relative overflow-x-hidden">
      <FloatingDecor />

      {/* Sleek 3D Floating Glass Navbar */}
      <header className="relative z-20 max-w-6xl mx-auto px-4 pt-4">
        <div className="rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 px-4 sm:px-5 py-3 flex items-center justify-between shadow-lg">
          <button
            onClick={() => {
              soundFX.playPop();
              setView('landing');
            }}
            className="font-display font-bold text-white text-lg sm:text-xl flex items-center gap-2 hover:text-orange-400 transition cursor-pointer"
          >
            <span>📖</span> WIZZY&apos;S SLAM
          </button>

          <div className="flex items-center gap-2.5">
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
