// Tipos principais do aplicativo

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  weight?: number;
  weightUnit: 'kg' | 'lbs';
  restTime?: number; // tempo de descanso em segundos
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
  totalVolume?: number; // peso total levantado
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
  timestamp?: string;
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
  defaultRestTime?: number; // tempo de descanso padrão em segundos
  soundEnabled?: boolean;
  notificationsEnabled?: boolean;
  theme?: 'light' | 'dark' | 'system';
  dailyWaterGoal?: number; // meta diária de água em ml
}

export interface ProgressPhoto {
  id: string;
  date: string;
  imageData: string; // base64
  type: 'front' | 'side' | 'back';
  notes?: string;
}

export interface WaterLog {
  id: string;
  date: string;
  amount: number; // em ml
  time: string;
}

export interface DailyWater {
  date: string;
  total: number; // em ml
  goal: number; // meta em ml
  logs: WaterLog[];
}

export interface Meal {
  id: string;
  date: string;
  time: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'pre-workout' | 'post-workout';
  name: string;
  description?: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  photoData?: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  category: 'workout' | 'consistency' | 'strength' | 'measurement' | 'special';
  requirement: {
    type: 'workouts_completed' | 'streak_days' | 'total_volume' | 'weight_lifted' | 'measurements_logged' | 'photos_taken';
    value: number;
  };
}

export interface UserAchievements {
  unlockedIds: string[];
  stats: {
    totalWorkouts: number;
    currentStreak: number;
    longestStreak: number;
    totalVolume: number;
    maxWeightLifted: number;
    measurementsLogged: number;
    photosTaken: number;
  };
}

export interface ExerciseHistory {
  exerciseId: string;
  exerciseName: string;
  records: {
    date: string;
    maxWeight: number;
    maxReps: number;
    totalVolume: number;
    sets: SetLog[];
  }[];
}

export interface WeeklyStats {
  weekStart: string;
  workoutsCompleted: number;
  totalSets: number;
  totalReps: number;
  totalVolume: number; // peso total levantado
  averageDuration: number;
}

export interface MonthlyReport {
  month: string; // YYYY-MM
  workoutsCompleted: number;
  totalDuration: number;
  totalVolume: number;
  weightChange?: number;
  bodyFatChange?: number;
  achievements: string[];
  topExercises: { name: string; volume: number }[];
}

// Lista de conquistas disponíveis
export const ACHIEVEMENTS: Achievement[] = [
  // Treinos
  { id: 'first-workout', name: 'Primeiro Passo', description: 'Complete seu primeiro treino', icon: '🎯', category: 'workout', requirement: { type: 'workouts_completed', value: 1 } },
  { id: 'workout-10', name: 'Aquecendo', description: 'Complete 10 treinos', icon: '🔥', category: 'workout', requirement: { type: 'workouts_completed', value: 10 } },
  { id: 'workout-25', name: 'Consistente', description: 'Complete 25 treinos', icon: '💪', category: 'workout', requirement: { type: 'workouts_completed', value: 25 } },
  { id: 'workout-50', name: 'Dedicado', description: 'Complete 50 treinos', icon: '🏋️', category: 'workout', requirement: { type: 'workouts_completed', value: 50 } },
  { id: 'workout-100', name: 'Centurião', description: 'Complete 100 treinos', icon: '🏆', category: 'workout', requirement: { type: 'workouts_completed', value: 100 } },
  
  // Consistência
  { id: 'streak-3', name: 'Começando Bem', description: 'Treine 3 dias seguidos', icon: '⚡', category: 'consistency', requirement: { type: 'streak_days', value: 3 } },
  { id: 'streak-7', name: 'Semana Perfeita', description: 'Treine 7 dias seguidos', icon: '🌟', category: 'consistency', requirement: { type: 'streak_days', value: 7 } },
  { id: 'streak-14', name: 'Duas Semanas', description: 'Treine 14 dias seguidos', icon: '✨', category: 'consistency', requirement: { type: 'streak_days', value: 14 } },
  { id: 'streak-30', name: 'Mês de Ferro', description: 'Treine 30 dias seguidos', icon: '👑', category: 'consistency', requirement: { type: 'streak_days', value: 30 } },
  
  // Força
  { id: 'volume-1000', name: 'Tonelada', description: 'Levante 1.000 kg no total', icon: '🪨', category: 'strength', requirement: { type: 'total_volume', value: 1000 } },
  { id: 'volume-10000', name: 'Força Bruta', description: 'Levante 10.000 kg no total', icon: '💎', category: 'strength', requirement: { type: 'total_volume', value: 10000 } },
  { id: 'volume-50000', name: 'Titã', description: 'Levante 50.000 kg no total', icon: '🦾', category: 'strength', requirement: { type: 'total_volume', value: 50000 } },
  
  // Medidas
  { id: 'measure-1', name: 'Primeira Medição', description: 'Registre sua primeira medição', icon: '📏', category: 'measurement', requirement: { type: 'measurements_logged', value: 1 } },
  { id: 'measure-10', name: 'Acompanhamento', description: 'Registre 10 medições', icon: '📊', category: 'measurement', requirement: { type: 'measurements_logged', value: 10 } },
  
  // Fotos
  { id: 'photo-1', name: 'Selfie Fitness', description: 'Tire sua primeira foto de progresso', icon: '📸', category: 'special', requirement: { type: 'photos_taken', value: 1 } },
  { id: 'photo-10', name: 'Documentando', description: 'Tire 10 fotos de progresso', icon: '🖼️', category: 'special', requirement: { type: 'photos_taken', value: 10 } },
];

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
