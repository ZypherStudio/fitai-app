import React, { useState } from 'react';
import { ChevronLeft, Flame, Sparkles, Target, Dumbbell, HeartPulse, Check } from 'lucide-react';
import { AuthUser } from '../services/authService';
import { ActivityLevel, GenderType, GoalType, UserProfile } from '../types';
import { calculateNutritionTargets } from '../utils/nutrition';
import { AuthModal } from './AuthModal';
import { BrandLogo } from './BrandLogo';

interface OnboardingFlowProps {
  onComplete: (profile: UserProfile) => void;
  onAuthLogin?: (user: AuthUser, isNew: boolean) => void;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onComplete, onAuthLogin }) => {
  const [step, setStep] = useState(0);
  const [showAuthModal, setShowAuthModal] = useState<'login' | 'register' | null>(null);
  const [name, setName] = useState('Erdal');
  const [gender, setGender] = useState<GenderType>('male');
  const [ageInput, setAgeInput] = useState('26');
  const [heightInput, setHeightInput] = useState('178');
  const [weightInput, setWeightInput] = useState('78');
  const [targetWeightInput, setTargetWeightInput] = useState('73');
  const [goal, setGoal] = useState<GoalType>('lose');
  const [activity, setActivity] = useState<ActivityLevel>('moderate');

  const age = Math.min(100, Math.max(10, parseInt(ageInput, 10) || 26));
  const heightCm = Math.min(240, Math.max(100, parseInt(heightInput, 10) || 175));
  const weightKg = Math.min(300, Math.max(30, parseFloat(weightInput) || 75));
  const targetWeightKg = Math.min(300, Math.max(30, parseFloat(targetWeightInput) || 70));

  const targets = calculateNutritionTargets({
    gender,
    age,
    heightCm,
    weightKg,
    goal,
    activity,
  });

  const handleFinish = () => {
    onComplete({
      name: name.trim() || 'Sporcu',
      gender,
      age,
      heightCm,
      weightKg,
      targetWeightKg,
      goal,
      activity,
      dailyCalories: targets.dailyCalories,
      proteinGoalG: targets.proteinGoalG,
      carbsGoalG: targets.carbsGoalG,
      fatGoalG: targets.fatGoalG,
      waterGoalMl: targets.waterGoalMl,
      onboardingDone: true,
    });
  };

  if (step === 0) {
    return (
      <div className="min-h-[100dvh] bg-white flex flex-col justify-between px-6 pt-6 pb-8">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <div className="w-14" />
          <BrandLogo size="md" />
          <div className="px-3 py-1.5 rounded-full bg-[#F6F7F9] border border-gray-100 text-xs font-bold flex items-center gap-1.5 text-gray-800">
            <span>🇹🇷</span>
            <span>TR</span>
          </div>
        </div>

        {/* Plate scanner hero */}
        <div className="relative mx-auto my-6 w-full max-w-[330px] aspect-square flex items-center justify-center">
          {/* Green corner brackets */}
          <div className="absolute top-0 left-0 w-10 h-10 border-t-[3.5px] border-l-[3.5px] border-[#16C784] rounded-tl-2xl" />
          <div className="absolute top-0 right-0 w-10 h-10 border-t-[3.5px] border-r-[3.5px] border-[#16C784] rounded-tr-2xl" />
          <div className="absolute bottom-0 left-0 w-10 h-10 border-b-[3.5px] border-l-[3.5px] border-[#16C784] rounded-bl-2xl" />
          <div className="absolute bottom-0 right-0 w-10 h-10 border-b-[3.5px] border-r-[3.5px] border-[#16C784] rounded-br-2xl" />

          {/* Clean circular plate */}
          <div className="w-[82%] h-[82%] rounded-full bg-gradient-to-br from-white to-gray-100 shadow-[0_20px_50px_rgba(0,0,0,0.09)] border border-gray-100 flex items-center justify-center relative overflow-hidden">
            <div className="w-[86%] h-[86%] rounded-full bg-[#FAFAFA] border border-gray-100 relative flex items-center justify-center">
              {/* Stylized food items on plate */}
              <div className="absolute top-5 left-10 text-5xl drop-shadow-sm">🍚</div>
              <div className="absolute bottom-7 left-7 text-6xl drop-shadow-sm">🍗</div>
              <div className="absolute top-12 right-7 text-4xl drop-shadow-sm">🍅</div>
              <div className="absolute bottom-8 right-9 text-5xl drop-shadow-sm">🥬</div>
            </div>
          </div>

          {/* Floating AI detection pills */}
          <div className="absolute top-3 left-6 bg-black/75 backdrop-blur-md text-white px-3 py-1.5 rounded-full flex items-center gap-2 shadow-lg">
            <span className="text-base">🍚</span>
            <div className="leading-tight">
              <div className="text-[11px] font-bold">Esmer pirinç</div>
              <div className="text-[10px] text-gray-300">135 kalori</div>
            </div>
          </div>

          <div className="absolute top-20 right-0 bg-black/75 backdrop-blur-md text-white px-3 py-1.5 rounded-full flex items-center gap-2 shadow-lg">
            <span className="text-base">🍅</span>
            <div className="leading-tight">
              <div className="text-[11px] font-bold">Çeri domates</div>
              <div className="text-[10px] text-gray-300">11 kalori</div>
            </div>
          </div>

          <div className="absolute bottom-20 -left-1 bg-black/75 backdrop-blur-md text-white px-3 py-1.5 rounded-full flex items-center gap-2 shadow-lg">
            <span className="text-base">🍗</span>
            <div className="leading-tight">
              <div className="text-[11px] font-bold">Tavuk göğsü</div>
              <div className="text-[10px] text-gray-300">248 kalori</div>
            </div>
          </div>

          <div className="absolute bottom-5 right-8 bg-black/75 backdrop-blur-md text-white px-3 py-1.5 rounded-full flex items-center gap-2 shadow-lg">
            <span className="text-base">🥬</span>
            <div className="leading-tight">
              <div className="text-[11px] font-bold">Ispanak</div>
              <div className="text-[10px] text-gray-300">9 kalori</div>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="space-y-4 text-center">
          <h1 className="text-[30px] font-extrabold leading-[1.15] tracking-tight text-[#111827]">
            Hedeflerine bugün
            <br />
            ulaşmaya başla
          </h1>
          <p className="text-sm text-gray-500 max-w-xs mx-auto">
            Açık kaynak yapay zeka ile tabağını tanı, makrolarını yönet ve antrenmanlarını takip et.
          </p>

          <button
            onClick={() => setStep(1)}
            className="w-full py-4 rounded-full bg-[#F05273] hover:bg-[#e04163] active:scale-[0.98] transition text-white font-bold text-base shadow-[0_10px_24px_rgba(240,82,115,0.28)] cursor-pointer"
          >
            Devam et
          </button>

          <button
            onClick={() => setShowAuthModal('login')}
            className="text-sm text-gray-600 hover:text-gray-900 transition cursor-pointer"
          >
            Zaten hesabın var mı? <span className="font-bold text-[#111827]">Giriş Yap / Kayıt Ol</span>
          </button>
        </div>

        {showAuthModal && (
          <AuthModal
            initialMode={showAuthModal}
            onClose={() => setShowAuthModal(null)}
            onSuccess={(user, isNew) => {
              setShowAuthModal(null);
              if (isNew) {
                setName(user.name);
                setStep(1);
                onAuthLogin?.(user, true);
              } else {
                onAuthLogin?.(user, false);
              }
            }}
          />
        )}
      </div>
    );
  }

  const progressPct = (step / 4) * 100;

  return (
    <div className="min-h-[100dvh] bg-white flex flex-col justify-between px-6 pt-5 pb-8">
      {/* Header with back + progress bar */}
      <div>
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="w-10 h-10 rounded-full bg-[#F6F7F9] hover:bg-gray-200 flex items-center justify-center transition cursor-pointer"
            aria-label="Geri"
          >
            <ChevronLeft className="w-5 h-5 text-gray-800" />
          </button>
          <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#F05273] rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="w-10 text-right text-xs font-bold text-gray-400">{step}/4</div>
        </div>

        {/* Step 1: Goal */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-extrabold text-gray-900">Ana hedefin nedir?</h2>
              <p className="text-sm text-gray-500">
                Kalori, makro ve antrenman programını buna göre özelleştireceğiz.
              </p>
            </div>

            <div className="space-y-3">
              {[
                {
                  id: 'lose' as GoalType,
                  title: 'Yağ Yak & Kilo Ver',
                  desc: 'Kas kütleni koruyarak sürdürülebilir kalori açığı oluştur.',
                  icon: Flame,
                  badge: 'Popüler',
                },
                {
                  id: 'gain' as GoalType,
                  title: 'Kas Yap & Güçlen',
                  desc: 'Yüksek protein ve hipertrofi odaklı antrenmanlarla hacim kazan.',
                  icon: Dumbbell,
                  badge: 'Hipertrofi',
                },
                {
                  id: 'maintain' as GoalType,
                  title: 'Formu Koru & Sağlıklı Yaşa',
                  desc: 'Dengeli beslenme ve düzenli hareketle enerjini yükselt.',
                  icon: HeartPulse,
                  badge: 'Dengeli',
                },
              ].map((item) => {
                const Icon = item.icon;
                const active = goal === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setGoal(item.id)}
                    className={`w-full text-left p-4 rounded-2xl border-2 transition flex items-start gap-3.5 cursor-pointer ${
                      active
                        ? 'border-[#F05273] bg-[#FFF5F7]'
                        : 'border-gray-100 bg-[#FAFAFA] hover:border-gray-200'
                    }`}
                  >
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        active ? 'bg-[#F05273] text-white' : 'bg-white text-gray-600 border border-gray-100'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-gray-900">{item.title}</span>
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            active ? 'bg-[#F05273]/15 text-[#F05273]' : 'bg-gray-200/70 text-gray-600'
                          }`}
                        >
                          {item.badge}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{item.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2: Educational card (Welmi-style) */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center space-y-2.5">
              <h2 className="text-[26px] font-extrabold text-gray-900 leading-tight">
                Protein neden farklı çalışır
              </h2>
              <p className="text-sm text-gray-500 leading-relaxed max-w-xs mx-auto">
                Vücudun yağ ve karbonhidratı proteinden daha kolay depolar. Bu yüzden düzenli protein
                almak önemli.
              </p>
            </div>

            <div className="bg-[#FFF9FA] border border-[#FDE8ED] rounded-3xl p-4 grid grid-cols-3 gap-2.5">
              {/* Protein */}
              <div className="bg-white rounded-2xl p-3 flex flex-col items-center text-center shadow-sm border border-[#FFE4EA]">
                <div className="w-14 h-14 rounded-full bg-[#FFF0F3] flex items-center justify-center text-3xl mb-3">
                  🥩
                </div>
                <div className="font-extrabold text-sm text-gray-900">Protein</div>
                <div className="text-xs text-gray-500 mt-1 mb-4">Enerji verir</div>
                <div className="mt-auto w-full py-2 px-1 rounded-xl bg-[#FFE4EA] text-[#E03E60] text-[11px] font-bold">
                  Depolanmaz
                </div>
              </div>

              {/* Yağlar */}
              <div className="bg-transparent rounded-2xl p-3 flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center text-3xl mb-3 shadow-xs">
                  🥑
                </div>
                <div className="font-extrabold text-sm text-gray-900">Yağlar</div>
                <div className="text-xs text-gray-500 mt-1 mb-4 leading-tight">Kolay depolanır</div>
                <div className="mt-auto w-full py-1.5 px-1 rounded-xl bg-gray-100 text-gray-600 text-[11px] font-semibold leading-tight">
                  Yağa dönüşebilir
                </div>
              </div>

              {/* Karb */}
              <div className="bg-transparent rounded-2xl p-3 flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center text-3xl mb-3 shadow-xs">
                  🍚
                </div>
                <div className="font-extrabold text-sm text-gray-900">Karb.</div>
                <div className="text-xs text-gray-500 mt-1 mb-4">Enerji verir</div>
                <div className="mt-auto w-full py-1.5 px-1 rounded-xl bg-gray-100 text-gray-600 text-[11px] font-semibold leading-tight">
                  Fazlası depolanır
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F6F7F9] flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-[#F05273] shrink-0" />
              <p className="text-xs text-gray-600 leading-relaxed">
                FitAI, günlük protein hedefini otomatik hesaplayıp spor sonrası kas onarımını korur.
              </p>
            </div>
          </div>
        )}

        {/* Step 3: Body metrics */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="text-center space-y-1">
              <h2 className="text-2xl font-extrabold text-gray-900">Vücut bilgilerin</h2>
              <p className="text-xs text-gray-500">Bilimsel BMR + TDEE hesabın için gerekli</p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-600 mb-1 block">Adın</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-[#F6F7F9] border border-gray-200 text-sm font-semibold focus:outline-none focus:border-[#F05273]"
                  placeholder="Adın"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {(['male', 'female'] as GenderType[]).map((g) => (
                  <button
                    key={g}
                    onClick={() => setGender(g)}
                    className={`py-3 rounded-2xl font-bold text-sm border-2 transition cursor-pointer ${
                      gender === g
                        ? 'border-[#F05273] bg-[#FFF5F7] text-[#F05273]'
                        : 'border-gray-100 bg-[#F6F7F9] text-gray-600'
                    }`}
                  >
                    {g === 'male' ? '👨 Erkek' : '👩 Kadın'}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-xs font-bold text-gray-600 mb-1 block">Yaş</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={ageInput}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => setAgeInput(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="Örn: 26"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F6F7F9] border border-gray-200 text-sm font-bold focus:outline-none focus:border-[#F05273]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 mb-1 block">Boy (cm)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={heightInput}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => setHeightInput(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="Örn: 178"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F6F7F9] border border-gray-200 text-sm font-bold focus:outline-none focus:border-[#F05273]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 mb-1 block">Güncel Kilo (kg)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={weightInput}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => setWeightInput(e.target.value.replace(',', '.').replace(/[^0-9.]/g, ''))}
                    placeholder="Örn: 78"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F6F7F9] border border-gray-200 text-sm font-bold focus:outline-none focus:border-[#F05273]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 mb-1 block">Hedef Kilo (kg)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={targetWeightInput}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => setTargetWeightInput(e.target.value.replace(',', '.').replace(/[^0-9.]/g, ''))}
                    placeholder="Örn: 73"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F6F7F9] border border-gray-200 text-sm font-bold focus:outline-none focus:border-[#F05273]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 mb-1.5 block">Aktivite Düzeyin</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'sedentary' as ActivityLevel, label: 'Hareketsiz' },
                    { id: 'light' as ActivityLevel, label: 'Hafif (1-2 gün)' },
                    { id: 'moderate' as ActivityLevel, label: 'Orta (3-4 gün)' },
                    { id: 'active' as ActivityLevel, label: 'Yoğun (5+ gün)' },
                  ].map((act) => (
                    <button
                      key={act.id}
                      onClick={() => setActivity(act.id)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        activity === act.id
                          ? 'border-[#F05273] bg-[#FFF5F7] text-[#F05273]'
                          : 'border-gray-200 bg-[#F6F7F9] text-gray-600'
                      }`}
                    >
                      {act.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Summary */}
        {step === 4 && (
          <div className="space-y-5">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-full bg-[#E8FAF2] text-[#16C784] flex items-center justify-center mx-auto">
                <Check className="w-7 h-7 stroke-[2.5]" />
              </div>
              <h2 className="text-2xl font-extrabold text-gray-900">
                {name}, kişisel planın hazır!
              </h2>
              <p className="text-xs text-gray-500">
                Metabolizma hızın (BMR): <strong>{targets.bmr} kcal</strong> • Günlük harcaman:{' '}
                <strong>{targets.tdee} kcal</strong>
              </p>
            </div>

            <div className="bg-gradient-to-br from-[#F05273] to-[#D93B5C] text-white rounded-3xl p-5 shadow-[0_14px_30px_rgba(240,82,115,0.28)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider opacity-85">
                  Günlük Hedef Kalori
                </span>
                <Target className="w-5 h-5 opacity-90" />
              </div>
              <div className="text-4xl font-extrabold mt-1">
                {targets.dailyCalories} <span className="text-lg font-semibold opacity-85">kcal</span>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-white/20 text-center">
                <div>
                  <div className="text-[11px] opacity-80">Protein</div>
                  <div className="text-base font-extrabold">{targets.proteinGoalG}g</div>
                </div>
                <div>
                  <div className="text-[11px] opacity-80">Karbonhidrat</div>
                  <div className="text-base font-extrabold">{targets.carbsGoalG}g</div>
                </div>
                <div>
                  <div className="text-[11px] opacity-80">Sağlıklı Yağ</div>
                  <div className="text-base font-extrabold">{targets.fatGoalG}g</div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F6F7F9] flex items-center justify-between">
              <span className="text-sm font-bold text-gray-700">💧 Günlük Su Hedefi</span>
              <span className="text-sm font-extrabold text-blue-600">
                {(targets.waterGoalMl / 1000).toFixed(1)} Litre
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Next Button */}
      <button
        onClick={() => (step < 4 ? setStep(step + 1) : handleFinish())}
        className="w-full py-4 rounded-full bg-[#F05273] hover:bg-[#e04163] active:scale-[0.98] transition text-white font-bold text-base shadow-[0_10px_24px_rgba(240,82,115,0.28)] cursor-pointer mt-6"
      >
        {step < 4 ? 'Devam et' : 'Uygulamaya Başla'}
      </button>
    </div>
  );
};
