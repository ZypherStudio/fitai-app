import { TURKISH_FOODS } from '../data/turkishFoods';
import { FoodItem, GoalType, MealCategory, UserProfile } from '../types';

export interface PlannedMealSlot {
  category: MealCategory;
  categoryLabel: string;
  items: FoodItem[];
  totalCalories: number;
}

/**
 * Generates a realistic, macro-balanced daily Turkish diet plan
 * tailored to the user's goal (lose, gain, maintain) and calorie target.
 */
export function generatePersonalizedDietPlan(profile: UserProfile): PlannedMealSlot[] {
  const pick = (id: string) => TURKISH_FOODS.find((f) => f.id === id)!;
  const goal: GoalType = profile.goal;
  const scale = Math.max(0.75, Math.min(1.45, profile.dailyCalories / 2000));

  const scaleFood = (food: FoodItem, mult: number): FoodItem => ({
    ...food,
    calories: Math.round(food.calories * mult),
    protein: Math.round(food.protein * mult * 10) / 10,
    carbs: Math.round(food.carbs * mult * 10) / 10,
    fat: Math.round(food.fat * mult * 10) / 10,
    serving: mult === 1 ? food.serving : `${Math.round(mult * 10) / 10}× (${food.serving})`,
  });

  const breakfastItems =
    goal === 'lose'
      ? [scaleFood(pick('tf-5'), 1), scaleFood(pick('tf-9'), 1), scaleFood(pick('tf-3'), 1), scaleFood(pick('tf-10'), 1)]
      : goal === 'gain'
      ? [scaleFood(pick('tf-7'), scale), scaleFood(pick('tf-5'), 1), scaleFood(pick('tf-19'), 1), scaleFood(pick('tf-28'), 1)]
      : [scaleFood(pick('tf-6'), 1), scaleFood(pick('tf-10'), 1.5), scaleFood(pick('tf-29'), 1)];

  const lunchItems =
    goal === 'lose'
      ? [scaleFood(pick('tf-1'), 1), scaleFood(pick('tf-27'), 1), scaleFood(pick('tf-17'), 1)]
      : goal === 'gain'
      ? [scaleFood(pick('tf-1'), 1.3), scaleFood(pick('tf-2'), 1.5), scaleFood(pick('tf-11'), 0.5)]
      : [scaleFood(pick('tf-31'), 1), scaleFood(pick('tf-15'), 1), scaleFood(pick('tf-17'), 1)];

  const snackItems =
    goal === 'lose'
      ? [scaleFood(pick('tf-20'), 1), scaleFood(pick('tf-21'), 0.7)]
      : goal === 'gain'
      ? [scaleFood(pick('tf-23'), 1), scaleFood(pick('tf-19'), 1), scaleFood(pick('tf-21'), 1)]
      : [scaleFood(pick('tf-18'), 1), scaleFood(pick('tf-22'), 0.7)];

  const dinnerItems =
    goal === 'lose'
      ? [scaleFood(pick('tf-13'), 0.9), scaleFood(pick('tf-4'), 1.5), scaleFood(pick('tf-12'), 1)]
      : goal === 'gain'
      ? [scaleFood(pick('tf-14'), 1.2), scaleFood(pick('tf-15'), 1.3), scaleFood(pick('tf-17'), 1)]
      : [scaleFood(pick('tf-24'), 1), scaleFood(pick('tf-26'), 1), scaleFood(pick('tf-12'), 1)];

  const slots: { category: MealCategory; categoryLabel: string; items: FoodItem[] }[] = [
    { category: 'breakfast', categoryLabel: 'Kahvaltı (08:00 - 10:00)', items: breakfastItems },
    { category: 'lunch', categoryLabel: 'Öğle Yemeği (12:30 - 14:00)', items: lunchItems },
    { category: 'snack', categoryLabel: 'Ara Öğün (16:00 - 17:00)', items: snackItems },
    { category: 'dinner', categoryLabel: 'Akşam Yemeği (19:00 - 20:30)', items: dinnerItems },
  ];

  return slots.map((s) => ({
    ...s,
    totalCalories: s.items.reduce((sum, i) => sum + i.calories, 0),
  }));
}
