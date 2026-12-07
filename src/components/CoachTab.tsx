import React, { useState } from 'react';
import { Bot, Check, Cpu, Loader2, Plus, RefreshCw, Send, Sparkles, Utensils, Watch } from 'lucide-react';
import { TURKISH_FOODS } from '../data/turkishFoods';
import { askDietCoachAi } from '../services/dietAi';
import {
  AiSettings,
  ChatMessage,
  FoodItem,
  HealthMetrics,
  LoggedMeal,
  MealCategory,
  UserProfile,
} from '../types';
import { generatePersonalizedDietPlan, PlannedMealSlot } from '../utils/dietPlanGenerator';

interface CoachTabProps {
  profile: UserProfile;
  meals: LoggedMeal[];
  burnedCalories: number;
  aiSettings: AiSettings;
  healthMetrics: HealthMetrics;
  onAddMeals: (items: Omit<LoggedMeal, 'id' | 'timestamp'>[]) => void;
  onGoToSettings: () => void;
}

const QUICK_PROMPTS = [
  'Bana günlük diyet listesi ver',
  '30 dk koşu kaç kalori yakar?',
  'Bu saatte ne yemeliyim?',
  'Saat bağlantısı nasıl çalışıyor?',
];

export const CoachTab: React.FC<CoachTabProps> = ({
  profile,
  meals,
  burnedCalories,
  aiSettings,
  healthMetrics,
  onAddMeals,
  onGoToSettings,
}) => {
  const [subTab, setSubTab] = useState<'chat' | 'plan'>('chat');
  const [addedSlots, setAddedSlots] = useState<Record<string, boolean>>({});
  const [dietPlan, setDietPlan] = useState<PlannedMealSlot[]>(() =>
    generatePersonalizedDietPlan(profile)
  );
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Merhaba ${profile.name}! Ben FitAI Koçun. Şu an günlük **${profile.dailyCalories} kcal** hedefine, girdiğin öğünlere, **${profile.weightKg} kg** vücut ağırlığına ve günün saatine göre çalışıyorum.\n\nİstersen yukarıdaki **"Diyet Listem"** sekmesinden sana özel günlük menüyü görebilir, yemekleri **Değiştir** butonuyla güncelleyip tek tıkla ekleyebilirsin.`,
      timestamp: 'Şimdi',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSwapFood = (category: MealCategory, itemIdx: number, currentItem: FoodItem) => {
    const candidates = TURKISH_FOODS.filter(
      (f) =>
        f.id !== currentItem.id &&
        Math.abs(f.calories - currentItem.calories) <= 130
    );
    if (candidates.length === 0) return;
    const replacement = candidates[Math.floor(Math.random() * candidates.length)];
    setDietPlan((prev) =>
      prev.map((slot) => {
        if (slot.category !== category) return slot;
        const nextItems = slot.items.map((it, idx) => (idx === itemIdx ? replacement : it));
        return {
          ...slot,
          items: nextItems,
          totalCalories: nextItems.reduce((s, i) => s + i.calories, 0),
        };
      })
    );
    setAddedSlots((prev) => ({ ...prev, [category]: false }));
  };

  const sendPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const reply = await askDietCoachAi({
      question: trimmed,
      profile,
      meals,
      burnedCalories,
      healthMetrics,
      settings: aiSettings,
    });

    const botMsg: ChatMessage = {
      id: `a-${Date.now()}`,
      role: 'assistant',
      content: reply,
      timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, botMsg]);
    setLoading(false);
  };

  const providerLabel =
    aiSettings.provider === 'ollama'
      ? `Ollama • ${aiSettings.ollamaModel}`
      : aiSettings.provider === 'openrouter'
      ? `OpenRouter • ${aiSettings.cloudModel}`
      : aiSettings.provider === 'gemini'
      ? `Gemini • ${aiSettings.cloudModel}`
      : 'FitAI Diyet & MET Motoru (Yerel)';

  const watchConnected = healthMetrics.source !== 'none';

  return (
    <div className="flex flex-col h-[calc(100dvh-105px)] pb-4">
      {/* Header + Transparent Connection Status */}
      <div className="pt-1 pb-2.5 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#FFF0F3] text-[#F05273] flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
          <div>
            <h1 className="text-base font-extrabold text-gray-900">AI Diyet & Spor Koçu</h1>
            <p className="text-[11px] font-semibold text-[#16C784] flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Gömülü FitAI Beyni Aktif
            </p>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full bg-[#FFF0F3] text-[10px] font-bold text-[#F05273]">
          Canlı Analiz
        </span>
      </div>

        {/* Watch & Time Status Strip */}
        <div className="flex items-center justify-between px-3 py-1.5 rounded-2xl bg-white border border-gray-100 text-[10px]">
          <button
            onClick={onGoToSettings}
            className="flex items-center gap-1.5 font-bold text-gray-600 cursor-pointer"
          >
            <Watch className={`w-3.5 h-3.5 ${watchConnected ? 'text-emerald-600' : 'text-gray-400'}`} />
            <span>
              {watchConnected
                ? `Saat/Sağlık Bağlı (${healthMetrics.steps} adım • ${healthMetrics.activeCalories} kcal)`
                : 'Saat bağlı değil — MET formülü aktif (Bağlamak için tıkla)'}
            </span>
          </button>
        </div>

        {/* Sub-tabs: AI Sohbet | AI Diyet Listem */}
        <div className="grid grid-cols-2 bg-gray-200/70 p-1 rounded-2xl">
          <button
            onClick={() => setSubTab('chat')}
            className={`py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              subTab === 'chat' ? 'bg-white text-[#F05273] shadow-xs' : 'text-gray-600'
            }`}
          >
            <Bot className="w-3.5 h-3.5" /> AI Sohbet
          </button>
          <button
            onClick={() => setSubTab('plan')}
            className={`py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              subTab === 'plan' ? 'bg-white text-[#F05273] shadow-xs' : 'text-gray-600'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" /> Diyet Listem
          </button>
        </div>
      </div>

      {subTab === 'chat' ? (
        <>
          <div className="flex-1 overflow-y-auto space-y-3 pr-1 no-scrollbar">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[86%] rounded-3xl px-4 py-3 text-xs leading-relaxed whitespace-pre-line ${
                    m.role === 'user'
                      ? 'bg-[#F05273] text-white rounded-br-md font-medium'
                      : 'bg-white border border-gray-100 text-gray-800 rounded-bl-md shadow-xs'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-100 rounded-3xl px-4 py-3 flex items-center gap-2 text-xs text-gray-500">
                  <Loader2 className="w-4 h-4 animate-spin text-[#F05273]" />
                  <span>Hesaplanıyor...</span>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar py-2.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                onClick={() => sendPrompt(q)}
                className="px-3 py-1.5 rounded-full bg-white border border-gray-200 text-[11px] font-bold text-gray-700 hover:border-[#F05273] hover:text-[#F05273] shrink-0 transition cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 bg-white p-1.5 rounded-full border border-gray-200 shadow-xs">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendPrompt(input)}
              placeholder="Diyet listesi, hareket kalorisi veya öğün sor..."
              className="flex-1 px-3.5 py-2 text-xs bg-transparent focus:outline-none"
            />
            <button
              onClick={() => sendPrompt(input)}
              disabled={loading || !input.trim()}
              className="w-9 h-9 rounded-full bg-[#F05273] hover:bg-[#e04163] text-white flex items-center justify-center transition disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </>
      ) : (
        <div className="flex-1 overflow-y-auto space-y-3 pr-1 no-scrollbar pb-16">
          <div className="bg-gradient-to-r from-[#F05273] to-[#D93B5C] text-white rounded-3xl p-4">
            <div className="text-[11px] opacity-85 font-semibold">
              {profile.goal === 'lose'
                ? 'Yağ Yakımı Diyet Planı'
                : profile.goal === 'gain'
                ? 'Kas Gelişimi Diyet Planı'
                : 'Dengeli Form Diyet Planı'}
            </div>
            <div className="text-lg font-extrabold mt-0.5">
              Günlük ~{dietPlan.reduce((s, d) => s + d.totalCalories, 0)} kcal Menü
            </div>
            <p className="text-[11px] opacity-90 mt-1">
              Hedefine ({profile.dailyCalories} kcal) göre Türk mutfağından otomatik dengelendi.
            </p>
          </div>

          {dietPlan.map((slot) => {
            const isAdded = addedSlots[slot.category];
            return (
              <div
                key={slot.category}
                className="bg-white rounded-3xl p-4 border border-gray-100 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-extrabold text-sm text-gray-900">{slot.categoryLabel}</div>
                    <div className="text-[11px] font-bold text-[#F05273]">{slot.totalCalories} kcal</div>
                  </div>
                  <button
                    disabled={isAdded}
                    onClick={() => {
                      onAddMeals(
                        slot.items.map((item) => ({
                          category: slot.category,
                          name: item.name,
                          calories: item.calories,
                          protein: item.protein,
                          carbs: item.carbs,
                          fat: item.fat,
                          serving: item.serving,
                          emoji: item.emoji,
                        }))
                      );
                      setAddedSlots((prev) => ({ ...prev, [slot.category]: true }));
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 cursor-pointer ${
                      isAdded
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-[#FFF0F3] text-[#F05273] hover:bg-[#FFE0E7]'
                    }`}
                  >
                    {isAdded ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    <span>{isAdded ? 'Eklendi' : 'Bugüne Ekle'}</span>
                  </button>
                </div>

                <div className="space-y-2 pt-2 border-t border-gray-100">
                  {slot.items.map((item, idx) => (
                    <div key={`${item.id}-${idx}`} className="flex items-center justify-between text-xs gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#FFF5F7] border border-[#FFE4EA] flex items-center justify-center text-lg shrink-0">
                          {item.emoji}
                        </div>
                        <div className="truncate">
                          <div className="text-gray-800 font-bold truncate">{item.name}</div>
                          <div className="text-[10px] text-gray-400">
                            {item.serving} • P:{item.protein}g K:{item.carbs}g Y:{item.fat}g
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="font-extrabold text-gray-800">{item.calories} kcal</span>
                        <button
                          onClick={() => handleSwapFood(slot.category, idx, item)}
                          title="Alternatif yemekle değiştir"
                          className="w-7 h-7 rounded-full bg-gray-100 hover:bg-[#FFF0F3] text-gray-500 hover:text-[#F05273] flex items-center justify-center transition cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
