import React, { useRef, useState } from 'react';
import { Activity, Check, Copy, Cpu, HeartPulse, LogOut, RefreshCw, Scale, Smartphone, Upload, UserCheck } from 'lucide-react';
import { isCapacitorNativeIos, parseAppleHealthXml } from '../services/appleHealth';
import { AuthUser } from '../services/authService';
import { AiSettings, HealthMetrics, UserProfile, WeightEntry } from '../types';

interface ProfileTabProps {
  profile: UserProfile;
  authUser: AuthUser | null;
  weightHistory: WeightEntry[];
  aiSettings: AiSettings;
  healthMetrics: HealthMetrics;
  onAddWeight: (weight: number) => void;
  onUpdateAiSettings: (settings: AiSettings) => void;
  onUpdateHealthMetrics: (metrics: HealthMetrics, latestWeight?: number | null) => void;
  onResetOnboarding: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({
  profile,
  authUser,
  weightHistory,
  aiSettings,
  healthMetrics,
  onAddWeight,
  onUpdateAiSettings,
  onUpdateHealthMetrics,
  onResetOnboarding,
  onOpenAuth,
  onLogout,
}) => {
  const [newWeight, setNewWeight] = useState(String(profile.weightKg));
  const [appleStatus, setAppleStatus] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const xmlInputRef = useRef<HTMLInputElement>(null);

  const mobileUrl =
    typeof window !== 'undefined' && window.location.hostname !== 'localhost'
      ? window.location.origin
      : 'http://192.168.1.11:5173';

  const handleCopyUrl = () => {
    navigator.clipboard?.writeText(mobileUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const handleSaveWeight = () => {
    const val = parseFloat(newWeight);
    if (!isNaN(val) && val > 30 && val < 250) {
      onAddWeight(val);
    }
  };

  const handleAppleXmlUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAppleStatus('Apple Sağlık XML verisi okunuyor...');
    try {
      const { metrics, latestWeightKg } = await parseAppleHealthXml(file);
      onUpdateHealthMetrics(metrics, latestWeightKg);
      setAppleStatus(
        `Aktarıldı: ${metrics.steps.toLocaleString('tr-TR')} adım, ${metrics.activeCalories} kcal aktif yakım`
      );
    } catch {
      setAppleStatus('XML dosyası okunamadı. Lütfen iPhone Sağlık uygulamasından export.xml yükleyin.');
    }
  };

  return (
    <div className="space-y-4 pb-28">
      <div className="pt-1 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-gray-400">
            {authUser ? authUser.email : 'Misafir Oturumu'}
          </p>
          <h1 className="text-xl font-extrabold text-gray-900">{profile.name} — Hedef Takibi</h1>
        </div>
        {authUser ? (
          <button
            onClick={onLogout}
            className="px-3 py-1.5 rounded-full bg-gray-100 hover:bg-red-50 text-gray-600 hover:text-red-600 text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Çıkış
          </button>
        ) : (
          <button
            onClick={onOpenAuth}
            className="px-3 py-1.5 rounded-full bg-[#FFF0F3] text-[#F05273] text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <UserCheck className="w-3.5 h-3.5" /> Kayıt / Giriş
          </button>
        )}
      </div>

      {/* Apple Health & Smartwatch Integration Card */}
      <div className="bg-white rounded-3xl p-4 border border-gray-100 shadow-[0_4px_18px_rgba(17,24,39,0.03)] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-red-50 text-red-500 flex items-center justify-center">
              <HeartPulse className="w-4 h-4" />
            </div>
            <div>
              <div className="font-extrabold text-sm text-gray-900">Apple Sağlık (HealthKit)</div>
              <div className="text-[10px] text-gray-400">
                {isCapacitorNativeIos()
                  ? 'iOS Native HealthKit Hazır'
                  : 'iPhone Sağlık export.xml ile gerçek veri aktarımı'}
              </div>
            </div>
          </div>
          {healthMetrics.lastSynced && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
              {healthMetrics.lastSynced}
            </span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 text-center bg-[#F6F7F9] rounded-2xl p-3">
          <div>
            <div className="text-[10px] text-gray-500">Adım</div>
            <div className="text-sm font-extrabold text-gray-900">
              {healthMetrics.steps.toLocaleString('tr-TR')}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-gray-500">Aktif Kalori</div>
            <div className="text-sm font-extrabold text-[#F05273]">
              {healthMetrics.activeCalories} kcal
            </div>
          </div>
          <div>
            <div className="text-[10px] text-gray-500">Dinlenme Nabzı</div>
            <div className="text-sm font-extrabold text-gray-900">
              {healthMetrics.restingHr ? `${healthMetrics.restingHr} bpm` : '—'}
            </div>
          </div>
        </div>

        <input
          ref={xmlInputRef}
          type="file"
          accept=".xml,text/xml"
          onChange={handleAppleXmlUpload}
          className="hidden"
        />

        <button
          onClick={() => xmlInputRef.current?.click()}
          className="w-full py-2.5 rounded-2xl bg-[#111827] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          Apple Sağlık (export.xml) Yükle
        </button>

        {appleStatus && <p className="text-[11px] font-semibold text-emerald-700">{appleStatus}</p>}
        <p className="text-[10px] text-gray-400 leading-relaxed">
          iPhone’da <strong>Sağlık → Profil → Tüm Sağlık Verilerini Dışa Aktar</strong> adımıyla
          aldığın <code>export.xml</code> dosyasını yükleyerek verilerini cihazında gizli şekilde
          işleyebilirsin.
        </p>
      </div>

      {/* Weight Tracking Card */}
      <div className="bg-white rounded-3xl p-4 border border-gray-100 shadow-[0_4px_18px_rgba(17,24,39,0.03)] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#F05273]" />
            <span className="font-extrabold text-sm text-gray-900">Kilo Geçmişi</span>
          </div>
          <span className="text-xs font-bold text-gray-500">
            Hedef: <strong className="text-[#F05273]">{profile.targetWeightKg} kg</strong>
          </span>
        </div>

        <div className="flex gap-2">
          <input
            type="number"
            step="0.1"
            value={newWeight}
            onChange={(e) => setNewWeight(e.target.value)}
            className="flex-1 px-3.5 py-2.5 rounded-2xl bg-[#F6F7F9] border border-gray-200 text-xs font-bold"
          />
          <button
            onClick={handleSaveWeight}
            className="px-4 py-2.5 rounded-2xl bg-[#F05273] text-white text-xs font-bold cursor-pointer"
          >
            Kaydet
          </button>
        </div>

        <div className="flex items-end gap-2 pt-2 h-20">
          {weightHistory.slice(-7).map((entry, idx) => {
            const weights = weightHistory.slice(-7).map((w) => w.weight);
            const min = Math.min(...weights) - 2;
            const max = Math.max(...weights) + 2;
            const pct = Math.max(20, Math.round(((entry.weight - min) / Math.max(1, max - min)) * 100));
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-[10px] font-bold text-gray-700">{entry.weight}</span>
                <div className="w-full bg-gray-100 rounded-t-lg h-12 flex items-end overflow-hidden">
                  <div
                    className="w-full bg-[#F05273] rounded-t-lg transition-all"
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <span className="text-[9px] text-gray-400">{entry.date}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Built-in Embedded AI Status (No API Key Required) */}
      <div className="bg-white rounded-3xl p-4 border border-gray-100 shadow-[0_4px_18px_rgba(17,24,39,0.03)] space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#F05273]" />
            <span className="font-extrabold text-sm text-gray-900">Gömülü FitAI Motoru</span>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
            Aktif • API Key Gerekmez
          </span>
        </div>
        <p className="text-[11px] text-gray-500 leading-relaxed">
          Tarayıcı içi Vision AI (Transformers.js), Türk Mutfağı + Open Food Facts besin zekası,
          MET kalori hesaplayıcı ve Apple Sağlık / Saat analiz motoru uygulamaya gömülü olarak
          otomatik çalışır.
        </p>
      </div>

      {/* PWA & Mobile Info */}
      <div className="bg-[#FFF9FA] border border-[#FDE8ED] rounded-3xl p-4 space-y-2.5">
        <div className="flex items-start gap-3">
          <Smartphone className="w-5 h-5 text-[#F05273] shrink-0 mt-0.5" />
          <div className="text-xs text-gray-600 leading-relaxed">
            <div className="font-extrabold text-gray-900 mb-0.5 flex items-center gap-1">
              Telefondan Hemen Kullan (PWA) <Activity className="w-3.5 h-3.5 text-[#F05273]" />
            </div>
            Aynı Wi-Fi üzerinden telefonunda Safari/Chrome ile aşağıdaki adresi açıp{' '}
            <strong>"Paylaş → Ana Ekrana Ekle"</strong> dediğinde tam ekran mobil uygulama gibi
            çalışır.
          </div>
        </div>
        <div className="flex items-center gap-2 bg-white border border-[#FDE8ED] rounded-2xl px-3 py-2">
          <code className="text-[11px] font-bold text-gray-800 flex-1 truncate">{mobileUrl}</code>
          <button
            onClick={handleCopyUrl}
            className="px-2.5 py-1 rounded-full bg-[#F05273] text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer"
          >
            {copiedUrl ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            <span>{copiedUrl ? 'Kopyalandı' : 'Kopyala'}</span>
          </button>
        </div>
      </div>

      <button
        onClick={onResetOnboarding}
        className="w-full py-3.5 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
      >
        <RefreshCw className="w-4 h-4" />
        Hedef & Vücut Bilgilerini Güncelle
      </button>
    </div>
  );
};
