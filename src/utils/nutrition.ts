import { ActivityLevel, GenderType, GoalType } from '../types';

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
};

export function calculateNutritionTargets(params: {
  gender: GenderType;
  age: number;
  heightCm: number;
  weightKg: number;
  goal: GoalType;
  activity: ActivityLevel;
}) {
  const { gender, age, heightCm, weightKg, goal, activity } = params;

  const bmr =
    gender === 'male'
      ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
      : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;

  const tdee = bmr * ACTIVITY_MULTIPLIERS[activity];

  let dailyCalories = Math.round(tdee);
  if (goal === 'lose') dailyCalories = Math.max(1250, Math.round(tdee - 450));
  if (goal === 'gain') dailyCalories = Math.round(tdee + 350);

  const proteinPerKg = goal === 'lose' ? 2.0 : goal === 'gain' ? 2.1 : 1.6;
  const proteinGoalG = Math.round(weightKg * proteinPerKg);
  const fatGoalG = Math.round((dailyCalories * 0.27) / 9);
  const remainingCal = Math.max(200, dailyCalories - proteinGoalG * 4 - fatGoalG * 9);
  const carbsGoalG = Math.round(remainingCal / 4);
  const waterGoalMl = Math.round(weightKg * 35);

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    dailyCalories,
    proteinGoalG,
    carbsGoalG,
    fatGoalG,
    waterGoalMl,
  };
}
