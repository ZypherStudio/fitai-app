import { useEffect, useState } from 'react';
import { Bot, Dumbbell, Home, ScanLine, User } from 'lucide-react';
import { OnboardingFlow } from './components/OnboardingFlow';
import { DashboardTab } from './components/DashboardTab';
import { WorkoutTab } from './components/WorkoutTab';
import { CoachTab } from './components/CoachTab';
import { ProfileTab } from './components/ProfileTab';
import { ScannerModal } from './components/ScannerModal';
import { InstallPwaBanner } from './components/InstallPwaBanner';
import { AuthModal } from './components/AuthModal';
import { AuthUser, getCurrentSession, logoutAccount } from './services/authService';
import { WORKOUT_PROGRAMS } from './data/workouts';
import {
  AiSettings,
  ExerciseItem,
  HealthMetrics,
  LoggedMeal,
  MealCategory,
  UserProfile,
  WeightEntry,
  WorkoutProgram,
} from './types';

type TabKey = 'home' | 'workout' | 'coach' | 'profile';

const DEFAULT_AI_SETTINGS: AiSettings = {
  provider: 'browser-vit',
  ollamaUrl: 'http://localhost:11434',
  ollamaModel: 'qwen2.5vl:7b',
  apiKey: '',
  cloudModel: 'qwen/qwen2.5-vl-72b-instruct:free',
};

const DEFAULT_HEALTH_METRICS: HealthMetrics = {
  steps: 0,
  activeCalories: 0,
  restingHr: null,
  liveHr: null,
  lastSynced: null,
  source: 'none',
};

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [profile, setProfile] = useState<UserProfile | null>(() =>
    loadStorage<UserProfile | null>('fitai_profile_v2', null)
  );
  const [meals, setMeals] = useState<LoggedMeal[]>(() =>
    loadStorage<LoggedMeal[]>('fitai_meals_v2', [])
  );
  const [waterMl, setWaterMl] = useState<number>(() =>
    loadStorage<number>('fitai_water_v2', 0)
  );
  const [programs, setPrograms] = useState<WorkoutProgram[]>(() =>
    loadStorage<WorkoutProgram[]>('fitai_workouts_v2', WORKOUT_PROGRAMS)
  );
  const [extraBurned, setExtraBurned] = useState<number>(() =>
    loadStorage<number>('fitai_extra_burned_v2', 0)
  );
  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>(() =>
    loadStorage<WeightEntry[]>('fitai_weights_v2', [])
  );
  const [aiSettings, setAiSettings] = useState<AiSettings>(() =>
    loadStorage<AiSettings>('fitai_ai_settings_v2', DEFAULT_AI_SETTINGS)
  );
  const [healthMetrics, setHealthMetrics] = useState<HealthMetrics>(() =>
    loadStorage<HealthMetrics>('fitai_health_v2', DEFAULT_HEALTH_METRICS)
  );

  const [authUser, setAuthUser] = useState<AuthUser | null>(() => getCurrentSession());
  const [showAuthModal, setShowAuthModal] = useState(false);

  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [scannerCategory, setScannerCategory] = useState<MealCategory | null>(null);

  useEffect(() => {
    if (profile) localStorage.setItem('fitai_profile_v2', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('fitai_meals_v2', JSON.stringify(meals));
  }, [meals]);

  useEffect(() => {
    localStorage.setItem('fitai_water_v2', JSON.stringify(waterMl));
  }, [waterMl]);

  useEffect(() => {
    localStorage.setItem('fitai_workouts_v2', JSON.stringify(programs));
  }, [programs]);

  useEffect(() => {
    localStorage.setItem('fitai_extra_burned_v2', JSON.stringify(extraBurned));
  }, [extraBurned]);

  useEffect(() => {
    localStorage.setItem('fitai_weights_v2', JSON.stringify(weightHistory));
  }, [weightHistory]);

  useEffect(() => {
    localStorage.setItem('fitai_ai_settings_v2', JSON.stringify(aiSettings));
  }, [aiSettings]);

  useEffect(() => {
    localStorage.setItem('fitai_health_v2', JSON.stringify(healthMetrics));
  }, [healthMetrics]);

  const workoutBurned = programs.reduce(
    (sum, prog) =>
      sum + prog.exercises.reduce((exSum, ex) => exSum + ex.completedSets * ex.caloriesPerSet, 0),
    0
  );

  const totalBurnedCalories = extraBurned + workoutBurned + healthMetrics.activeCalories;

  const handleCompleteOnboarding = (newProfile: UserProfile) => {
    setProfile(newProfile);
    setWeightHistory((prev) =>
      prev.length === 0 ? [{ date: 'Bugün', weight: newProfile.weightKg }] : prev
    );
  };

  const handleAddMeals = (items: Omit<LoggedMeal, 'id' | 'timestamp'>[]) => {
    const now = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    const newItems: LoggedMeal[] = items.map((item, idx) => ({
      ...item,
      id: `meal-${Date.now()}-${idx}`,
      timestamp: now,
    }));
    setMeals((prev) => [...prev, ...newItems]);
  };

  const handleDeleteMeal = (id: string) => {
    setMeals((prev) => prev.filter((m) => m.id !== id));
  };

  const handleCompleteSet = (programId: string, exerciseId: string) => {
    setPrograms((prev) =>
      prev.map((prog) =>
        prog.id !== programId
          ? prog
          : {
              ...prog,
              exercises: prog.exercises.map((ex) =>
                ex.id === exerciseId && ex.completedSets < ex.sets
                  ? { ...ex, completedSets: ex.completedSets + 1 }
                  : ex
              ),
            }
      )
    );
  };

  const handleUpdateExerciseWeight = (programId: string, exerciseId: string, delta: number) => {
    setPrograms((prev) =>
      prev.map((prog) =>
        prog.id !== programId
          ? prog
          : {
              ...prog,
              exercises: prog.exercises.map((ex) =>
                ex.id === exerciseId
                  ? { ...ex, weightKg: Math.max(0, ex.weightKg + delta) }
                  : ex
              ),
            }
      )
    );
  };

  const handleAddExercise = (
    programId: string,
    exercise: Omit<ExerciseItem, 'id' | 'completedSets'>
  ) => {
    setPrograms((prev) =>
      prev.map((prog) =>
        prog.id !== programId
          ? prog
          : {
              ...prog,
              exercises: [
                ...prog.exercises,
                { ...exercise, id: `custom-${Date.now()}`, completedSets: 0 },
              ],
            }
      )
    );
  };

  const handleAddWeight = (weight: number) => {
    if (!profile) return;
    setProfile({ ...profile, weightKg: weight });
    const label = new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' });
    setWeightHistory((prev) => [...prev.slice(-6), { date: label, weight }]);
  };

  const handleUpdateHealthMetrics = (metrics: HealthMetrics, latestWeight?: number | null) => {
    setHealthMetrics(metrics);
    if (latestWeight && profile) {
      handleAddWeight(latestWeight);
    }
  };

  const handleLogout = () => {
    logoutAccount();
    setAuthUser(null);
    if (profile) {
      setProfile({ ...profile, onboardingDone: false });
    }
  };

  if (!profile || !profile.onboardingDone) {
    return (
      <div className="max-w-[440px] mx-auto min-h-[100dvh] bg-white sm:shadow-2xl sm:border-x sm:border-gray-100">
        <OnboardingFlow
          onComplete={handleCompleteOnboarding}
          onAuthLogin={(user, isNew) => {
            setAuthUser(user);
            if (!isNew && profile) {
              setProfile({ ...profile, name: user.name, onboardingDone: true });
            }
          }}
        />
      </div>
    );
  }

  return (
    <div className="max-w-[440px] mx-auto min-h-[100dvh] bg-[#F8F9FB] sm:shadow-2xl sm:border-x sm:border-gray-200/70 relative flex flex-col">
      <main className="flex-1 px-4 pt-4">
        <InstallPwaBanner />
        {activeTab === 'home' && (
          <DashboardTab
            profile={profile}
            meals={meals}
            waterMl={waterMl}
            burnedCalories={totalBurnedCalories}
            healthMetrics={healthMetrics}
            onAddWater={(amt) => setWaterMl((w) => w + amt)}
            onOpenScanner={(cat) => setScannerCategory(cat)}
            onDeleteMeal={handleDeleteMeal}
            onGoToProfile={() => setActiveTab('profile')}
          />
        )}

        {activeTab === 'workout' && (
          <WorkoutTab
            goal={profile.goal}
            weightKg={profile.weightKg}
            programs={programs}
            extraBurnedCalories={extraBurned}
            liveHr={healthMetrics.liveHr}
            onUpdateLiveHr={(bpm) =>
              setHealthMetrics((prev) => ({
                ...prev,
                liveHr: bpm,
                source: bpm ? 'ble' : prev.source,
              }))
            }
            onCompleteSet={handleCompleteSet}
            onUpdateWeight={handleUpdateExerciseWeight}
            onAddExercise={handleAddExercise}
            onAddExtraCardio={(cal) => setExtraBurned((c) => c + cal)}
          />
        )}

        {activeTab === 'coach' && (
          <CoachTab
            profile={profile}
            meals={meals}
            burnedCalories={totalBurnedCalories}
            aiSettings={aiSettings}
            healthMetrics={healthMetrics}
            onAddMeals={handleAddMeals}
            onGoToSettings={() => setActiveTab('profile')}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileTab
            profile={profile}
            authUser={authUser}
            weightHistory={weightHistory}
            aiSettings={aiSettings}
            healthMetrics={healthMetrics}
            onAddWeight={handleAddWeight}
            onUpdateAiSettings={setAiSettings}
            onUpdateHealthMetrics={handleUpdateHealthMetrics}
            onResetOnboarding={() => setProfile({ ...profile, onboardingDone: false })}
            onOpenAuth={() => setShowAuthModal(true)}
            onLogout={handleLogout}
          />
        )}
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] bg-white/95 backdrop-blur-md border-t border-gray-100 px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center justify-around z-40">
        {[
          { id: 'home' as TabKey, label: 'Bugün', icon: Home },
          { id: 'workout' as TabKey, label: 'Spor', icon: Dumbbell },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 transition cursor-pointer ${
                active ? 'text-[#F05273]' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-bold">{tab.label}</span>
            </button>
          );
        })}

        <button
          onClick={() => setScannerCategory('lunch')}
          className="-mt-7 w-14 h-14 rounded-full bg-[#F05273] hover:bg-[#e04163] active:scale-95 text-white flex items-center justify-center shadow-[0_10px_24px_rgba(240,82,115,0.38)] border-4 border-white transition cursor-pointer"
          aria-label="AI Tabak Tara"
        >
          <ScanLine className="w-6 h-6" />
        </button>

        {[
          { id: 'coach' as TabKey, label: 'AI Koç', icon: Bot },
          { id: 'profile' as TabKey, label: 'Profil', icon: User },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 transition cursor-pointer ${
                active ? 'text-[#F05273]' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-bold">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {scannerCategory && (
        <ScannerModal
          initialCategory={scannerCategory}
          aiSettings={aiSettings}
          onClose={() => setScannerCategory(null)}
          onAddMeals={handleAddMeals}
        />
      )}

      {showAuthModal && (
        <AuthModal
          initialMode="register"
          onClose={() => setShowAuthModal(false)}
          onSuccess={(user) => {
            setAuthUser(user);
            setProfile((prev) => (prev ? { ...prev, name: user.name } : prev));
            setShowAuthModal(false);
          }}
        />
      )}
    </div>
  );
}

export default App;
