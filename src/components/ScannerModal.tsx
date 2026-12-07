import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Barcode, Camera, Check, Globe, Loader2, Search, Sparkles, X } from 'lucide-react';
import { TURKISH_FOODS } from '../data/turkishFoods';
import { analyzePlateWithAi } from '../services/dietAi';
import { fetchFoodByBarcode, searchOpenFoodFacts } from '../services/openFoodFacts';
import { AiSettings, DetectedPlateItem, FoodItem, LoggedMeal, MealCategory } from '../types';

interface ScannerModalProps {
  initialCategory: MealCategory;
  aiSettings: AiSettings;
  onClose: () => void;
  onAddMeals: (items: Omit<LoggedMeal, 'id' | 'timestamp'>[]) => void;
}

export const ScannerModal: React.FC<ScannerModalProps> = ({
  initialCategory,
  aiSettings,
  onClose,
  onAddMeals,
}) => {
  const [category, setCategory] = useState<MealCategory>(initialCategory);
  const [mode, setMode] = useState<'ai' | 'barcode' | 'search'>('ai');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [naturalText, setNaturalText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [detectedItems, setDetectedItems] = useState<DetectedPlateItem[]>([]);
  const [engineLabel, setEngineLabel] = useState('');

  // Portion multiplier for search/barcode items
  const [portionMultiplier, setPortionMultiplier] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [offResults, setOffResults] = useState<FoodItem[]>([]);
  const [isSearchingOff, setIsSearchingOff] = useState(false);

  // Barcode scanner state
  const [manualBarcode, setManualBarcode] = useState('');
  const [barcodeFood, setBarcodeFood] = useState<FoodItem | null>(null);
  const [barcodeError, setBarcodeError] = useState('');
  const [cameraActive, setCameraActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const qrScannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    return () => {
      if (qrScannerRef.current) {
        qrScannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const stopBarcodeCamera = async () => {
    if (qrScannerRef.current) {
      try {
        await qrScannerRef.current.stop();
      } catch {
        // ignore
      }
      qrScannerRef.current = null;
    }
    setCameraActive(false);
  };

  const startBarcodeCamera = async () => {
    setBarcodeError('');
    setBarcodeFood(null);
    setCameraActive(true);
    setTimeout(async () => {
      try {
        const scanner = new Html5Qrcode('barcode-reader');
        qrScannerRef.current = scanner;
        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 240, height: 140 } },
          async (decodedText) => {
            await stopBarcodeCamera();
            setManualBarcode(decodedText);
            const found = await fetchFoodByBarcode(decodedText);
            if (found) {
              setBarcodeFood(found);
            } else {
              setBarcodeError(`Barkod (${decodedText}) Open Food Facts veritabanında bulunamadı.`);
            }
          },
          () => {}
        );
      } catch {
        setCameraActive(false);
        setBarcodeError('Kamera açılamadı. Tarayıcı iznini kontrol et veya barkod numarasını elle gir.');
      }
    }, 150);
  };

  const handleLookupBarcode = async () => {
    if (!manualBarcode.trim()) return;
    setBarcodeError('');
    setBarcodeFood(null);
    const found = await fetchFoodByBarcode(manualBarcode);
    if (found) {
      setBarcodeFood(found);
    } else {
      setBarcodeError(`"${manualBarcode}" barkodu için ürün bulunamadı.`);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      setImagePreview(base64);
      setIsAnalyzing(true);
      const res = await analyzePlateWithAi({
        imageBase64: base64,
        textQuery: naturalText,
        settings: aiSettings,
        onProgress: setProgressMsg,
      });
      setDetectedItems(res.items);
      setEngineLabel(res.usedEngine);
      if (res.error) setErrorMsg(res.error);
      setIsAnalyzing(false);
      setProgressMsg('');
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzeText = async () => {
    if (!naturalText.trim() && !imagePreview) return;
    setErrorMsg('');
    setIsAnalyzing(true);
    const res = await analyzePlateWithAi({
      imageBase64: imagePreview || undefined,
      textQuery: naturalText,
      settings: aiSettings,
      onProgress: setProgressMsg,
    });
    setDetectedItems(res.items);
    setEngineLabel(res.usedEngine);
    if (res.error) setErrorMsg(res.error);
    setIsAnalyzing(false);
    setProgressMsg('');
  };

  const handleAddDetected = () => {
    if (detectedItems.length === 0) return;
    onAddMeals(
      detectedItems.map((item) => ({
        category,
        name: item.name,
        calories: Math.round(item.calories * portionMultiplier),
        protein: Math.round(item.protein * portionMultiplier * 10) / 10,
        carbs: Math.round(item.carbs * portionMultiplier * 10) / 10,
        fat: Math.round(item.fat * portionMultiplier * 10) / 10,
        serving: portionMultiplier === 1 ? item.serving : `${portionMultiplier}× (${item.serving})`,
        emoji: item.emoji,
      }))
    );
    onClose();
  };

  const handleSearchOpenFood = async () => {
    if (!searchQuery.trim()) return;
    setIsSearchingOff(true);
    const results = await searchOpenFoodFacts(searchQuery);
    setOffResults(results);
    setIsSearchingOff(false);
  };

  const filteredLocal = TURKISH_FOODS.filter((f) =>
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleQuickAddFood = (food: FoodItem) => {
    onAddMeals([
      {
        category,
        name: food.name,
        calories: Math.round(food.calories * portionMultiplier),
        protein: Math.round(food.protein * portionMultiplier * 10) / 10,
        carbs: Math.round(food.carbs * portionMultiplier * 10) / 10,
        fat: Math.round(food.fat * portionMultiplier * 10) / 10,
        serving: portionMultiplier === 1 ? food.serving : `${portionMultiplier}× (${food.serving})`,
        emoji: food.emoji,
      },
    ]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center">
      <div className="w-full max-w-[440px] bg-white rounded-t-3xl sm:rounded-3xl max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-base text-gray-900">Öğün Ekle</h3>
            <p className="text-[11px] text-gray-400">Gerçek Vision AI, Barkod & Besin Veritabanı</p>
          </div>
          <button
            onClick={() => {
              stopBarcodeCamera();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4 text-gray-600" />
          </button>
        </div>

        {/* Category selector */}
        <div className="px-5 pt-3 flex gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'breakfast' as MealCategory, label: 'Kahvaltı' },
            { id: 'lunch' as MealCategory, label: 'Öğle' },
            { id: 'dinner' as MealCategory, label: 'Akşam' },
            { id: 'snack' as MealCategory, label: 'Ara Öğün' },
          ].map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 transition cursor-pointer ${
                category === c.id
                  ? 'bg-[#111827] text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Mode Tabs */}
        <div className="px-5 pt-3">
          <div className="grid grid-cols-3 bg-[#F6F7F9] p-1 rounded-2xl gap-1">
            <button
              onClick={() => {
                stopBarcodeCamera();
                setMode('ai');
              }}
              className={`py-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                mode === 'ai' ? 'bg-white text-[#F05273] shadow-xs' : 'text-gray-500'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> AI Tara
            </button>
            <button
              onClick={() => setMode('barcode')}
              className={`py-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                mode === 'barcode' ? 'bg-white text-[#F05273] shadow-xs' : 'text-gray-500'
              }`}
            >
              <Barcode className="w-3.5 h-3.5" /> Barkod
            </button>
            <button
              onClick={() => {
                stopBarcodeCamera();
                setMode('search');
              }}
              className={`py-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                mode === 'search' ? 'bg-white text-[#F05273] shadow-xs' : 'text-gray-500'
              }`}
            >
              <Search className="w-3.5 h-3.5" /> Besin Ara
            </button>
          </div>
        </div>

        {/* Portion Multiplier */}
        <div className="px-5 pt-2.5 flex items-center justify-between text-xs">
          <span className="font-bold text-gray-500">Porsiyon Çarpanı:</span>
          <div className="flex gap-1">
            {[0.5, 1, 1.5, 2].map((mult) => (
              <button
                key={mult}
                onClick={() => setPortionMultiplier(mult)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                  portionMultiplier === mult
                    ? 'bg-[#F05273] text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {mult}×
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {mode === 'ai' && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleImageSelect}
                className="hidden"
              />

              <div className="relative rounded-3xl bg-[#FAFAFA] border-2 border-dashed border-gray-200 overflow-hidden min-h-[190px] flex items-center justify-center">
                {imagePreview ? (
                  <div className="relative w-full h-[220px] flex items-center justify-center bg-gray-900/5">
                    <img src={imagePreview} alt="Tabak" className="w-full h-full object-cover" />

                    <div className="absolute inset-3 pointer-events-none">
                      <div className="absolute top-0 left-0 w-7 h-7 border-t-[3px] border-l-[3px] border-[#16C784] rounded-tl-xl" />
                      <div className="absolute top-0 right-0 w-7 h-7 border-t-[3px] border-r-[3px] border-[#16C784] rounded-tr-xl" />
                      <div className="absolute bottom-0 left-0 w-7 h-7 border-b-[3px] border-l-[3px] border-[#16C784] rounded-bl-xl" />
                      <div className="absolute bottom-0 right-0 w-7 h-7 border-b-[3px] border-r-[3px] border-[#16C784] rounded-br-xl" />
                      {isAnalyzing && (
                        <div className="absolute left-2 right-2 h-0.5 bg-[#16C784] shadow-[0_0_12px_#16C784] animate-scan-line" />
                      )}
                    </div>

                    {!isAnalyzing &&
                      detectedItems.slice(0, 4).map((item) => (
                        <div
                          key={item.id}
                          style={{
                            left: `${Math.min(62, Math.max(4, item.x - 10))}%`,
                            top: `${Math.min(72, Math.max(6, item.y))}%`,
                          }}
                          className="absolute bg-black/75 backdrop-blur-md text-white px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-md text-[10px]"
                        >
                          <span>{item.emoji}</span>
                          <div>
                            <div className="font-bold leading-none">{item.name}</div>
                            <div className="text-gray-300 leading-tight">
                              {Math.round(item.calories * portionMultiplier)} kal
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center p-5 space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#FFF0F3] text-[#F05273] flex items-center justify-center mx-auto">
                      <Camera className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-800">Tabağının Fotoğrafını Çek / Seç</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Tarayıcı içi açık kaynak Vision AI ile gerçek analiz
                      </p>
                    </div>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="px-5 py-2.5 rounded-full bg-[#F05273] text-white text-xs font-bold cursor-pointer"
                    >
                      Kamera / Galeri Aç
                    </button>
                  </div>
                )}
              </div>

              {isAnalyzing && (
                <div className="p-3 rounded-2xl bg-[#FFF5F7] text-[#F05273] text-xs font-bold flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>{progressMsg || 'Yapay zeka tabağı analiz ediyor...'}</span>
                </div>
              )}

              {errorMsg && (
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                  {errorMsg}
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-700">
                  Yediğin yemeği yaz (Türkçe doğal dil):
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={naturalText}
                    onChange={(e) => setNaturalText(e.target.value)}
                    placeholder="Örn: menemen, tam buğday ekmeği, zeytin"
                    className="flex-1 px-3.5 py-2.5 rounded-2xl bg-[#F6F7F9] border border-gray-200 text-xs font-medium focus:outline-none focus:border-[#F05273]"
                  />
                  <button
                    onClick={handleAnalyzeText}
                    disabled={isAnalyzing}
                    className="px-4 py-2.5 rounded-2xl bg-[#111827] text-white text-xs font-bold shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    Analiz Et
                  </button>
                </div>
              </div>

              {detectedItems.length > 0 && !isAnalyzing && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-gray-500">Tespit Edilen Besinler</span>
                    <span className="text-[#16C784] font-semibold">{engineLabel}</span>
                  </div>
                  <div className="space-y-2">
                    {detectedItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3 rounded-2xl bg-[#F6F7F9]"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl">{item.emoji}</span>
                          <div>
                            <div className="text-xs font-bold text-gray-900">{item.name}</div>
                            <div className="text-[10px] text-gray-500">
                              {portionMultiplier}× ({item.serving}) • P:
                              {Math.round(item.protein * portionMultiplier)}g K:
                              {Math.round(item.carbs * portionMultiplier)}g Y:
                              {Math.round(item.fat * portionMultiplier)}g
                            </div>
                          </div>
                        </div>
                        <span className="text-xs font-extrabold text-[#F05273]">
                          {Math.round(item.calories * portionMultiplier)} kcal
                        </span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={handleAddDetected}
                    className="w-full py-3.5 rounded-full bg-[#F05273] hover:bg-[#e04163] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    Öğüne Ekle (
                    {Math.round(
                      detectedItems.reduce((s, i) => s + i.calories, 0) * portionMultiplier
                    )}{' '}
                    kcal)
                  </button>
                </div>
              )}
            </>
          )}

          {mode === 'barcode' && (
            <div className="space-y-3">
              <div id="barcode-reader" className={cameraActive ? 'rounded-2xl overflow-hidden' : 'hidden'} />

              {!cameraActive ? (
                <button
                  onClick={startBarcodeCamera}
                  className="w-full py-3.5 rounded-2xl bg-[#111827] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Barcode className="w-4 h-4" /> Kamera ile Barkod Okut
                </button>
              ) : (
                <button
                  onClick={stopBarcodeCamera}
                  className="w-full py-2.5 rounded-2xl bg-gray-200 text-gray-800 text-xs font-bold cursor-pointer"
                >
                  Kamerayı Durdur
                </button>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={manualBarcode}
                  onChange={(e) => setManualBarcode(e.target.value)}
                  placeholder="Veya barkod numarası (örn: 8690504065104)"
                  className="flex-1 px-3.5 py-2.5 rounded-2xl bg-[#F6F7F9] border border-gray-200 text-xs font-medium"
                />
                <button
                  onClick={handleLookupBarcode}
                  className="px-4 py-2.5 rounded-2xl bg-[#F05273] text-white text-xs font-bold cursor-pointer"
                >
                  Getir
                </button>
              </div>

              {barcodeError && (
                <div className="p-3 rounded-2xl bg-amber-50 text-amber-800 text-xs">{barcodeError}</div>
              )}

              {barcodeFood && (
                <button
                  onClick={() => handleQuickAddFood(barcodeFood)}
                  className="w-full text-left flex items-center justify-between p-4 rounded-2xl bg-emerald-50 border border-emerald-200 cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-extrabold text-gray-900">{barcodeFood.name}</div>
                    <div className="text-xs text-gray-600 mt-0.5">
                      {portionMultiplier}× ({barcodeFood.serving}) • P:
                      {Math.round(barcodeFood.protein * portionMultiplier)}g K:
                      {Math.round(barcodeFood.carbs * portionMultiplier)}g Y:
                      {Math.round(barcodeFood.fat * portionMultiplier)}g
                    </div>
                  </div>
                  <span className="text-sm font-extrabold text-emerald-700">
                    +{Math.round(barcodeFood.calories * portionMultiplier)} kcal
                  </span>
                </button>
              )}
            </div>
          )}

          {mode === 'search' && (
            <>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Besin ara (örn: tavuk, yulaf, Eti)..."
                  className="flex-1 px-3.5 py-2.5 rounded-2xl bg-[#F6F7F9] border border-gray-200 text-xs font-medium focus:outline-none focus:border-[#F05273]"
                />
                <button
                  onClick={handleSearchOpenFood}
                  disabled={isSearchingOff}
                  className="px-3.5 py-2.5 rounded-2xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  {isSearchingOff ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Globe className="w-3.5 h-3.5" />
                  )}
                  <span>Global Ara</span>
                </button>
              </div>

              {offResults.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-emerald-700">
                    Open Food Facts (Gerçek Ürün Veritabanı)
                  </div>
                  {offResults.map((food) => (
                    <button
                      key={food.id}
                      onClick={() => handleQuickAddFood(food)}
                      className="w-full text-left flex items-center justify-between p-3 rounded-2xl bg-emerald-50/60 hover:bg-emerald-50 border border-emerald-100 transition cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-lg">{food.emoji}</span>
                        <div className="truncate">
                          <div className="text-xs font-bold text-gray-900 truncate">{food.name}</div>
                          <div className="text-[10px] text-gray-500">
                            {portionMultiplier}× ({food.serving}) • P:
                            {Math.round(food.protein * portionMultiplier)}g K:
                            {Math.round(food.carbs * portionMultiplier)}g Y:
                            {Math.round(food.fat * portionMultiplier)}g
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-emerald-700 shrink-0 ml-2">
                        +{Math.round(food.calories * portionMultiplier)} kcal
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-gray-400">Türk Mutfağı & Fitness Besinleri</div>
                {filteredLocal.map((food) => (
                  <button
                    key={food.id}
                    onClick={() => handleQuickAddFood(food)}
                    className="w-full text-left flex items-center justify-between p-3 rounded-2xl bg-[#F6F7F9] hover:bg-gray-100 transition cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-lg">{food.emoji}</span>
                      <div className="truncate">
                        <div className="text-xs font-bold text-gray-900 truncate">{food.name}</div>
                        <div className="text-[10px] text-gray-500">
                          {portionMultiplier}× ({food.serving}) • P:
                          {Math.round(food.protein * portionMultiplier)}g K:
                          {Math.round(food.carbs * portionMultiplier)}g Y:
                          {Math.round(food.fat * portionMultiplier)}g
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-[#F05273] shrink-0 ml-2">
                      +{Math.round(food.calories * portionMultiplier)} kcal
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
