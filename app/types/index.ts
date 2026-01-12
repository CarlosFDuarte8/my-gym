// Tipos principais do aplicativo

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  weight?: number;
  weightUnit: 'kg' | 'lbs';
  notes?: string;
}

export interface WorkoutSession {
  id: string;
  date: string;
  dayId: string;
  exercises: ExerciseLog[];
  completed: boolean;
  duration?: number; // em minutos
  notes?: string;
}

export interface ExerciseLog {
  exerciseId: string;
  exerciseName: string;
  sets: SetLog[];
  completed: boolean;
}

export interface SetLog {
  setNumber: number;
  reps: number;
  weight: number;
  weightUnit: 'kg' | 'lbs';
  completed: boolean;
}

export interface WorkoutDay {
  id: string;
  title: string;
  subtitle: string;
  dayOfWeek: number; // 0-6 (domingo-sábado)
  estimatedTime: string;
  exercises: Exercise[];
  isRestDay?: boolean;
}

export interface WorkoutPlan {
  id: string;
  name: string;
  description?: string;
  days: WorkoutDay[];
  createdAt: string;
  updatedAt: string;
}

export interface BodyMeasurement {
  id: string;
  date: string;
  weight: number;
  weightUnit: 'kg' | 'lbs';
  height: number;
  heightUnit: 'cm' | 'ft';
  bodyFat?: number;
  leanMass?: number;
  // Medidas corporais em cm
  neck?: number;
  shoulders?: number;
  chest?: number;
  waist?: number;
  hips?: number;
  leftArm?: number;
  rightArm?: number;
  leftArmFlexed?: number;
  rightArmFlexed?: number;
  leftForearm?: number;
  rightForearm?: number;
  leftThigh?: number;
  rightThigh?: number;
  leftCalf?: number;
  rightCalf?: number;
  notes?: string;
}

export interface UserProfile {
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  preferredWeightUnit: 'kg' | 'lbs';
  preferredHeightUnit: 'cm' | 'ft';
  goals?: string[];
  gymName?: string;
}

export interface WeeklyStats {
  weekStart: string;
  workoutsCompleted: number;
  totalSets: number;
  totalReps: number;
  totalVolume: number; // peso total levantado
  averageDuration: number;
}

// Utilitários de conversão
export const convertWeight = (value: number, from: 'kg' | 'lbs', to: 'kg' | 'lbs'): number => {
  if (from === to) return value;
  if (from === 'kg' && to === 'lbs') return value * 2.20462;
  if (from === 'lbs' && to === 'kg') return value / 2.20462;
  return value;
};

export const convertHeight = (value: number, from: 'cm' | 'ft', to: 'cm' | 'ft'): number => {
  if (from === to) return value;
  if (from === 'cm' && to === 'ft') return value / 30.48;
  if (from === 'ft' && to === 'cm') return value * 30.48;
  return value;
};

export const formatWeight = (value: number, unit: 'kg' | 'lbs'): string => {
  return `${value.toFixed(1)} ${unit}`;
};

export const formatHeight = (value: number, unit: 'cm' | 'ft'): string => {
  if (unit === 'cm') return `${value.toFixed(0)} cm`;
  const feet = Math.floor(value);
  const inches = Math.round((value - feet) * 12);
  return `${feet}'${inches}"`;
};
