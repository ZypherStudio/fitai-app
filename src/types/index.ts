export type GoalType = 'lose' | 'maintain' | 'gain';
export type GenderType = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active';
export type MealCategory = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type AiProviderType = 'browser-vit' | 'ollama' | 'openrouter' | 'gemini';

export interface AiSettings {
  provider: AiProviderType;
  ollamaUrl: string;
  ollamaModel: string;
  apiKey: string;
  cloudModel: string;
}

export interface UserProfile {
  name: string;
  gender: GenderType;
  age: number;
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  goal: GoalType;
  activity: ActivityLevel;
  dailyCalories: number;
  proteinGoalG: number;
  carbsGoalG: number;
  fatGoalG: number;
  waterGoalMl: number;
  onboardingDone: boolean;
}

export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  serving: string;
  grams?: number;
  emoji: string;
  source?: 'local' | 'openfoodfacts' | 'ai';
  barcode?: string;
}

export interface LoggedMeal {
  id: string;
  category: MealCategory;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  serving: string;
  emoji: string;
  timestamp: string;
  imageUrl?: string;
}

export interface DetectedPlateItem {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  serving: string;
  emoji: string;
  confidence: number;
  x: number;
  y: number;
}

export interface ExerciseItem {
  id: string;
  name: string;
  muscleGroup: string;
  equipment: string;
  sets: number;
  reps: string;
  weightKg: number;
  restSec: number;
  caloriesPerSet: number;
  completedSets: number;
  tip: string;
}

export interface WorkoutProgram {
  id: string;
  title: string;
  subtitle: string;
  level: 'Başlangıç' | 'Orta' | 'İleri';
  durationMin: number;
  estimatedCalories: number;
  goalMatch: GoalType[];
  exercises: ExerciseItem[];
}

export interface WeightEntry {
  date: string;
  weight: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface HealthMetrics {
  steps: number;
  activeCalories: number;
  restingHr: number | null;
  liveHr: number | null;
  lastSynced: string | null;
  source: 'none' | 'apple-xml' | 'ble' | 'capacitor-healthkit';
}
