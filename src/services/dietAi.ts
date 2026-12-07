import { pipeline } from '@huggingface/transformers';
import { TURKISH_FOODS } from '../data/turkishFoods';
import { AiSettings, DetectedPlateItem, HealthMetrics, LoggedMeal, UserProfile } from '../types';
import { ACTIVITY_MET_LIST, calculateActivityCalories } from '../utils/caloriesBurned';
import { generatePersonalizedDietPlan } from '../utils/dietPlanGenerator';
import { searchOpenFoodFacts } from './openFoodFacts';

const DIET_SYSTEM_PROMPT = `Sen FitAI adında, yalnızca kanıta dayalı diyet, beslenme ve fitness bilimi üzerine özelleşmiş bir yapay zeka koçusun.
Kurallar:
- Türkçe yanıt ver, motive edici, net ve uygulanabilir ol.
- Kullanıcının günlük kalori, protein, karbonhidrat, yağ hedeflerine ve yaptığı antrenmanlara göre öneri yap.
- Besin analizlerinde porsiyon gramajını ve makroları (kcal, P/K/Y) net ver.`;

// Singleton in-browser Vision Transformer classifier
let vitClassifierPromise: Promise<unknown> | null = null;

async function getVitClassifier() {
  if (!vitClassifierPromise) {
    vitClassifierPromise = pipeline('image-classification', 'Xenova/vit-base-patch16-224');
  }
  return vitClassifierPromise;
}

const ENGLISH_TO_TURKISH_FOOD: Record<
  string,
  { name: string; calories: number; protein: number; carbs: number; fat: number; serving: string; emoji: string }
> = {
  pizza: { name: 'Pizza (1 dilim)', calories: 285, protein: 12, carbs: 36, fat: 10, serving: '120g', emoji: '🍕' },
  cheeseburger: { name: 'Cheeseburger', calories: 350, protein: 18, carbs: 33, fat: 16, serving: '150g', emoji: '🍔' },
  hamburger: { name: 'Hamburger', calories: 310, protein: 17, carbs: 32, fat: 13, serving: '140g', emoji: '🍔' },
  guacamole: { name: 'Avokado / Guacamole', calories: 160, protein: 2, carbs: 8.5, fat: 14.7, serving: '100g', emoji: '🥑' },
  broccoli: { name: 'Haşlanmış Brokoli', calories: 35, protein: 2.8, carbs: 7, fat: 0.4, serving: '100g', emoji: '🥦' },
  banana: { name: 'Muz', calories: 105, protein: 1.3, carbs: 27, fat: 0.4, serving: '1 adet', emoji: '🍌' },
  orange: { name: 'Portakal', calories: 62, protein: 1.2, carbs: 15, fat: 0.2, serving: '1 adet', emoji: '🍊' },
  apple: { name: 'Elma', calories: 78, protein: 0.4, carbs: 21, fat: 0.2, serving: '1 adet', emoji: '🍎' },
  strawberry: { name: 'Çilek', calories: 33, protein: 0.7, carbs: 8, fat: 0.3, serving: '100g', emoji: '🍓' },
  salad: { name: 'Yeşil Salata', calories: 85, protein: 2.5, carbs: 8, fat: 5, serving: '1 kase', emoji: '🥗' },
  caesar: { name: 'Tavuklu Sezar Salata', calories: 290, protein: 26, carbs: 12, fat: 15, serving: '1 kase', emoji: '🥗' },
  steak: { name: 'Izgara Biftek', calories: 271, protein: 26, carbs: 0, fat: 18, serving: '150g', emoji: '🥩' },
  meat: { name: 'Izgara Et / Köfte', calories: 280, protein: 24, carbs: 4, fat: 18, serving: '130g', emoji: '🥩' },
  chicken: { name: 'Tavuk Göğsü (Izgara)', calories: 248, protein: 46, carbs: 0, fat: 5.4, serving: '150g', emoji: '🍗' },
  salmon: { name: 'Izgara Somon', calories: 312, protein: 34, carbs: 0, fat: 18, serving: '150g', emoji: '🐟' },
  rice: { name: 'Pirinç Pilavı', calories: 150, protein: 3, carbs: 32, fat: 1.2, serving: '120g', emoji: '🍚' },
  pasta: { name: 'Makarna', calories: 220, protein: 7.5, carbs: 43, fat: 1.5, serving: '150g', emoji: '🍝' },
  spaghetti: { name: 'Spagetti', calories: 220, protein: 7.5, carbs: 43, fat: 1.5, serving: '150g', emoji: '🍝' },
  soup: { name: 'Çorba', calories: 150, protein: 8, carbs: 20, fat: 4, serving: '1 kase', emoji: '🍲' },
  egg: { name: 'Haşlanmış Yumurta', calories: 155, protein: 12.6, carbs: 1.1, fat: 10.6, serving: '2 adet', emoji: '🥚' },
  omelet: { name: 'Omlet / Menemen', calories: 235, protein: 14, carbs: 8, fat: 16, serving: '1 porsiyon', emoji: '🍳' },
  bread: { name: 'Ekmek', calories: 75, protein: 3, carbs: 14, fat: 1, serving: '1 dilim', emoji: '🍞' },
  bagel: { name: 'Simit / Bagel', calories: 280, protein: 9, carbs: 51, fat: 4.5, serving: '1 adet', emoji: '🥯' },
  coffee: { name: 'Sade Kahve / Espresso', calories: 5, protein: 0.3, carbs: 0.8, fat: 0, serving: '1 fincan', emoji: '☕' },
  espresso: { name: 'Espresso / Americano', calories: 5, protein: 0.3, carbs: 0.8, fat: 0, serving: '1 fincan', emoji: '☕' },
  oat: { name: 'Yulaf Ezmesi', calories: 260, protein: 11, carbs: 40, fat: 5.5, serving: '1 kase', emoji: '🥣' },
  yogurt: { name: 'Yoğurt', calories: 115, protein: 6.5, carbs: 9, fat: 6, serving: '1 kase', emoji: '🥛' },
  burrito: { name: 'Tavuklu Wrap / Burrito', calories: 380, protein: 26, carbs: 42, fat: 12, serving: '1 adet', emoji: '🌯' },
  hotdog: { name: 'Sosisli Sandviç', calories: 290, protein: 11, carbs: 24, fat: 17, serving: '1 adet', emoji: '🌭' },
  french_fries: { name: 'Patates Kızartması', calories: 312, protein: 3.4, carbs: 41, fat: 15, serving: '100g', emoji: '🍟' },
};

function extractJsonArray(text: string): DetectedPlateItem[] | null {
  try {
    const match = text.match(/\[[\s\S]*\]/);
    if (!match) return null;
    const parsed = JSON.parse(match[0]);
    if (!Array.isArray(parsed)) return null;
    return parsed.map((item, idx) => ({
      id: `ai-${Date.now()}-${idx}`,
      name: String(item.name || 'Besin'),
      calories: Math.round(Number(item.calories) || 120),
      protein: Math.round((Number(item.protein) || 5) * 10) / 10,
      carbs: Math.round((Number(item.carbs) || 15) * 10) / 10,
      fat: Math.round((Number(item.fat) || 4) * 10) / 10,
      serving: String(item.serving || '1 porsiyon'),
      emoji: String(item.emoji || '🍽️'),
      confidence: Number(item.confidence) || 0.9,
      x: Number(item.x) || 25 + ((idx * 23) % 55),
      y: Number(item.y) || 22 + ((idx * 27) % 55),
    }));
  } catch {
    return null;
  }
}

export function parseTurkishFoodText(input: string): DetectedPlateItem[] {
  const normalized = input.toLowerCase();
  const matches: DetectedPlateItem[] = [];
  const positions = [
    { x: 28, y: 22 },
    { x: 64, y: 36 },
    { x: 24, y: 60 },
    { x: 58, y: 72 },
  ];

  // Extract optional multiplier like "2 yumurta" or "3 adet"
  for (const food of TURKISH_FOODS) {
    const keywords = food.name
      .toLowerCase()
      .replace(/[()]/g, '')
      .split(/\s+/)
      .filter((w) => w.length >= 3);

    if (keywords.some((kw) => normalized.includes(kw))) {
      const pos = positions[matches.length % positions.length];
      matches.push({
        id: `txt-${food.id}-${matches.length}`,
        name: food.name,
        calories: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fat: food.fat,
        serving: food.serving,
        emoji: food.emoji,
        confidence: 0.95,
        x: pos.x,
        y: pos.y,
      });
    }
  }
  return matches.slice(0, 6);
}

export async function analyzePlateWithAi(params: {
  imageBase64?: string;
  textQuery?: string;
  settings: AiSettings;
  onProgress?: (msg: string) => void;
}): Promise<{ items: DetectedPlateItem[]; usedEngine: string; error?: string }> {
  const { imageBase64, textQuery, settings, onProgress } = params;

  const prompt = `Aşağıdaki ${imageBase64 ? 'tabak fotoğrafındaki' : `öğün açıklamasındaki ("${textQuery}")`} yiyecekleri tespit et ve SADECE geçerli bir JSON dizisi döndür.
Format: [{"name":"Tavuk göğsü","calories":248,"protein":46,"carbs":0,"fat":5.4,"serving":"150g","emoji":"🍗","x":30,"y":55}]`;

  // 1. Ollama local open-source VLM/LLM
  if (settings.provider === 'ollama') {
    try {
      const body: Record<string, unknown> = {
        model: settings.ollamaModel || 'qwen2.5vl:7b',
        prompt: `${DIET_SYSTEM_PROMPT}\n\n${prompt}`,
        stream: false,
      };
      if (imageBase64) {
        body.images = [imageBase64.replace(/^data:image\/\w+;base64,/, '')];
      }
      const res = await fetch(`${settings.ollamaUrl.replace(/\/$/, '')}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const data = await res.json();
        const items = extractJsonArray(data.response || '');
        if (items && items.length > 0) {
          return { items, usedEngine: `Ollama (${settings.ollamaModel})` };
        }
      }
    } catch {
      return {
        items: [],
        usedEngine: 'Ollama',
        error: 'Ollama sunucusuna bağlanılamadı. Ollama çalışıyor mu kontrol et.',
      };
    }
  }

  // 2. OpenRouter open-source cloud models
  if (settings.provider === 'openrouter' && settings.apiKey) {
    try {
      const content: unknown[] = [{ type: 'text', text: prompt }];
      if (imageBase64) {
        content.push({ type: 'image_url', image_url: { url: imageBase64 } });
      }
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${settings.apiKey}`,
        },
        body: JSON.stringify({
          model: settings.cloudModel || 'qwen/qwen2.5-vl-72b-instruct:free',
          messages: [
            { role: 'system', content: DIET_SYSTEM_PROMPT },
            { role: 'user', content },
          ],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const items = extractJsonArray(data.choices?.[0]?.message?.content || '');
        if (items && items.length > 0) {
          return { items, usedEngine: `OpenRouter (${settings.cloudModel})` };
        }
      }
    } catch {
      return { items: [], usedEngine: 'OpenRouter', error: 'OpenRouter API yanıt vermedi.' };
    }
  }

  // 3. Google Gemini
  if (settings.provider === 'gemini' && settings.apiKey) {
    try {
      const parts: unknown[] = [{ text: `${DIET_SYSTEM_PROMPT}\n\n${prompt}` }];
      if (imageBase64) {
        const mimeMatch = imageBase64.match(/^data:(image\/\w+);base64,(.+)$/);
        if (mimeMatch) {
          parts.push({ inlineData: { mimeType: mimeMatch[1], data: mimeMatch[2] } });
        }
      }
      const model = settings.cloudModel || 'gemini-2.5-flash';
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${settings.apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts }] }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const items = extractJsonArray(data.candidates?.[0]?.content?.parts?.[0]?.text || '');
        if (items && items.length > 0) {
          return { items, usedEngine: `Gemini (${model})` };
        }
      }
    } catch {
      return { items: [], usedEngine: 'Gemini', error: 'Gemini API yanıt vermedi.' };
    }
  }

  // 4. Real In-Browser Open-Source Vision AI (@huggingface/transformers ViT)
  if (imageBase64) {
    try {
      onProgress?.('Açık kaynak Vision AI modeli tarayıcıda yükleniyor...');
      const classifier = (await getVitClassifier()) as (
        img: string,
        opts?: { top_k?: number }
      ) => Promise<{ label: string; score: number }[]>;
      onProgress?.('Fotoğraf analiz ediliyor...');
      const predictions = await classifier(imageBase64, { top_k: 4 });

      const detected: DetectedPlateItem[] = [];
      for (const pred of predictions) {
        const rawLabel = pred.label.toLowerCase();
        const matchedKey = Object.keys(ENGLISH_TO_TURKISH_FOOD).find((k) =>
          rawLabel.includes(k.replace('_', ' ')) || rawLabel.includes(k)
        );
        if (matchedKey) {
          const info = ENGLISH_TO_TURKISH_FOOD[matchedKey];
          detected.push({
            id: `vit-${Date.now()}-${detected.length}`,
            ...info,
            confidence: Math.round(pred.score * 100) / 100,
            x: 24 + ((detected.length * 26) % 52),
            y: 24 + ((detected.length * 24) % 48),
          });
        }
      }

      // If not in quick dictionary, query Open Food Facts with top prediction label
      if (detected.length === 0 && predictions[0]) {
        const topTerm = predictions[0].label.split(',')[0].trim();
        const off = await searchOpenFoodFacts(topTerm);
        if (off.length > 0) {
          detected.push({
            id: `vit-off-${Date.now()}`,
            name: `${off[0].name} (${topTerm})`,
            calories: off[0].calories,
            protein: off[0].protein,
            carbs: off[0].carbs,
            fat: off[0].fat,
            serving: off[0].serving,
            emoji: '🍽️',
            confidence: Math.round(predictions[0].score * 100) / 100,
            x: 34,
            y: 38,
          });
        }
      }

      if (detected.length > 0) {
        return {
          items: detected,
          usedEngine: 'Transformers.js ViT (Tarayıcı İçi Açık Kaynak AI)',
        };
      }

      return {
        items: [],
        usedEngine: 'Transformers.js ViT',
        error: `Görseldeki nesne (${predictions[0]?.label || 'bilinmiyor'}) net yemek olarak eşleştirilemedi. Aşağıdan adını yazarak veya barkod/arama ile ekleyebilirsin.`,
      };
    } catch {
      return {
        items: [],
        usedEngine: 'Transformers.js ViT',
        error: 'Tarayıcı Vision modeli yüklenemedi. Metin ile yazarak veya Besin Ara sekmesinden ekleyebilirsin.',
      };
    }
  }

  // 5. Text query parsing against real Turkish DB + Open Food Facts fallback
  if (textQuery?.trim()) {
    const localMatches = parseTurkishFoodText(textQuery);
    if (localMatches.length > 0) {
      return { items: localMatches, usedEngine: 'Türk Mutfağı Besin Veritabanı' };
    }
    const offMatches = await searchOpenFoodFacts(textQuery);
    if (offMatches.length > 0) {
      return {
        items: offMatches.slice(0, 3).map((f, idx) => ({
          id: f.id,
          name: f.name,
          calories: f.calories,
          protein: f.protein,
          carbs: f.carbs,
          fat: f.fat,
          serving: f.serving,
          emoji: f.emoji,
          confidence: 0.9,
          x: 25 + idx * 20,
          y: 30 + idx * 15,
        })),
        usedEngine: 'Open Food Facts Canlı DB',
      };
    }
    return {
      items: [],
      usedEngine: 'Besin Arama',
      error: `"${textQuery}" için eşleşme bulunamadı. "Besin Ara" sekmesinden arayabilirsin.`,
    };
  }

  return { items: [], usedEngine: 'FitAI' };
}

export async function askDietCoachAi(params: {
  question: string;
  profile: UserProfile;
  meals: LoggedMeal[];
  burnedCalories: number;
  healthMetrics?: HealthMetrics;
  settings: AiSettings;
}): Promise<string> {
  const { question, profile, meals, burnedCalories, healthMetrics, settings } = params;
  const totalCal = meals.reduce((s, m) => s + m.calories, 0);
  const totalPro = Math.round(meals.reduce((s, m) => s + m.protein, 0));
  const totalCarb = Math.round(meals.reduce((s, m) => s + m.carbs, 0));
  const totalFat = Math.round(meals.reduce((s, m) => s + m.fat, 0));
  const remainingCal = profile.dailyCalories + burnedCalories - totalCal;
  const remainingPro = Math.max(0, profile.proteinGoalG - totalPro);
  const hour = new Date().getHours();
  const timePeriod =
    hour < 11 ? 'Sabah' : hour < 16 ? 'Öğle' : hour < 21 ? 'Akşam' : 'Gece';

  const watchInfo =
    healthMetrics && healthMetrics.source !== 'none'
      ? `Saat/Sağlık Bağlı (${healthMetrics.source}): ${healthMetrics.steps} adım, ${healthMetrics.activeCalories} aktif kcal${
          healthMetrics.liveHr ? `, Canlı Nabız: ${healthMetrics.liveHr} bpm` : ''
        }.`
      : 'Akıllı saat bağlı değil (kalori yakımı kiloya göre MET formülüyle hesaplanıyor).';

  const contextSummary = `Kullanıcı: ${profile.name}, Hedef: ${
    profile.goal === 'lose' ? 'Yağ yakımı / Kilo verme' : profile.goal === 'gain' ? 'Kas geliştirme' : 'Form koruma'
  }, Kilo: ${profile.weightKg}kg (Hedef: ${profile.targetWeightKg}kg).
Şu anki saat: ${hour}:00 (${timePeriod}). ${watchInfo}
Bugün alınan: ${totalCal} kcal (P: ${totalPro}g / K: ${totalCarb}g / Y: ${totalFat}g).
Antrenman & Sağlık yakımı: ${burnedCalories} kcal.
Kalan kalori bütçesi: ${remainingCal} kcal, Kalan protein ihtiyacı: ${remainingPro}g.`;

  if (settings.provider === 'ollama') {
    try {
      const res = await fetch(`${settings.ollamaUrl.replace(/\/$/, '')}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: settings.ollamaModel || 'qwen2.5:7b',
          stream: false,
          messages: [
            { role: 'system', content: `${DIET_SYSTEM_PROMPT}\n\n${contextSummary}` },
            { role: 'user', content: question },
          ],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.message?.content) return data.message.content;
      }
    } catch {
      // fallback
    }
  }

  if (settings.provider === 'openrouter' && settings.apiKey) {
    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${settings.apiKey}`,
        },
        body: JSON.stringify({
          model: settings.cloudModel || 'meta-llama/llama-3.3-70b-instruct:free',
          messages: [
            { role: 'system', content: `${DIET_SYSTEM_PROMPT}\n\n${contextSummary}` },
            { role: 'user', content: question },
          ],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data.choices?.[0]?.message?.content;
        if (text) return text;
      }
    } catch {
      // fallback
    }
  }

  if (settings.provider === 'gemini' && settings.apiKey) {
    try {
      const model = settings.cloudModel || 'gemini-2.5-flash';
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${settings.apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${DIET_SYSTEM_PROMPT}\n\n${contextSummary}\n\nSoru: ${question}` }] }],
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text;
      }
    } catch {
      // fallback
    }
  }

  const q = question.toLowerCase();

  // 1. Diet list / menu request
  if (q.includes('liste') || q.includes('menü') || q.includes('diyet plan') || q.includes('örnek gün')) {
    const plan = generatePersonalizedDietPlan(profile);
    const lines = plan.map(
      (slot) =>
        `• **${slot.categoryLabel}** (${slot.totalCalories} kcal): ${slot.items
          .map((i) => `${i.name} (${i.serving})`)
          .join(', ')}`
    );
    return `Senin **${profile.dailyCalories} kcal** hedefin için günlük Türk mutfağına uygun diyet listen:\n\n${lines.join(
      '\n'
    )}\n\n💡 Yukarıdaki **"Diyet Listem"** sekmesinden bu öğünleri tek tıkla günlüğüne ekleyebilirsin!`;
  }

  // 2. Activity calorie burn query (MET-based for user's exact weight)
  if (q.includes('yakar') || q.includes('kaç kalori') || q.includes('koşu') || q.includes('yürüyüş') || q.includes('ip ') || q.includes('yüzme') || q.includes('bisiklet')) {
    const matched = ACTIVITY_MET_LIST.filter((a) =>
      a.name.toLowerCase().split(/\s+/).some((w) => w.length >= 4 && q.includes(w))
    );
    const list = matched.length > 0 ? matched.slice(0, 3) : ACTIVITY_MET_LIST.slice(0, 4);
    const rows = list.map((a) => {
      const c30 = calculateActivityCalories({
        met: a.met,
        weightKg: profile.weightKg,
        durationMin: 30,
        liveHr: healthMetrics?.liveHr,
      });
      const c60 = calculateActivityCalories({
        met: a.met,
        weightKg: profile.weightKg,
        durationMin: 60,
        liveHr: healthMetrics?.liveHr,
      });
      return `• ${a.emoji} **${a.name}** (MET ${a.met}): 30 dk → **${c30} kcal** | 60 dk → **${c60} kcal**`;
    });
    return `**${profile.weightKg} kg** kilon için bilimsel MET formülüyle yakım hesabı:\n\n${rows.join(
      '\n'
    )}\n\n${
      healthMetrics?.liveHr
        ? `⌚ Canlı nabzın (${healthMetrics.liveHr} bpm) yoğunluk çarpanına dahil edildi.`
        : '⌚ Akıllı saat bağlı değilse kilon baz alınır; Spor sekmesindeki MET Hesaplayıcıdan tüm hareketleri ekleyebilirsin.'
    }`;
  }

  // 3. Watch / Apple Health query
  if (q.includes('saat') || q.includes('apple') || q.includes('nabız') || q.includes('bağlı')) {
    return `${watchInfo}\n\n• **Apple Sağlık (iPhone):** Profil sekmesinden \`export.xml\` yükleyerek adım, aktif kalori ve dinlenme nabzını içeri aktarabilirsin.\n• **Canlı Nabız (BLE):** Spor sekmesinden Bluetooth nabız bandı/saat bağlayarak MET kalori hesabını nabzına göre hassaslaştırabilirsin.\n• **Günün Saati:** Şu an saat **${hour}:00 (${timePeriod})** — önerilerim günün bu saatine göre uyarlanıyor.`;
  }

  // 4. Time-aware meal suggestion
  if (q.includes('akşam') || q.includes('öğün') || q.includes('ne yiy') || q.includes('kahvaltı') || q.includes('gece')) {
    if (hour >= 21 || q.includes('gece')) {
      return `Saat **${hour}:00 (${timePeriod})**. Gece geç saatte sindirimi yormayan ve kas onarımını destekleyen kazein/protein ağırlıklı hafif bir seçim yapmalısın (kalan bütçe: **${remainingCal} kcal**):\n\n• **150g Süzme Yoğurt + 10 adet Çiğ Badem** (~215 kcal, 14g protein)\n• veya **100g Az Yağlı Lor Peyniri + Salatalık/Domates** (~115 kcal, 17g protein).`;
    }
    if (remainingPro > 25 && remainingCal > 350) {
      return `Şu an **${timePeriod}** saatindesin. Kalan bütçen **${remainingCal} kcal** ve **${remainingPro}g protein** açığın var.\n\nÖnerim:\n• **150g Izgara Tavuk Göğsü** (248 kcal, 46g protein)\n• **120g Haşlanmış Esmer Pirinç veya Bulgur** (140 kcal)\n• **Bol Yeşil Salata + 1 tatlı kaşığı zeytinyağı** (90 kcal)\n\nToplam ~478 kcal ile ${
        profile.goal === 'lose' ? 'yağ yakımını desteklersin' : 'kas onarımını maksimize edersin'
      }.`;
    }
    return `Kalan kalori bütçen **${remainingCal} kcal** ve **${remainingPro}g protein**.\n\nHafif ama tok tutan öneri:\n• **150g Süzme Yoğurt + 100g Lor Peyniri** veya **120g Ton Balıklı Yeşil Salata** (~230 kcal, ~29g protein).`;
  }

  if (q.includes('spor') || q.includes('antrenman') || q.includes('kardiyo') || q.includes('kas')) {
    return `Bugün antrenman ve sağlık verileriyle **${burnedCalories} kcal** yaktın.\n\n${
      profile.goal === 'lose'
        ? 'Yağ yakımı hedefinde haftada 3 gün ağırlık + 2 gün 25 dk HIIT/eğimli yürüyüş kas kütleni koruyarak yağ yakmanı sağlar.'
        : 'Kas gelişimi için antrenman sonrası 1-2 saat içinde 30-40g protein ve kompleks karbonhidrat (esmer pirinç, yulaf veya bulgur) almayı ihmal etme.'
    }`;
  }

  return `Günlük özetin (${timePeriod} • ${hour}:00): **${totalCal} kcal** alındı (P: ${totalPro}g / K: ${totalCarb}g / Y: ${totalFat}g), **${burnedCalories} kcal** yakıldı. Kalan bütçen **${remainingCal} kcal** ve **${remainingPro}g protein**.\n\nBana **"Bana diyet listesi ver"**, **"30 dk koşu kaç kalori yakar?"** veya **"Saat bağlantısı nasıl çalışıyor?"** diye sorabilirsin!`;
}
