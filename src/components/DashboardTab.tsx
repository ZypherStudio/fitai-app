import React from 'react';
import { Droplets, Flame, HeartPulse, Plus, Trash2, Utensils, Watch, Zap } from 'lucide-react';
import { HealthMetrics, LoggedMeal, MealCategory, UserProfile } from '../types';

interface DashboardTabProps {
  profile: UserProfile;
  meals: LoggedMeal[];
  waterMl: number;
  burnedCalories: number;
  healthMetrics: HealthMetrics;
  onAddWater: (amount: number) => void;
  onOpenScanner: (category: MealCategory) => void;
  onDeleteMeal: (id: string) => void;
  onGoToProfile: () => void;
}

const CATEGORY_META: { id: MealCategory; label: string; icon: string }[] = [
  { id: 'breakfast', label: 'Kahvaltı', icon: '☀️' },
  { id: 'lunch', label: 'Öğle Yemeği', icon: '🥗' },
  { id: 'dinner', label: 'Akşam Yemeği', icon: '🍽️' },
  { id: 'snack', label: 'Ara Öğün', icon: '🍎' },
];

export const DashboardTab: React.FC<DashboardTabProps> = ({
  profile,
  meals,
  waterMl,
  burnedCalories,
  healthMetrics,
  onAddWater,
  onOpenScanner,
  onDeleteMeal,
  onGoToProfile,
}) => {
  const totalCalories = meals.reduce((s, m) => s + m.calories, 0);
  const totalProtein = Math.round(meals.reduce((s, m) => s + m.protein, 0));
  const totalCarbs = Math.round(meals.reduce((s, m) => s + m.carbs, 0));
  const totalFat = Math.round(meals.reduce((s, m) => s + m.fat, 0));

  const effectiveTarget = profile.dailyCalories + burnedCalories;
  const remaining = effectiveTarget - totalCalories;
  const calPct = Math.min(100, Math.round((totalCalories / Math.max(1, effectiveTarget)) * 100));

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (calPct / 100) * circumference;

  const waterPct = Math.min(100, Math.round((waterMl / Math.max(1, profile.waterGoalMl)) * 100));

  // Daily Diet Quality Score (0-100) based on protein, water, and calorie balance
  const proteinRatio = Math.min(1, totalProtein / Math.max(1, profile.proteinGoalG));
  const waterRatio = Math.min(1, waterMl / Math.max(1, profile.waterGoalMl));
  const calDiffRatio = Math.max(0, 1 - Math.abs(effectiveTarget - totalCalories) / Math.max(1, effectiveTarget));
  const dietScore = meals.length === 0 ? 0 : Math.round(proteinRatio * 45 + waterRatio * 25 + calDiffRatio * 30);

  const missingProtein = Math.max(0, profile.proteinGoalG - totalProtein);

  return (
    <div className="space-y-4 pb-28">
      {/* Greeting Header */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <p className="text-xs font-semibold text-gray-400">Bugünkü Özet</p>
          <h1 className="text-xl font-extrabold text-gray-900">Merhaba, {profile.name} 👋</h1>
        </div>
        <div className="px-3 py-1.5 rounded-full bg-[#FFF0F3] text-[#F05273] text-xs font-bold flex items-center gap-1">
          <Zap className="w-3.5 h-3.5 fill-current" />
          <span>{profile.goal === 'lose' ? 'Yağ Yakımı' : profile.goal === 'gain' ? 'Kas Gelişimi' : 'Form Koruma'}</span>
        </div>
      </div>

      {/* Main Calorie Ring Card */}
      <div className="bg-white rounded-3xl p-5 shadow-[0_6px_24px_rgba(17,24,39,0.04)] border border-gray-100">
        <div className="flex items-center justify-between gap-4">
          {/* SVG Ring */}
          <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="#F3F4F6"
                strokeWidth="11"
              />
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke={remaining < 0 ? '#EF4444' : '#F05273'}
                strokeWidth="11"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[11px] font-semibold text-gray-400">
                {remaining >= 0 ? 'Kalan' : 'Fazla'}
              </span>
              <span className="text-2xl font-extrabold text-gray-900 leading-none mt-0.5">
                {Math.abs(remaining)}
              </span>
              <span className="text-[10px] font-bold text-gray-400 mt-0.5">kcal</span>
            </div>
          </div>

          {/* Right stats */}
          <div className="flex-1 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-500 font-medium">Hedef</span>
              <span className="font-extrabold text-gray-900">{profile.dailyCalories} kcal</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-500 font-medium">Alınan</span>
              <span className="font-extrabold text-[#F05273]">{totalCalories} kcal</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-500 font-medium flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-orange-500" /> Spor Yakımı
              </span>
              <span className="font-extrabold text-emerald-600">+{burnedCalories} kcal</span>
            </div>
          </div>
        </div>

        {/* Macro Progress Bars */}
        <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-gray-100">
          {[
            { label: 'Protein', val: totalProtein, goal: profile.proteinGoalG, color: 'bg-[#F05273]' },
            { label: 'Karb.', val: totalCarbs, goal: profile.carbsGoalG, color: 'bg-amber-400' },
            { label: 'Yağ', val: totalFat, goal: profile.fatGoalG, color: 'bg-emerald-500' },
          ].map((m) => {
            const pct = Math.min(100, Math.round((m.val / Math.max(1, m.goal)) * 100));
            return (
              <div key={m.label}>
                <div className="flex items-baseline justify-between text-[11px] mb-1">
                  <span className="font-bold text-gray-700">{m.label}</span>
                  <span className="text-gray-400 font-semibold">
                    {m.val}/{m.goal}g
                  </span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full ${m.color} rounded-full transition-all duration-300`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Diet Quality Score & Smart Macro Tip */}
      <div className="bg-white rounded-3xl p-4 shadow-[0_6px_24px_rgba(17,24,39,0.04)] border border-gray-100 flex items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold text-gray-400">Günlük Diyet Kalite Skoru</div>
          <div className="text-xs font-semibold text-gray-700 mt-0.5">
            {meals.length === 0
              ? 'İlk öğününü eklediğinde skorun hesaplanır.'
              : missingProtein > 25
              ? `Protein hedefin için ${missingProtein}g açık var (örn. Tavuk/Lor/Shake).`
              : 'Makro dengen harika gidiyor! 🎯'}
          </div>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-[#FFF0F3] text-[#F05273] flex flex-col items-center justify-center shrink-0">
          <span className="text-base font-extrabold leading-none">{dietScore}</span>
          <span className="text-[9px] font-bold opacity-75">/100</span>
        </div>
      </div>

      {/* Apple Health & Watch Sync Strip */}
      <button
        onClick={onGoToProfile}
        className="w-full text-left bg-white rounded-3xl p-3.5 shadow-[0_6px_24px_rgba(17,24,39,0.04)] border border-gray-100 flex items-center justify-between gap-3 cursor-pointer hover:border-[#F05273]/40 transition"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center shrink-0">
            {healthMetrics.source !== 'none' ? (
              <HeartPulse className="w-5 h-5" />
            ) : (
              <Watch className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="text-xs font-extrabold text-gray-900">
              {healthMetrics.source !== 'none'
                ? 'Apple Sağlık / Saat Bağlı'
                : 'Apple Sağlık & Saat Bağla'}
            </div>
            <div className="text-[11px] text-gray-500">
              {healthMetrics.source !== 'none'
                ? `${healthMetrics.steps.toLocaleString('tr-TR')} adım • ${healthMetrics.activeCalories} kcal aktif yakım`
                : 'Adım, nabız ve aktif kaloriyi senkronize etmek için tıkla'}
            </div>
          </div>
        </div>
        <span className="text-[11px] font-bold text-[#F05273] shrink-0">
          {healthMetrics.source !== 'none' ? 'Güncelle' : 'Bağla →'}
        </span>
      </button>

      {/* Water Tracker Card */}
      <div className="bg-white rounded-3xl p-4 shadow-[0_6px_24px_rgba(17,24,39,0.04)] border border-gray-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center shrink-0">
            <Droplets className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-extrabold text-gray-900">Su Takibi</span>
              <span className="font-bold text-blue-600">
                {(waterMl / 1000).toFixed(2)} / {(profile.waterGoalMl / 1000).toFixed(1)} L
              </span>
            </div>
            <div className="h-2 bg-blue-50 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all duration-300"
                style={{ width: `${waterPct}%` }}
              />
            </div>
          </div>
        </div>
        <button
          onClick={() => onAddWater(250)}
          className="px-3.5 py-2.5 rounded-2xl bg-blue-500 hover:bg-blue-600 active:scale-95 text-white text-xs font-bold transition cursor-pointer shrink-0"
        >
          +250 ml
        </button>
      </div>

      {/* Meals Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-base font-extrabold text-gray-900 flex items-center gap-1.5">
            <Utensils className="w-4 h-4 text-[#F05273]" />
            Bugünkü Öğünler
          </h2>
          <button
            onClick={() => onOpenScanner('lunch')}
            className="text-xs font-bold text-[#F05273] hover:underline cursor-pointer"
          >
            + AI ile Tara
          </button>
        </div>

        {CATEGORY_META.map((cat) => {
          const catMeals = meals.filter((m) => m.category === cat.id);
          const catCal = catMeals.reduce((s, m) => s + m.calories, 0);

          return (
            <div
              key={cat.id}
              className="bg-white rounded-3xl p-4 shadow-[0_4px_18px_rgba(17,24,39,0.03)] border border-gray-100"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">{cat.icon}</span>
                  <div>
                    <div className="font-extrabold text-sm text-gray-900">{cat.label}</div>
                    <div className="text-[11px] text-gray-400 font-semibold">
                      {catMeals.length > 0 ? `${catCal} kcal • ${catMeals.length} besin` : 'Henüz eklenmedi'}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onOpenScanner(cat.id)}
                  className="w-9 h-9 rounded-full bg-[#FFF0F3] hover:bg-[#FFE0E7] text-[#F05273] flex items-center justify-center transition cursor-pointer"
                  aria-label={`${cat.label} ekle`}
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>

              {catMeals.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-gray-100 space-y-2">
                  {catMeals.map((m) => (
                    <div key={m.id} className="flex items-center justify-between gap-2.5 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-2xl bg-[#FFF5F7] border border-[#FFE4EA] flex items-center justify-center text-xl shrink-0">
                          {m.emoji}
                        </div>
                        <div className="truncate">
                          <div className="font-bold text-gray-800 truncate">{m.name}</div>
                          <div className="text-[10px] text-gray-400">
                            {m.serving} • P:{m.protein}g K:{m.carbs}g Y:{m.fat}g
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-extrabold text-gray-800">{m.calories} kcal</span>
                        <button
                          onClick={() => onDeleteMeal(m.id)}
                          className="text-gray-300 hover:text-red-500 transition cursor-pointer"
                          aria-label="Sil"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
