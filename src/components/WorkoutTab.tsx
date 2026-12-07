import React, { useEffect, useState } from 'react';
import {
  Bluetooth,
  CheckCircle2,
  Clock,
  Dumbbell,
  Flame,
  Heart,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Timer,
  X,
} from 'lucide-react';
import { EXERCISE_LIBRARY } from '../data/workouts';
import { connectBleHeartRate } from '../services/appleHealth';
import { ACTIVITY_MET_LIST, calculateActivityCalories } from '../utils/caloriesBurned';
import { ExerciseItem, GoalType, WorkoutProgram } from '../types';
import { ExerciseVisual } from './ExerciseVisual';
import { LiveCardioTracker } from './LiveCardioTracker';

interface WorkoutTabProps {
  goal: GoalType;
  weightKg: number;
  programs: WorkoutProgram[];
  extraBurnedCalories: number;
  liveHr: number | null;
  onUpdateLiveHr: (bpm: number | null) => void;
  onCompleteSet: (programId: string, exerciseId: string) => void;
  onUpdateWeight: (programId: string, exerciseId: string, delta: number) => void;
  onAddExercise: (programId: string, exercise: Omit<ExerciseItem, 'id' | 'completedSets'>) => void;
  onAddExtraCardio: (calories: number) => void;
}

const MUSCLE_FILTERS = ['Tümü', 'Göğüs', 'Sırt', 'Omuz', 'Bacak', 'Kol', 'Karın', 'Kardiyo'];

export const WorkoutTab: React.FC<WorkoutTabProps> = ({
  goal,
  weightKg,
  programs,
  extraBurnedCalories,
  liveHr,
  onUpdateLiveHr,
  onCompleteSet,
  onUpdateWeight,
  onAddExercise,
  onAddExtraCardio,
}) => {
  const recommended = programs.find((p) => p.goalMatch.includes(goal)) || programs[0];
  const [selectedId, setSelectedId] = useState(recommended.id);
  const [restSeconds, setRestSeconds] = useState<number | null>(null);
  const [showLibrary, setShowLibrary] = useState(false);
  const [previewExercise, setPreviewExercise] = useState<ExerciseItem | null>(null);
  const [muscleFilter, setMuscleFilter] = useState('Tümü');
  const [bleStatus, setBleStatus] = useState<string>('');
  const [selectedMetId, setSelectedMetId] = useState(ACTIVITY_MET_LIST[3].id);
  const [metDurationInput, setMetDurationInput] = useState('30');
  const metDurationMin = Math.max(1, parseInt(metDurationInput, 10) || 30);
  const [cardioLogs, setCardioLogs] = useState<{ label: string; minutes: number; calories: number }[]>([]);

  const activeMet = ACTIVITY_MET_LIST.find((a) => a.id === selectedMetId) || ACTIVITY_MET_LIST[0];
  const calculatedMetBurn = calculateActivityCalories({
    met: activeMet.met,
    weightKg,
    durationMin: metDurationMin,
    liveHr,
  });

  const activeProgram = programs.find((p) => p.id === selectedId) || programs[0];

  useEffect(() => {
    if (restSeconds === null || restSeconds <= 0) return;
    const t = setTimeout(() => setRestSeconds((s) => (s !== null ? s - 1 : null)), 1000);
    return () => clearTimeout(t);
  }, [restSeconds]);

  const handleConnectBle = async () => {
    setBleStatus('Bluetooth cihazı aranıyor...');
    try {
      const conn = await connectBleHeartRate((bpm) => {
        onUpdateLiveHr(bpm);
      });
      setBleStatus(`Bağlandı: ${conn.deviceName}`);
    } catch (err) {
      setBleStatus(err instanceof Error ? err.message : 'Bluetooth bağlantısı başarısız.');
    }
  };

  const totalSets = activeProgram.exercises.reduce((s, e) => s + e.sets, 0);
  const doneSets = activeProgram.exercises.reduce((s, e) => s + e.completedSets, 0);
  const programBurned = activeProgram.exercises.reduce(
    (s, e) => s + e.completedSets * e.caloriesPerSet,
    0
  );

  const filteredLibrary = EXERCISE_LIBRARY.filter(
    (ex) => muscleFilter === 'Tümü' || ex.muscleGroup === muscleFilter
  );

  return (
    <div className="space-y-4 pb-28">
      <div className="flex items-center justify-between pt-1">
        <div>
          <p className="text-xs font-semibold text-gray-400">Spor & Fitness</p>
          <h1 className="text-xl font-extrabold text-gray-900">Antrenman Planın 💪</h1>
        </div>
        <div className="flex items-center gap-2">
          {liveHr !== null && (
            <div className="px-2.5 py-1.5 rounded-full bg-red-50 text-red-600 text-xs font-extrabold flex items-center gap-1">
              <Heart className="w-3.5 h-3.5 fill-current animate-pulse" />
              <span>{liveHr} bpm</span>
            </div>
          )}
          <div className="px-3 py-1.5 rounded-full bg-purple-50 text-purple-700 text-xs font-bold flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-orange-500" />
            <span>{programBurned + extraBurnedCalories} kcal</span>
          </div>
        </div>
      </div>

      {/* Live Treadmill / Cycling / GPS Cardio Tracker */}
      <LiveCardioTracker
        weightKg={weightKg}
        liveHr={liveHr}
        onFinishSession={(summary) => {
          onAddExtraCardio(summary.calories);
          setCardioLogs((prev) => [summary, ...prev]);
        }}
      />

      {cardioLogs.length > 0 && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 space-y-1">
          {cardioLogs.map((log, i) => (
            <div key={i} className="flex items-center justify-between text-xs font-bold text-emerald-800">
              <span>✅ {log.label} ({log.minutes} dk)</span>
              <span>+{log.calories} kcal</span>
            </div>
          ))}
        </div>
      )}

      {/* Bluetooth Heart Rate / Watch Connect */}
      <div className="bg-white rounded-3xl p-3.5 border border-gray-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Bluetooth className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-extrabold text-gray-900">Akıllı Saat / Nabız Bandı</div>
            <div className="text-[10px] text-gray-500">
              {bleStatus || 'BLE Nabız sensörü ile canlı nabız takibi'}
            </div>
          </div>
        </div>
        <button
          onClick={handleConnectBle}
          className="px-3 py-1.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold shrink-0 cursor-pointer"
        >
          Bağla
        </button>
      </div>

      {/* Rest Timer Banner */}
      {restSeconds !== null && (
        <div className="bg-[#111827] text-white rounded-3xl p-4 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#F05273] flex items-center justify-center">
              <Timer className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-gray-300 font-semibold">Dinlenme Sayacı</div>
              <div className="text-xl font-extrabold tabular-nums">
                {restSeconds > 0 ? `${restSeconds} sn` : 'Süre Doldu! Hazırsın 🔥'}
              </div>
            </div>
          </div>
          <button
            onClick={() => setRestSeconds(null)}
            className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
          >
            Kapat
          </button>
        </div>
      )}

      {/* Program Horizontal Selector */}
      <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
        {programs.map((prog) => {
          const active = prog.id === activeProgram.id;
          return (
            <button
              key={prog.id}
              onClick={() => setSelectedId(prog.id)}
              className={`min-w-[205px] text-left p-3.5 rounded-3xl border-2 transition shrink-0 cursor-pointer ${
                active
                  ? 'border-[#F05273] bg-[#FFF5F7]'
                  : 'border-gray-100 bg-white hover:border-gray-200'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-gray-700 border border-gray-100">
                  {prog.level}
                </span>
                {prog.goalMatch[0] === goal && (
                  <span className="text-[10px] font-bold text-[#F05273]">Önerilen</span>
                )}
              </div>
              <div className="font-extrabold text-sm text-gray-900 line-clamp-1">{prog.title}</div>
              <div className="flex items-center gap-3 mt-2 text-[11px] text-gray-500 font-semibold">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {prog.durationMin} dk
                </span>
                <span className="flex items-center gap-1">
                  <Flame className="w-3 h-3 text-orange-500" /> ~{prog.estimatedCalories} kcal
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Program Progress */}
      <div className="bg-white rounded-3xl p-4 border border-gray-100 shadow-[0_4px_18px_rgba(17,24,39,0.03)]">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h2 className="font-extrabold text-sm text-gray-900">{activeProgram.title}</h2>
            <p className="text-[11px] text-gray-400">{activeProgram.subtitle}</p>
          </div>
          <button
            onClick={() => setShowLibrary(true)}
            className="px-3 py-1.5 rounded-full bg-[#FFF0F3] text-[#F05273] text-[11px] font-bold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Hareket Ekle
          </button>
        </div>
        <div className="flex items-center justify-between text-[11px] mb-1">
          <span className="text-gray-400 font-semibold">İlerleme</span>
          <span className="font-extrabold text-[#F05273]">
            {doneSets}/{totalSets} Set
          </span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#16C784] rounded-full transition-all duration-300"
            style={{ width: `${Math.round((doneSets / Math.max(1, totalSets)) * 100)}%` }}
          />
        </div>
      </div>

      {/* Exercises List */}
      <div className="space-y-3">
        {activeProgram.exercises.map((ex) => {
          const isDone = ex.completedSets >= ex.sets;
          return (
            <div
              key={ex.id}
              className={`bg-white rounded-3xl p-4 border transition ${
                isDone ? 'border-[#16C784]/40 bg-[#F4FBF8]' : 'border-gray-100'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => setPreviewExercise(ex)}
                    className="relative group cursor-pointer"
                    title="Canlı Yapılış Animasyonunu Büyüt"
                  >
                    <ExerciseVisual
                      name={ex.name}
                      muscleGroup={ex.muscleGroup}
                      isDone={isDone}
                    />
                    <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full bg-[#111827] text-white text-[8px] font-bold">
                      İzle
                    </span>
                  </button>
                  <div>
                    <div className="font-extrabold text-sm text-gray-900 flex items-center gap-1.5">
                      <span>{ex.name}</span>
                      {isDone && <CheckCircle2 className="w-4 h-4 text-[#16C784] shrink-0" />}
                    </div>
                    <div className="text-[11px] text-gray-500 font-semibold mt-0.5">
                      {ex.muscleGroup} • {ex.equipment} • {ex.sets}×{ex.reps}
                    </div>
                    <p className="text-[11px] text-gray-400 mt-1 leading-snug">💡 {ex.tip}</p>
                  </div>
                </div>
              </div>

              {/* Weight control + Set completion */}
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 gap-2">
                <div className="flex items-center gap-1.5 bg-[#F6F7F9] rounded-full px-2 py-1">
                  <button
                    onClick={() => onUpdateWeight(activeProgram.id, ex.id, -2.5)}
                    className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-gray-700 cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-[11px] font-extrabold text-gray-800 min-w-[46px] text-center">
                    {ex.weightKg > 0 ? `${ex.weightKg} kg` : 'Vücut'}
                  </span>
                  <button
                    onClick={() => onUpdateWeight(activeProgram.id, ex.id, 2.5)}
                    className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-gray-700 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {ex.restSec > 0 && (
                    <button
                      onClick={() => setRestSeconds(ex.restSec)}
                      className="px-2.5 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" /> {ex.restSec}s
                    </button>
                  )}
                  <button
                    disabled={isDone}
                    onClick={() => {
                      onCompleteSet(activeProgram.id, ex.id);
                      if (ex.completedSets + 1 < ex.sets && ex.restSec > 0) {
                        setRestSeconds(ex.restSec);
                      }
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 transition cursor-pointer ${
                      isDone
                        ? 'bg-[#16C784]/15 text-[#16C784] cursor-default'
                        : 'bg-[#F05273] hover:bg-[#e04163] text-white'
                    }`}
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>{isDone ? 'Bitti' : `Set (${ex.completedSets}/${ex.sets})`}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Scientific MET Activity Calorie Calculator */}
      <div className="bg-white rounded-3xl p-4 border border-gray-100 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-extrabold text-sm text-gray-900">Hangi Hareket Kaç Kalori Yakar?</div>
            <div className="text-[11px] text-gray-400">
              {weightKg} kg kilon {liveHr ? `ve ${liveHr} bpm nabzın ` : ''}baz alınarak MET hesabı
            </div>
          </div>
          <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-orange-50 text-orange-600">
            MET {activeMet.met}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <select
            value={selectedMetId}
            onChange={(e) => setSelectedMetId(e.target.value)}
            className="col-span-2 px-3 py-2.5 rounded-2xl bg-[#F6F7F9] border border-gray-200 text-xs font-bold text-gray-800"
          >
            {ACTIVITY_MET_LIST.map((act) => (
              <option key={act.id} value={act.id}>
                {act.emoji} {act.name}
              </option>
            ))}
          </select>
          <div className="flex items-center bg-[#F6F7F9] border border-gray-200 rounded-2xl px-2.5">
            <input
              type="number"
              inputMode="numeric"
              value={metDurationInput}
              onChange={(e) => setMetDurationInput(e.target.value)}
              className="w-full text-xs font-extrabold text-gray-900 bg-transparent focus:outline-none"
            />
            <span className="text-[10px] font-bold text-gray-400 ml-1">dk</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div>
            <span className="text-xs text-gray-500">Tahmini Yakım: </span>
            <span className="text-base font-extrabold text-[#F05273]">{calculatedMetBurn} kcal</span>
          </div>
          <button
            onClick={() => onAddExtraCardio(calculatedMetBurn)}
            className="px-4 py-2 rounded-full bg-[#111827] hover:bg-black text-white text-xs font-bold cursor-pointer"
          >
            + Bugünkü Yakıma Ekle
          </button>
        </div>
      </div>

      {/* Exercise Library Modal */}
      {showLibrary && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center">
          <div className="w-full max-w-[440px] bg-white rounded-t-3xl sm:rounded-3xl max-h-[85dvh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between shrink-0">
              <h3 className="font-extrabold text-base text-gray-900">Egzersiz Kütüphanesi ({EXERCISE_LIBRARY.length})</h3>
              <button
                onClick={() => setShowLibrary(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-5 py-3 flex gap-1.5 overflow-x-auto no-scrollbar shrink-0 border-b border-gray-50">
              {MUSCLE_FILTERS.map((mf) => (
                <button
                  key={mf}
                  onClick={() => setMuscleFilter(mf)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 cursor-pointer transition ${
                    muscleFilter === mf ? 'bg-[#F05273] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {mf}
                </button>
              ))}
            </div>
            <div className="p-5 overflow-y-auto space-y-2.5 flex-1">
              {filteredLibrary.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    onAddExercise(activeProgram.id, item);
                    setShowLibrary(false);
                  }}
                  className="w-full text-left p-3 rounded-2xl bg-[#F6F7F9] hover:bg-gray-100 flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <ExerciseVisual name={item.name} muscleGroup={item.muscleGroup} />
                    <div>
                      <div className="text-xs font-extrabold text-gray-900">{item.name}</div>
                      <div className="text-[10px] text-gray-500">
                        {item.muscleGroup} • {item.equipment} • {item.sets}×{item.reps}
                      </div>
                    </div>
                  </div>
                  <Plus className="w-4 h-4 text-[#F05273] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Live Stickman Exercise Video/Animation Guide Modal */}
      {previewExercise && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[380px] bg-white rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFF0F3] text-[#F05273]">
                  {previewExercise.muscleGroup} • {previewExercise.equipment}
                </span>
                <h3 className="font-extrabold text-base text-gray-900 mt-1">
                  {previewExercise.name}
                </h3>
              </div>
              <button
                onClick={() => setPreviewExercise(null)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col items-center justify-center py-2">
              <ExerciseVisual
                name={previewExercise.name}
                muscleGroup={previewExercise.muscleGroup}
                size="lg"
              />
              <span className="text-[11px] font-bold text-gray-400 mt-2">
                Canlı Stickman Form Rehberi
              </span>
            </div>

            <div className="bg-[#F6F7F9] rounded-2xl p-3.5 space-y-1.5 text-xs">
              <div className="font-extrabold text-gray-900">Nasıl Yapılır?</div>
              <p className="text-gray-600 leading-relaxed">{previewExercise.tip}</p>
              <div className="pt-1 text-[11px] font-bold text-[#F05273]">
                Hedef: {previewExercise.sets} set × {previewExercise.reps} • Dinlenme:{' '}
                {previewExercise.restSec} sn
              </div>
            </div>

            <button
              onClick={() => setPreviewExercise(null)}
              className="w-full py-3 rounded-full bg-[#111827] text-white text-xs font-bold cursor-pointer"
            >
              Anladım, Kapat
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
