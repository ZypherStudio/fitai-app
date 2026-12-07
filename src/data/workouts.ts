import { ExerciseItem, WorkoutProgram } from '../types';

export const WORKOUT_PROGRAMS: WorkoutProgram[] = [
  {
    id: 'wp-fatburn',
    title: 'Yağ Yakım & HIIT Kardiyo',
    subtitle: 'Yüksek nabız, ekipmansız metabolizma hızlandırıcı',
    level: 'Orta',
    durationMin: 28,
    estimatedCalories: 320,
    goalMatch: ['lose'],
    exercises: [
      { id: 'ex-1', name: 'Jumping Jacks', muscleGroup: 'Kardiyo', equipment: 'Vücut Ağırlığı', sets: 4, reps: '45 sn', weightKg: 0, restSec: 20, caloriesPerSet: 18, completedSets: 0, tip: 'Dizleri hafif bükülü tut ve nefes ritmini koru.' },
      { id: 'ex-2', name: 'Bodyweight Squat', muscleGroup: 'Bacak', equipment: 'Vücut Ağırlığı', sets: 4, reps: '18 tekrar', weightKg: 0, restSec: 40, caloriesPerSet: 22, completedSets: 0, tip: 'Ağırlığı topuklara ver, sırtın dik kalsın.' },
      { id: 'ex-3', name: 'Mountain Climbers', muscleGroup: 'Karın', equipment: 'Vücut Ağırlığı', sets: 4, reps: '35 sn', weightKg: 0, restSec: 25, caloriesPerSet: 20, completedSets: 0, tip: 'Kalçayı sabit tut, dizleri göğse hızlı çek.' },
      { id: 'ex-4', name: 'Burpee', muscleGroup: 'Kardiyo', equipment: 'Vücut Ağırlığı', sets: 3, reps: '12 tekrar', weightKg: 0, restSec: 45, caloriesPerSet: 28, completedSets: 0, tip: 'İnişte beli çukurlaştırma, karın kaslarını sık.' },
      { id: 'ex-5', name: 'Plank Hold', muscleGroup: 'Karın', equipment: 'Vücut Ağırlığı', sets: 3, reps: '45 sn', weightKg: 0, restSec: 30, caloriesPerSet: 12, completedSets: 0, tip: 'Omuzlar dirseklerin tam üstünde olmalı.' },
    ],
  },
  {
    id: 'wp-push',
    title: 'Üst Vücut İtiş (Push)',
    subtitle: 'Göğüs, omuz ve arka kol hipertrofi odaklı',
    level: 'Orta',
    durationMin: 45,
    estimatedCalories: 310,
    goalMatch: ['gain', 'maintain'],
    exercises: [
      { id: 'ex-6', name: 'Incline Dumbbell Press', muscleGroup: 'Göğüs', equipment: 'Dambıl', sets: 4, reps: '10-12 tekrar', weightKg: 16, restSec: 75, caloriesPerSet: 20, completedSets: 0, tip: 'İnişte 2 saniye kontrollü yavaşla.' },
      { id: 'ex-7', name: 'Bench Press', muscleGroup: 'Göğüs', equipment: 'Barbell', sets: 4, reps: '8-10 tekrar', weightKg: 50, restSec: 90, caloriesPerSet: 24, completedSets: 0, tip: 'Kürek kemiklerini sehpaya kilitle.' },
      { id: 'ex-8', name: 'Dumbbell Lateral Raise', muscleGroup: 'Omuz', equipment: 'Dambıl', sets: 4, reps: '14 tekrar', weightKg: 8, restSec: 50, caloriesPerSet: 14, completedSets: 0, tip: 'Omuz hizasından yukarı kaldırma.' },
      { id: 'ex-9', name: 'Triceps Rope Pushdown', muscleGroup: 'Kol', equipment: 'Kablo', sets: 3, reps: '12 tekrar', weightKg: 20, restSec: 55, caloriesPerSet: 14, completedSets: 0, tip: 'Dirsekleri gövdeye sabit tut.' },
    ],
  },
  {
    id: 'wp-pull',
    title: 'Sırt & Arka Zincir (Pull)',
    subtitle: 'Sırt genişliği, postür ve ön kol gelişimi',
    level: 'Orta',
    durationMin: 42,
    estimatedCalories: 295,
    goalMatch: ['gain', 'maintain'],
    exercises: [
      { id: 'ex-10', name: 'Lat Pulldown', muscleGroup: 'Sırt', equipment: 'Makine / Kablo', sets: 4, reps: '10-12 tekrar', weightKg: 45, restSec: 75, caloriesPerSet: 22, completedSets: 0, tip: 'Barı göğsün üstüne çek, omuzları aşağı bastır.' },
      { id: 'ex-11', name: 'Seated Cable Row', muscleGroup: 'Sırt', equipment: 'Kablo', sets: 4, reps: '12 tekrar', weightKg: 40, restSec: 70, caloriesPerSet: 20, completedSets: 0, tip: 'Çekerken belden salınım yapma.' },
      { id: 'ex-12', name: 'Face Pull', muscleGroup: 'Omuz', equipment: 'Kablo', sets: 3, reps: '15 tekrar', weightKg: 15, restSec: 45, caloriesPerSet: 12, completedSets: 0, tip: 'Halatı alnına doğru dış rotasyonla çek.' },
      { id: 'ex-13', name: 'Dumbbell Biceps Curl', muscleGroup: 'Kol', equipment: 'Dambıl', sets: 3, reps: '12 tekrar', weightKg: 10, restSec: 50, caloriesPerSet: 14, completedSets: 0, tip: 'Dirsekleri öne kaçırmadan tam aralıkta çalış.' },
    ],
  },
  {
    id: 'wp-legs',
    title: 'Bacak & Core Güçlendirme',
    subtitle: 'Yüksek kalori yakımı ve alt vücut kuvveti',
    level: 'İleri',
    durationMin: 45,
    estimatedCalories: 360,
    goalMatch: ['gain', 'lose'],
    exercises: [
      { id: 'ex-14', name: 'Barbell / Goblet Squat', muscleGroup: 'Bacak', equipment: 'Barbell / Dambıl', sets: 4, reps: '10 tekrar', weightKg: 40, restSec: 90, caloriesPerSet: 28, completedSets: 0, tip: 'Dizler ayak parmak ucu yönünde açılsın.' },
      { id: 'ex-15', name: 'Romanian Deadlift (RDL)', muscleGroup: 'Bacak', equipment: 'Barbell / Dambıl', sets: 4, reps: '10 tekrar', weightKg: 40, restSec: 75, caloriesPerSet: 25, completedSets: 0, tip: 'Kalçayı geriye it, sırt düz kalsın.' },
      { id: 'ex-16', name: 'Bulgarian Split Squat', muscleGroup: 'Bacak', equipment: 'Dambıl', sets: 3, reps: '10 sağ / 10 sol', weightKg: 10, restSec: 60, caloriesPerSet: 22, completedSets: 0, tip: 'Denge için gövdeyi hafif öne eğ.' },
      { id: 'ex-17', name: 'Hanging Leg Raise', muscleGroup: 'Karın', equipment: 'Barfiks Demiri', sets: 3, reps: '14 tekrar', weightKg: 0, restSec: 45, caloriesPerSet: 14, completedSets: 0, tip: 'Bacakları sallamadan karınla kaldır.' },
    ],
  },
];

export const EXERCISE_LIBRARY: Omit<ExerciseItem, 'id' | 'completedSets'>[] = [
  // Göğüs (6)
  { name: 'Bench Press (Barbell)', muscleGroup: 'Göğüs', equipment: 'Barbell', sets: 4, reps: '8-10 tekrar', weightKg: 50, restSec: 90, caloriesPerSet: 24, tip: 'Kürek kemiklerini sehpaya kilitle, barı göğüs ucuna kontrollü indir.' },
  { name: 'Incline Dumbbell Press', muscleGroup: 'Göğüs', equipment: 'Dambıl', sets: 4, reps: '10-12 tekrar', weightKg: 16, restSec: 75, caloriesPerSet: 20, tip: 'Sehpa açısı 30-45° olsun, inişte 2 sn yavaşla.' },
  { name: 'Şınav (Push-up)', muscleGroup: 'Göğüs', equipment: 'Vücut Ağırlığı', sets: 3, reps: '15 tekrar', weightKg: 0, restSec: 45, caloriesPerSet: 16, tip: 'Gövde düz bir çizgi halinde hareket etsin.' },
  { name: 'Dumbbell Fly', muscleGroup: 'Göğüs', equipment: 'Dambıl', sets: 3, reps: '12 tekrar', weightKg: 10, restSec: 60, caloriesPerSet: 15, tip: 'Dirseklerde hafif kırıklık sabit kalsın.' },
  { name: 'Cable Crossover', muscleGroup: 'Göğüs', equipment: 'Kablo', sets: 3, reps: '14 tekrar', weightKg: 12, restSec: 50, caloriesPerSet: 15, tip: 'Göğsün ortasında elleri birbirine yaklaştırıp 1 sn sık.' },
  { name: 'Dips (Göğüs Odaklı)', muscleGroup: 'Göğüs', equipment: 'Paralel Bar', sets: 3, reps: '10 tekrar', weightKg: 0, restSec: 70, caloriesPerSet: 20, tip: 'Gövdeyi hafif öne eğerek alt göğsü hedefle.' },

  // Sırt (6)
  { name: 'Barfiks (Pull-up)', muscleGroup: 'Sırt', equipment: 'Barfiks Demiri', sets: 3, reps: '8-10 tekrar', weightKg: 0, restSec: 75, caloriesPerSet: 22, tip: 'Göğsü bara doğru çekmeye odaklan.' },
  { name: 'Lat Pulldown', muscleGroup: 'Sırt', equipment: 'Kablo / Makine', sets: 4, reps: '10-12 tekrar', weightKg: 45, restSec: 70, caloriesPerSet: 22, tip: 'Omuzları aşağı bastır, barı köprücük kemiğine çek.' },
  { name: 'Seated Cable Row', muscleGroup: 'Sırt', equipment: 'Kablo', sets: 4, reps: '12 tekrar', weightKg: 40, restSec: 70, caloriesPerSet: 20, tip: 'Çekerken belden salınım yapma, kürek kemiklerini sık.' },
  { name: 'One-Arm Dumbbell Row', muscleGroup: 'Sırt', equipment: 'Dambıl', sets: 3, reps: '12 tekrar', weightKg: 18, restSec: 60, caloriesPerSet: 18, tip: 'Dirseği kalçana doğru geriye çek.' },
  { name: 'Barbell Bent-Over Row', muscleGroup: 'Sırt', equipment: 'Barbell', sets: 4, reps: '10 tekrar', weightKg: 45, restSec: 80, caloriesPerSet: 24, tip: 'Sırtı 45° açıda düz tut, barı göbeğe doğru çek.' },
  { name: 'Back Extension (Hyperextension)', muscleGroup: 'Sırt', equipment: 'Sehpa', sets: 3, reps: '15 tekrar', weightKg: 0, restSec: 45, caloriesPerSet: 14, tip: 'Belini aşırı geriye bükmeden kalça hizasında dur.' },

  // Omuz (6)
  { name: 'Overhead Shoulder Press', muscleGroup: 'Omuz', equipment: 'Dambıl', sets: 4, reps: '10 tekrar', weightKg: 14, restSec: 70, caloriesPerSet: 18, tip: 'Belini aşırı bükmeden karnı sık.' },
  { name: 'Dumbbell Lateral Raise', muscleGroup: 'Omuz', equipment: 'Dambıl', sets: 4, reps: '14 tekrar', weightKg: 8, restSec: 45, caloriesPerSet: 14, tip: 'Omuz hizasından yukarı kaldırma.' },
  { name: 'Face Pull', muscleGroup: 'Omuz', equipment: 'Kablo', sets: 3, reps: '15 tekrar', weightKg: 15, restSec: 45, caloriesPerSet: 12, tip: 'Halatı alnına doğru dış rotasyonla çek.' },
  { name: 'Arnold Press', muscleGroup: 'Omuz', equipment: 'Dambıl', sets: 3, reps: '10 tekrar', weightKg: 12, restSec: 65, caloriesPerSet: 17, tip: 'Yukarı iterken avuç içlerini dışa döndür.' },
  { name: 'Rear Delt Fly', muscleGroup: 'Omuz', equipment: 'Dambıl / Makine', sets: 3, reps: '15 tekrar', weightKg: 6, restSec: 45, caloriesPerSet: 12, tip: 'Arka omuzu hissetmek için hafif ağırlıkla kontrollü aç.' },
  { name: 'Pike Push-up', muscleGroup: 'Omuz', equipment: 'Vücut Ağırlığı', sets: 3, reps: '12 tekrar', weightKg: 0, restSec: 55, caloriesPerSet: 16, tip: 'Kalçayı yukarıda V şeklinde tutup başı öne indir.' },

  // Bacak (6)
  { name: 'Barbell / Goblet Squat', muscleGroup: 'Bacak', equipment: 'Barbell / Dambıl', sets: 4, reps: '10 tekrar', weightKg: 40, restSec: 90, caloriesPerSet: 28, tip: 'Dizler ayak parmak ucu yönünde açılsın.' },
  { name: 'Romanian Deadlift (RDL)', muscleGroup: 'Bacak', equipment: 'Barbell / Dambıl', sets: 4, reps: '10 tekrar', weightKg: 40, restSec: 75, caloriesPerSet: 25, tip: 'Kalçayı geriye it, sırt düz kalsın.' },
  { name: 'Leg Press', muscleGroup: 'Bacak', equipment: 'Makine', sets: 4, reps: '12 tekrar', weightKg: 100, restSec: 75, caloriesPerSet: 26, tip: 'Dizleri tepe noktada kilitleme.' },
  { name: 'Bulgarian Split Squat', muscleGroup: 'Bacak', equipment: 'Dambıl', sets: 3, reps: '10 sağ / 10 sol', weightKg: 10, restSec: 60, caloriesPerSet: 22, tip: 'Denge için gövdeyi hafif öne eğ.' },
  { name: 'Walking Lunge', muscleGroup: 'Bacak', equipment: 'Dambıl', sets: 3, reps: '20 adım', weightKg: 10, restSec: 60, caloriesPerSet: 22, tip: 'Arka diz yere nazikçe yaklaşsın.' },
  { name: 'Standing Calf Raise', muscleGroup: 'Bacak', equipment: 'Vücut / Makine', sets: 4, reps: '18 tekrar', weightKg: 20, restSec: 40, caloriesPerSet: 12, tip: 'Tepe noktada 1 saniye bekle.' },

  // Kol (6)
  { name: 'Dumbbell Biceps Curl', muscleGroup: 'Kol', equipment: 'Dambıl', sets: 3, reps: '12 tekrar', weightKg: 10, restSec: 50, caloriesPerSet: 14, tip: 'Dirsekleri öne kaçırmadan tam aralıkta çalış.' },
  { name: 'Hammer Curl', muscleGroup: 'Kol', equipment: 'Dambıl', sets: 3, reps: '12 tekrar', weightKg: 12, restSec: 45, caloriesPerSet: 13, tip: 'Avuç içleri birbirine baksın.' },
  { name: 'Barbell Preacher Curl', muscleGroup: 'Kol', equipment: 'EZ Bar', sets: 3, reps: '10 tekrar', weightKg: 20, restSec: 55, caloriesPerSet: 14, tip: 'İnişte dirsekleri tamamen kilitlemeden kontrol et.' },
  { name: 'Triceps Rope Pushdown', muscleGroup: 'Kol', equipment: 'Kablo', sets: 3, reps: '12 tekrar', weightKg: 20, restSec: 55, caloriesPerSet: 14, tip: 'Dirsekleri gövdeye sabit tut.' },
  { name: 'Skull Crusher', muscleGroup: 'Kol', equipment: 'EZ Bar', sets: 3, reps: '12 tekrar', weightKg: 20, restSec: 55, caloriesPerSet: 14, tip: 'Üst kolları yere dik ve sabit tut.' },
  { name: 'Overhead Triceps Extension', muscleGroup: 'Kol', equipment: 'Dambıl', sets: 3, reps: '12 tekrar', weightKg: 14, restSec: 50, caloriesPerSet: 14, tip: 'Dirsekleri başa yakın tutarak arka kolu esnet.' },

  // Karın (6)
  { name: 'Plank Hold', muscleGroup: 'Karın', equipment: 'Vücut Ağırlığı', sets: 3, reps: '45 sn', weightKg: 0, restSec: 30, caloriesPerSet: 12, tip: 'Omuzlar dirseklerin tam üstünde olmalı.' },
  { name: 'Hanging Leg Raise', muscleGroup: 'Karın', equipment: 'Barfiks Demiri', sets: 3, reps: '14 tekrar', weightKg: 0, restSec: 45, caloriesPerSet: 14, tip: 'Bacakları sallamadan karınla kaldır.' },
  { name: 'Russian Twist', muscleGroup: 'Karın', equipment: 'Plaka / Vücut', sets: 3, reps: '20 tekrar', weightKg: 5, restSec: 35, caloriesPerSet: 12, tip: 'Omuzları sağa sola kontrollü döndür.' },
  { name: 'Mountain Climbers', muscleGroup: 'Karın', equipment: 'Vücut Ağırlığı', sets: 4, reps: '35 sn', weightKg: 0, restSec: 25, caloriesPerSet: 20, tip: 'Kalçayı sabit tut, dizleri göğse hızlı çek.' },
  { name: 'Bicycle Crunch', muscleGroup: 'Karın', equipment: 'Vücut Ağırlığı', sets: 3, reps: '24 tekrar', weightKg: 0, restSec: 35, caloriesPerSet: 13, tip: 'Karşı dirseği karşı dize doğru kontrollü çevir.' },
  { name: 'Dead Bug', muscleGroup: 'Karın', equipment: 'Vücut Ağırlığı', sets: 3, reps: '16 tekrar', weightKg: 0, restSec: 30, caloriesPerSet: 11, tip: 'Bel boşluğunu yere tamamen bastır.' },

  // Kardiyo (6)
  { name: 'Jumping Jacks', muscleGroup: 'Kardiyo', equipment: 'Vücut Ağırlığı', sets: 4, reps: '45 sn', weightKg: 0, restSec: 20, caloriesPerSet: 18, tip: 'Dizleri hafif bükülü tut ve nefes ritmini koru.' },
  { name: 'Burpee', muscleGroup: 'Kardiyo', equipment: 'Vücut Ağırlığı', sets: 3, reps: '12 tekrar', weightKg: 0, restSec: 45, caloriesPerSet: 28, tip: 'İnişte beli çukurlaştırma, karın kaslarını sık.' },
  { name: 'İp Atlama', muscleGroup: 'Kardiyo', equipment: 'Atlama İpi', sets: 5, reps: '60 sn', weightKg: 0, restSec: 30, caloriesPerSet: 22, tip: 'Bileklerden çevir, ayak parmak ucunda sıçra.' },
  { name: 'Eğimli Yürüyüş (%12 Eğim)', muscleGroup: 'Kardiyo', equipment: 'Koşu Bandı', sets: 1, reps: '25 dk', weightKg: 0, restSec: 0, caloriesPerSet: 210, tip: 'Tutamaklara yaslanmadan tempolu yürü.' },
  { name: 'High Knees', muscleGroup: 'Kardiyo', equipment: 'Vücut Ağırlığı', sets: 4, reps: '40 sn', weightKg: 0, restSec: 25, caloriesPerSet: 20, tip: 'Dizleri kalça hizasına kadar hızlı çek.' },
  { name: 'Box Jump / Step-up', muscleGroup: 'Kardiyo', equipment: 'Kutu / Sehpa', sets: 3, reps: '15 tekrar', weightKg: 0, restSec: 45, caloriesPerSet: 22, tip: 'Yumuşak bir iniş için dizleri hafif bük.' },
];
