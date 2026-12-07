import React, { useEffect, useRef, useState } from 'react';
import { Flame, Heart, MapPin, Pause, Play, Square } from 'lucide-react';
import { calculateActivityCalories } from '../utils/caloriesBurned';

interface CardioMode {
  id: string;
  label: string;
  emoji: string;
  met: number;
  usesGps: boolean;
}

const CARDIO_MODES: CardioMode[] = [
  { id: 'treadmill', label: 'Koşu Bandı', emoji: '🏃‍♂️', met: 8.5, usesGps: false },
  { id: 'incline', label: 'Eğimli Yürüyüş', emoji: '⛰️', met: 6.5, usesGps: false },
  { id: 'cycling', label: 'Bisiklet', emoji: '🚴', met: 7.5, usesGps: false },
  { id: 'outdoor-run', label: 'Dışarıda Koşu (GPS)', emoji: '📍', met: 9.2, usesGps: true },
  { id: 'elliptical', label: 'Eliptik / Kürek', emoji: '🚣', met: 7.0, usesGps: false },
];

interface LiveCardioTrackerProps {
  weightKg: number;
  liveHr: number | null;
  onFinishSession: (summary: { label: string; minutes: number; calories: number }) => void;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const LiveCardioTracker: React.FC<LiveCardioTrackerProps> = ({
  weightKg,
  liveHr,
  onFinishSession,
}) => {
  const [selectedId, setSelectedId] = useState(CARDIO_MODES[0].id);
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [distanceKm, setDistanceKm] = useState(0);
  const [gpsSpeedKmh, setGpsSpeedKmh] = useState<number | null>(null);

  const lastPosRef = useRef<{ lat: number; lon: number } | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const mode = CARDIO_MODES.find((m) => m.id === selectedId) || CARDIO_MODES[0];

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [running]);

  useEffect(() => {
    if (!running || !mode.usesGps || !navigator.geolocation) {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      return;
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, speed } = pos.coords;
        if (speed !== null && speed >= 0) {
          setGpsSpeedKmh(Math.round(speed * 3.6 * 10) / 10);
        }
        if (lastPosRef.current) {
          const delta = haversineKm(
            lastPosRef.current.lat,
            lastPosRef.current.lon,
            latitude,
            longitude
          );
          if (delta > 0.003 && delta < 0.5) {
            setDistanceKm((d) => Math.round((d + delta) * 100) / 100);
          }
        }
        lastPosRef.current = { lat: latitude, lon: longitude };
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 3000 }
    );

    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [running, mode.usesGps]);

  const liveCalories = calculateActivityCalories({
    met: mode.met,
    weightKg,
    durationMin: seconds / 60,
    liveHr,
  });

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');

  const handleFinish = () => {
    setRunning(false);
    if (seconds >= 10) {
      onFinishSession({
        label: mode.label,
        minutes: Math.max(1, Math.round(seconds / 60)),
        calories: Math.max(1, liveCalories),
      });
    }
    setSeconds(0);
    setDistanceKm(0);
    setGpsSpeedKmh(null);
    lastPosRef.current = null;
  };

  return (
    <div className="bg-gradient-to-br from-[#111827] to-[#1F2937] text-white rounded-3xl p-4 space-y-3.5 shadow-lg">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#FF6B8B]">
            Canlı Kardiyo & Salon Takibi
          </div>
          <div className="text-sm font-extrabold">Koşu Bandı / Bisiklet / GPS</div>
        </div>
        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white/10">
          {liveHr ? `⌚ ${liveHr} bpm` : '📱 Telefon + MET'}
        </span>
      </div>

      {/* Mode chips */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
        {CARDIO_MODES.map((m) => (
          <button
            key={m.id}
            disabled={running}
            onClick={() => setSelectedId(m.id)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold shrink-0 transition cursor-pointer disabled:opacity-60 ${
              selectedId === m.id
                ? 'bg-[#F05273] text-white'
                : 'bg-white/10 text-gray-300 hover:bg-white/20'
            }`}
          >
            {m.emoji} {m.label}
          </button>
        ))}
      </div>

      {/* Live Metrics Grid */}
      <div className="grid grid-cols-3 gap-2 text-center bg-white/5 rounded-2xl p-3">
        <div>
          <div className="text-[10px] text-gray-400">Süre</div>
          <div className="text-xl font-extrabold tabular-nums">
            {mins}:{secs}
          </div>
        </div>
        <div>
          <div className="text-[10px] text-gray-400 flex items-center justify-center gap-1">
            <Flame className="w-3 h-3 text-orange-400" /> Yakılan
          </div>
          <div className="text-xl font-extrabold text-[#FF6B8B] tabular-nums">
            {liveCalories} <span className="text-xs font-semibold">kcal</span>
          </div>
        </div>
        <div>
          <div className="text-[10px] text-gray-400 flex items-center justify-center gap-1">
            {mode.usesGps ? (
              <>
                <MapPin className="w-3 h-3 text-emerald-400" /> Mesafe
              </>
            ) : (
              <>
                <Heart className="w-3 h-3 text-red-400" /> Nabız
              </>
            )}
          </div>
          <div className="text-xl font-extrabold tabular-nums">
            {mode.usesGps
              ? `${distanceKm} km`
              : liveHr
              ? `${liveHr}`
              : running
              ? '~132'
              : '—'}
          </div>
          {mode.usesGps && gpsSpeedKmh !== null && (
            <div className="text-[9px] text-emerald-400">{gpsSpeedKmh} km/s</div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setRunning((r) => !r)}
          className={`flex-1 py-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition ${
            running
              ? 'bg-amber-500 hover:bg-amber-600 text-white'
              : 'bg-[#F05273] hover:bg-[#e04163] text-white'
          }`}
        >
          {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
          <span>{running ? 'Duraklat' : seconds > 0 ? 'Devam Et' : 'Başlat'}</span>
        </button>

        {seconds > 0 && (
          <button
            onClick={handleFinish}
            className="px-4 py-3 rounded-2xl bg-[#16C784] hover:bg-[#13b074] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            <span>Bitir & Kaydet</span>
          </button>
        )}
      </div>
    </div>
  );
};
