export interface ActivityMetItem {
  id: string;
  name: string;
  emoji: string;
  met: number;
  category: 'Kardiyo' | 'Kuvvet' | 'Spor' | 'Günlük';
}

export const ACTIVITY_MET_LIST: ActivityMetItem[] = [
  { id: 'walk-slow', name: 'Normal Yürüyüş (4 km/s)', emoji: '🚶', met: 3.0, category: 'Kardiyo' },
  { id: 'walk-brisk', name: 'Tempolu Yürüyüş (6 km/s)', emoji: '🚶‍♂️', met: 4.5, category: 'Kardiyo' },
  { id: 'walk-incline', name: 'Eğimli Yürüyüş (%12 Eğim)', emoji: '⛰️', met: 6.5, category: 'Kardiyo' },
  { id: 'run-jog', name: 'Hafif Koşu / Jogging (8 km/s)', emoji: '🏃', met: 8.3, category: 'Kardiyo' },
  { id: 'run-fast', name: 'Tempolu Koşu (11 km/s)', emoji: '💨', met: 11.0, category: 'Kardiyo' },
  { id: 'cycling-mod', name: 'Bisiklet (Orta Tempo)', emoji: '🚴', met: 7.5, category: 'Kardiyo' },
  { id: 'jump-rope', name: 'İp Atlama', emoji: '🪢', met: 11.8, category: 'Kardiyo' },
  { id: 'hiit', name: 'HIIT / Tabata Antrenmanı', emoji: '🔥', met: 9.5, category: 'Kardiyo' },
  { id: 'gym-weights', name: 'Ağırlık / Fitness Antrenmanı', emoji: '🏋️', met: 5.5, category: 'Kuvvet' },
  { id: 'gym-heavy', name: 'Yoğun Hipertrofi / CrossFit', emoji: '💪', met: 8.0, category: 'Kuvvet' },
  { id: 'pilates', name: 'Pilates / Core', emoji: '🧘', met: 3.5, category: 'Kuvvet' },
  { id: 'yoga', name: 'Yoga / Esneme', emoji: '🪷', met: 2.8, category: 'Kuvvet' },
  { id: 'swimming', name: 'Yüzme (Serbest Orta)', emoji: '🏊', met: 8.0, category: 'Spor' },
  { id: 'football', name: 'Halı Saha / Futbol', emoji: '⚽', met: 8.5, category: 'Spor' },
  { id: 'basketball', name: 'Basketbol', emoji: '🏀', met: 8.0, category: 'Spor' },
  { id: 'boxing', name: 'Boks / Kickboks Torbası', emoji: '🥊', met: 7.8, category: 'Spor' },
  { id: 'stairs', name: 'Merdiven Çıkma', emoji: '🪜', met: 8.8, category: 'Günlük' },
  { id: 'cleaning', name: 'Ev İşi / Aktif Hareket', emoji: '🧹', met: 3.3, category: 'Günlük' },
];

/**
 * Scientific MET formula: Calories = MET * weight(kg) * duration(hours)
 * If live heart rate is provided from smartwatch/BLE, applies a slight HR intensity factor.
 */
export function calculateActivityCalories(params: {
  met: number;
  weightKg: number;
  durationMin: number;
  liveHr?: number | null;
}): number {
  const { met, weightKg, durationMin, liveHr } = params;
  let hrFactor = 1.0;
  if (liveHr && liveHr > 110) {
    hrFactor = Math.min(1.25, 1 + (liveHr - 110) * 0.003);
  }
  return Math.round(met * weightKg * (durationMin / 60) * hrFactor);
}
