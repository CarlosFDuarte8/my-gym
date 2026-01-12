'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  WorkoutPlan,
  WorkoutSession,
  BodyMeasurement,
  UserProfile,
  WorkoutDay,
  Exercise,
  ExerciseLog,
  SetLog,
  ProgressPhoto,
  WaterLog,
  DailyWater,
  Meal,
  UserAchievements,
  ExerciseHistory,
} from '../types';
import { ACHIEVEMENTS } from '../types';

interface AppState {
  // User Profile
  userProfile: UserProfile | null;
  setUserProfile: (profile: UserProfile) => void;

  // Workout Plans
  workoutPlans: WorkoutPlan[];
  activeWorkoutPlanId: string | null;
  addWorkoutPlan: (plan: WorkoutPlan) => void;
  updateWorkoutPlan: (id: string, plan: Partial<WorkoutPlan>) => void;
  deleteWorkoutPlan: (id: string) => void;
  setActiveWorkoutPlan: (id: string) => void;
  addExerciseToDay: (planId: string, dayId: string, exercise: Exercise) => void;
  updateExercise: (planId: string, dayId: string, exerciseId: string, exercise: Partial<Exercise>) => void;
  deleteExercise: (planId: string, dayId: string, exerciseId: string) => void;
  updateWorkoutDay: (planId: string, dayId: string, day: Partial<WorkoutDay>) => void;

  // Workout Sessions
  workoutSessions: WorkoutSession[];
  currentSession: WorkoutSession | null;
  startWorkoutSession: (dayId: string, exercises: ExerciseLog[]) => void;
  updateCurrentSession: (session: Partial<WorkoutSession>) => void;
  completeSet: (exerciseIndex: number, setIndex: number, data: Partial<SetLog>) => void;
  completeExercise: (exerciseIndex: number) => void;
  finishWorkoutSession: () => void;
  cancelWorkoutSession: () => void;
  getSessionsByDateRange: (startDate: string, endDate: string) => WorkoutSession[];

  // Body Measurements
  bodyMeasurements: BodyMeasurement[];
  addBodyMeasurement: (measurement: BodyMeasurement) => void;
  updateBodyMeasurement: (id: string, measurement: Partial<BodyMeasurement>) => void;
  deleteBodyMeasurement: (id: string) => void;
  getLatestMeasurement: () => BodyMeasurement | null;

  // Progress Photos
  progressPhotos: ProgressPhoto[];
  addProgressPhoto: (photo: ProgressPhoto) => void;
  deleteProgressPhoto: (id: string) => void;

  // Water Tracking
  dailyWater: DailyWater[];
  addWaterLog: (date: string, amount: number) => void;
  removeWaterLog: (date: string, logId: string) => void;
  getDailyWater: (date: string) => DailyWater | null;

  // Meals
  meals: Meal[];
  addMeal: (meal: Meal) => void;
  updateMeal: (id: string, meal: Partial<Meal>) => void;
  deleteMeal: (id: string) => void;
  getMealsByDate: (date: string) => Meal[];

  // Achievements
  userAchievements: UserAchievements;
  checkAndUnlockAchievements: () => string[];

  // Exercise History
  exerciseHistory: ExerciseHistory[];
  getExerciseHistory: (exerciseName: string) => ExerciseHistory | null;
  updateExerciseHistory: (exerciseName: string, record: ExerciseHistory['records'][0]) => void;

  // UI State
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  
  // Undo functionality
  lastAction: { type: string; data: unknown } | null;
  setLastAction: (action: { type: string; data: unknown } | null) => void;
}

const generateId = () => Math.random().toString(36).substring(2, 15);

// Plano de treino inicial baseado no arquivo existente
const initialWorkoutPlan: WorkoutPlan = {
  id: 'default-plan',
  name: 'Plano de Treino Semanal',
  description: 'Plano focado em hipertrofia e condicionamento',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  days: [
    {
      id: 'monday',
      title: 'Segunda-feira',
      subtitle: 'Peito • Ombros • Tríceps',
      dayOfWeek: 1,
      estimatedTime: '~1h05–1h10',
      exercises: [
        { id: generateId(), name: 'Supino reto', sets: 4, reps: '6-8', weightUnit: 'kg' },
        { id: generateId(), name: 'Supino inclinado halteres', sets: 3, reps: '8-10', weightUnit: 'kg' },
        { id: generateId(), name: 'Desenvolvimento halteres', sets: 3, reps: '8-10', weightUnit: 'kg' },
        { id: generateId(), name: 'Elevação lateral', sets: 3, reps: '12-15', weightUnit: 'kg' },
        { id: generateId(), name: 'Tríceps pulley', sets: 3, reps: '10-12', weightUnit: 'kg' },
        { id: generateId(), name: 'Tríceps testa', sets: 2, reps: '10', weightUnit: 'kg' },
        { id: generateId(), name: 'HIIT (bike/esteira)', sets: 1, reps: '10-12 min', weightUnit: 'kg' },
      ],
    },
    {
      id: 'tuesday',
      title: 'Terça-feira',
      subtitle: 'Pernas (Força)',
      dayOfWeek: 2,
      estimatedTime: '~1h15–1h20',
      exercises: [
        { id: generateId(), name: 'Agachamento livre', sets: 4, reps: '6-8', weightUnit: 'kg' },
        { id: generateId(), name: 'Leg press', sets: 3, reps: '10', weightUnit: 'kg' },
        { id: generateId(), name: 'Peso morto romeno', sets: 3, reps: '8-10', weightUnit: 'kg' },
        { id: generateId(), name: 'Cadeira extensora', sets: 2, reps: '12', weightUnit: 'kg' },
        { id: generateId(), name: 'Panturrilha', sets: 4, reps: '15-20', weightUnit: 'kg' },
        { id: generateId(), name: 'Cardio leve', sets: 1, reps: '15-20 min', weightUnit: 'kg' },
      ],
    },
    {
      id: 'wednesday',
      title: 'Quarta-feira',
      subtitle: 'Costas • Bíceps • Core',
      dayOfWeek: 3,
      estimatedTime: '~1h05–1h10',
      exercises: [
        { id: generateId(), name: 'Puxada na frente', sets: 4, reps: '8-10', weightUnit: 'kg' },
        { id: generateId(), name: 'Remada curvada', sets: 3, reps: '8-10', weightUnit: 'kg' },
        { id: generateId(), name: 'Remada unilateral', sets: 3, reps: '10', weightUnit: 'kg' },
        { id: generateId(), name: 'Rosca direta', sets: 3, reps: '10', weightUnit: 'kg' },
        { id: generateId(), name: 'Rosca alternada', sets: 2, reps: '12', weightUnit: 'kg' },
        { id: generateId(), name: 'Prancha', sets: 3, reps: '40-60s', weightUnit: 'kg' },
        { id: generateId(), name: 'Elevação de pernas', sets: 3, reps: '12-15', weightUnit: 'kg' },
      ],
    },
    {
      id: 'thursday',
      title: 'Quinta-feira',
      subtitle: 'Pernas (Metabólico)',
      dayOfWeek: 4,
      estimatedTime: '~1h05–1h10',
      exercises: [
        { id: generateId(), name: 'Agachamento frontal', sets: 3, reps: '10', weightUnit: 'kg' },
        { id: generateId(), name: 'Avanço parado', sets: 3, reps: '12 cada perna', weightUnit: 'kg' },
        { id: generateId(), name: 'Stiff', sets: 3, reps: '10', weightUnit: 'kg' },
        { id: generateId(), name: 'Abdutor', sets: 3, reps: '15', weightUnit: 'kg' },
        { id: generateId(), name: 'Panturrilha', sets: 3, reps: '20', weightUnit: 'kg' },
        { id: generateId(), name: 'Finalizador cardio', sets: 1, reps: '12-15 min', weightUnit: 'kg' },
      ],
    },
    {
      id: 'friday',
      title: 'Sexta-feira',
      subtitle: 'Full Body + HIIT',
      dayOfWeek: 5,
      estimatedTime: '~45–50 min',
      exercises: [
        { id: generateId(), name: 'Burpee', sets: 4, reps: '10', weightUnit: 'kg' },
        { id: generateId(), name: 'Flexão', sets: 4, reps: '12', weightUnit: 'kg' },
        { id: generateId(), name: 'Remada halteres', sets: 4, reps: '12', weightUnit: 'kg' },
        { id: generateId(), name: 'Agachamento com salto', sets: 4, reps: '15', weightUnit: 'kg' },
        { id: generateId(), name: 'Abdominal bicicleta', sets: 4, reps: '20', weightUnit: 'kg' },
      ],
    },
    {
      id: 'saturday',
      title: 'Sábado',
      subtitle: 'Descanso',
      dayOfWeek: 6,
      estimatedTime: '-',
      exercises: [],
      isRestDay: true,
    },
    {
      id: 'sunday',
      title: 'Domingo',
      subtitle: 'Descanso',
      dayOfWeek: 0,
      estimatedTime: '-',
      exercises: [],
      isRestDay: true,
    },
  ],
};

// Medidas iniciais baseadas no arquivo existente
const initialMeasurement: BodyMeasurement = {
  id: 'initial-measurement',
  date: '2026-01-09',
  weight: 83,
  weightUnit: 'kg',
  height: 170,
  heightUnit: 'cm',
  bodyFat: 18.64,
  leanMass: 81.36,
  neck: 37,
  shoulders: 119,
  leftForearm: 27,
  rightForearm: 28,
  leftArm: 31,
  rightArm: 33,
  leftArmFlexed: 34,
  rightArmFlexed: 35,
  leftThigh: 51,
  rightThigh: 52,
  leftCalf: 40,
  rightCalf: 40,
  waist: 86,
  hips: 103,
};

const initialProfile: UserProfile = {
  name: 'Carlos',
  age: 30,
  gender: 'male',
  preferredWeightUnit: 'kg',
  preferredHeightUnit: 'cm',
  goals: ['Perder gordura', 'Ganhar massa muscular', 'Melhorar condicionamento'],
  gymName: 'Academia Starvip',
  defaultRestTime: 60,
  soundEnabled: true,
  notificationsEnabled: true,
  theme: 'dark',
  dailyWaterGoal: 2500,
};

const initialAchievements: UserAchievements = {
  unlockedIds: [],
  stats: {
    totalWorkouts: 0,
    currentStreak: 0,
    longestStreak: 0,
    totalVolume: 0,
    maxWeightLifted: 0,
    measurementsLogged: 1, // já tem uma medição inicial
    photosTaken: 0,
  },
};

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // User Profile
      userProfile: initialProfile,
      setUserProfile: (profile) => set({ userProfile: profile }),

      // Workout Plans
      workoutPlans: [initialWorkoutPlan],
      activeWorkoutPlanId: 'default-plan',
      
      addWorkoutPlan: (plan) =>
        set((state) => ({
          workoutPlans: [...state.workoutPlans, plan],
        })),
      
      updateWorkoutPlan: (id, planUpdate) =>
        set((state) => ({
          workoutPlans: state.workoutPlans.map((p) =>
            p.id === id ? { ...p, ...planUpdate, updatedAt: new Date().toISOString() } : p
          ),
        })),
      
      deleteWorkoutPlan: (id) =>
        set((state) => ({
          workoutPlans: state.workoutPlans.filter((p) => p.id !== id),
          activeWorkoutPlanId:
            state.activeWorkoutPlanId === id ? null : state.activeWorkoutPlanId,
        })),
      
      setActiveWorkoutPlan: (id) => set({ activeWorkoutPlanId: id }),
      
      addExerciseToDay: (planId, dayId, exercise) =>
        set((state) => ({
          workoutPlans: state.workoutPlans.map((plan) =>
            plan.id === planId
              ? {
                  ...plan,
                  updatedAt: new Date().toISOString(),
                  days: plan.days.map((day) =>
                    day.id === dayId
                      ? { ...day, exercises: [...day.exercises, exercise] }
                      : day
                  ),
                }
              : plan
          ),
        })),
      
      updateExercise: (planId, dayId, exerciseId, exerciseUpdate) =>
        set((state) => ({
          workoutPlans: state.workoutPlans.map((plan) =>
            plan.id === planId
              ? {
                  ...plan,
                  updatedAt: new Date().toISOString(),
                  days: plan.days.map((day) =>
                    day.id === dayId
                      ? {
                          ...day,
                          exercises: day.exercises.map((ex) =>
                            ex.id === exerciseId ? { ...ex, ...exerciseUpdate } : ex
                          ),
                        }
                      : day
                  ),
                }
              : plan
          ),
        })),
      
      deleteExercise: (planId, dayId, exerciseId) =>
        set((state) => ({
          workoutPlans: state.workoutPlans.map((plan) =>
            plan.id === planId
              ? {
                  ...plan,
                  updatedAt: new Date().toISOString(),
                  days: plan.days.map((day) =>
                    day.id === dayId
                      ? {
                          ...day,
                          exercises: day.exercises.filter((ex) => ex.id !== exerciseId),
                        }
                      : day
                  ),
                }
              : plan
          ),
        })),
      
      updateWorkoutDay: (planId, dayId, dayUpdate) =>
        set((state) => ({
          workoutPlans: state.workoutPlans.map((plan) =>
            plan.id === planId
              ? {
                  ...plan,
                  updatedAt: new Date().toISOString(),
                  days: plan.days.map((day) =>
                    day.id === dayId ? { ...day, ...dayUpdate } : day
                  ),
                }
              : plan
          ),
        })),

      // Workout Sessions
      workoutSessions: [],
      currentSession: null,
      
      startWorkoutSession: (dayId, exercises) => {
        const session: WorkoutSession = {
          id: generateId(),
          date: new Date().toISOString(),
          dayId,
          exercises,
          completed: false,
        };
        set({ currentSession: session });
      },
      
      updateCurrentSession: (sessionUpdate) =>
        set((state) => ({
          currentSession: state.currentSession
            ? { ...state.currentSession, ...sessionUpdate }
            : null,
        })),
      
      completeSet: (exerciseIndex, setIndex, data) =>
        set((state) => {
          if (!state.currentSession) return state;
          
          const exercises = [...state.currentSession.exercises];
          const sets = [...exercises[exerciseIndex].sets];
          sets[setIndex] = { ...sets[setIndex], ...data, completed: true };
          exercises[exerciseIndex] = { ...exercises[exerciseIndex], sets };
          
          return {
            currentSession: { ...state.currentSession, exercises },
          };
        }),
      
      completeExercise: (exerciseIndex) =>
        set((state) => {
          if (!state.currentSession) return state;
          
          const exercises = [...state.currentSession.exercises];
          exercises[exerciseIndex] = { ...exercises[exerciseIndex], completed: true };
          
          return {
            currentSession: { ...state.currentSession, exercises },
          };
        }),
      
      finishWorkoutSession: () =>
        set((state) => {
          if (!state.currentSession) return state;
          
          // Calcular volume total
          let totalVolume = 0;
          let maxWeight = state.userAchievements.stats.maxWeightLifted;
          
          state.currentSession.exercises.forEach((exercise) => {
            exercise.sets.forEach((set) => {
              if (set.completed) {
                const weight = set.weightUnit === 'lbs' ? set.weight * 0.453592 : set.weight;
                totalVolume += weight * set.reps;
                if (weight > maxWeight) maxWeight = weight;
              }
            });
          });
          
          const completedSession: WorkoutSession = {
            ...state.currentSession,
            completed: true,
            totalVolume,
          };
          
          // Calcular streak
          const today = new Date().toDateString();
          const lastWorkout = state.workoutSessions[state.workoutSessions.length - 1];
          let newStreak = state.userAchievements.stats.currentStreak;
          
          if (lastWorkout) {
            const lastDate = new Date(lastWorkout.date);
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            
            if (lastDate.toDateString() === yesterday.toDateString() || lastDate.toDateString() === today) {
              newStreak += 1;
            } else {
              newStreak = 1;
            }
          } else {
            newStreak = 1;
          }
          
          const newStats = {
            ...state.userAchievements.stats,
            totalWorkouts: state.userAchievements.stats.totalWorkouts + 1,
            totalVolume: state.userAchievements.stats.totalVolume + totalVolume,
            maxWeightLifted: maxWeight,
            currentStreak: newStreak,
            longestStreak: Math.max(state.userAchievements.stats.longestStreak, newStreak),
          };
          
          // Atualizar histórico de exercícios
          const updatedHistory = [...state.exerciseHistory];
          state.currentSession.exercises.forEach((exercise) => {
            const maxExWeight = Math.max(...exercise.sets.filter(s => s.completed).map(s => s.weight));
            const maxExReps = Math.max(...exercise.sets.filter(s => s.completed).map(s => s.reps));
            const exVolume = exercise.sets.filter(s => s.completed).reduce((sum, s) => sum + s.weight * s.reps, 0);
            
            const record = {
              date: new Date().toISOString().split('T')[0],
              maxWeight: maxExWeight || 0,
              maxReps: maxExReps || 0,
              totalVolume: exVolume,
              sets: exercise.sets.filter(s => s.completed),
            };
            
            const existingIdx = updatedHistory.findIndex(
              h => h.exerciseName.toLowerCase() === exercise.exerciseName.toLowerCase()
            );
            
            if (existingIdx >= 0) {
              updatedHistory[existingIdx] = {
                ...updatedHistory[existingIdx],
                records: [...updatedHistory[existingIdx].records, record],
              };
            } else {
              updatedHistory.push({
                exerciseId: generateId(),
                exerciseName: exercise.exerciseName,
                records: [record],
              });
            }
          });
          
          return {
            workoutSessions: [...state.workoutSessions, completedSession],
            currentSession: null,
            userAchievements: { ...state.userAchievements, stats: newStats },
            exerciseHistory: updatedHistory,
          };
        }),
      
      cancelWorkoutSession: () => set({ currentSession: null }),
      
      getSessionsByDateRange: (startDate, endDate) => {
        const state = get();
        return state.workoutSessions.filter((session) => {
          const sessionDate = new Date(session.date);
          return sessionDate >= new Date(startDate) && sessionDate <= new Date(endDate);
        });
      },

      // Body Measurements
      bodyMeasurements: [initialMeasurement],
      
      addBodyMeasurement: (measurement) =>
        set((state) => ({
          bodyMeasurements: [...state.bodyMeasurements, measurement],
        })),
      
      updateBodyMeasurement: (id, measurementUpdate) =>
        set((state) => ({
          bodyMeasurements: state.bodyMeasurements.map((m) =>
            m.id === id ? { ...m, ...measurementUpdate } : m
          ),
        })),
      
      deleteBodyMeasurement: (id) =>
        set((state) => ({
          bodyMeasurements: state.bodyMeasurements.filter((m) => m.id !== id),
        })),
      
      getLatestMeasurement: () => {
        const state = get();
        if (state.bodyMeasurements.length === 0) return null;
        return state.bodyMeasurements.reduce((latest, current) =>
          new Date(current.date) > new Date(latest.date) ? current : latest
        );
      },

      // Progress Photos
      progressPhotos: [],
      
      addProgressPhoto: (photo) =>
        set((state) => {
          const newStats = { ...state.userAchievements.stats, photosTaken: state.userAchievements.stats.photosTaken + 1 };
          return {
            progressPhotos: [...state.progressPhotos, photo],
            userAchievements: { ...state.userAchievements, stats: newStats },
          };
        }),
      
      deleteProgressPhoto: (id) =>
        set((state) => ({
          progressPhotos: state.progressPhotos.filter((p) => p.id !== id),
        })),

      // Water Tracking
      dailyWater: [],
      
      addWaterLog: (date, amount) =>
        set((state) => {
          const existingDay = state.dailyWater.find((d) => d.date === date);
          const log: WaterLog = {
            id: generateId(),
            date,
            amount,
            time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          };
          
          if (existingDay) {
            return {
              dailyWater: state.dailyWater.map((d) =>
                d.date === date
                  ? { ...d, total: d.total + amount, logs: [...d.logs, log] }
                  : d
              ),
            };
          }
          
          const newDay: DailyWater = {
            date,
            total: amount,
            goal: state.userProfile?.dailyWaterGoal || 2500,
            logs: [log],
          };
          
          return { dailyWater: [...state.dailyWater, newDay] };
        }),
      
      removeWaterLog: (date, logId) =>
        set((state) => ({
          dailyWater: state.dailyWater.map((d) =>
            d.date === date
              ? {
                  ...d,
                  logs: d.logs.filter((l) => l.id !== logId),
                  total: d.total - (d.logs.find((l) => l.id === logId)?.amount || 0),
                }
              : d
          ),
        })),
      
      getDailyWater: (date) => {
        const state = get();
        return state.dailyWater.find((d) => d.date === date) || null;
      },

      // Meals
      meals: [],
      
      addMeal: (meal) =>
        set((state) => ({
          meals: [...state.meals, meal],
        })),
      
      updateMeal: (id, mealUpdate) =>
        set((state) => ({
          meals: state.meals.map((m) => (m.id === id ? { ...m, ...mealUpdate } : m)),
        })),
      
      deleteMeal: (id) =>
        set((state) => ({
          meals: state.meals.filter((m) => m.id !== id),
        })),
      
      getMealsByDate: (date) => {
        const state = get();
        return state.meals.filter((m) => m.date === date);
      },

      // Achievements
      userAchievements: initialAchievements,
      
      checkAndUnlockAchievements: () => {
        const state = get();
        const { stats, unlockedIds } = state.userAchievements;
        const newlyUnlocked: string[] = [];
        
        ACHIEVEMENTS.forEach((achievement) => {
          if (unlockedIds.includes(achievement.id)) return;
          
          let unlocked = false;
          switch (achievement.requirement.type) {
            case 'workouts_completed':
              unlocked = stats.totalWorkouts >= achievement.requirement.value;
              break;
            case 'streak_days':
              unlocked = stats.currentStreak >= achievement.requirement.value;
              break;
            case 'total_volume':
              unlocked = stats.totalVolume >= achievement.requirement.value;
              break;
            case 'measurements_logged':
              unlocked = stats.measurementsLogged >= achievement.requirement.value;
              break;
            case 'photos_taken':
              unlocked = stats.photosTaken >= achievement.requirement.value;
              break;
          }
          
          if (unlocked) {
            newlyUnlocked.push(achievement.id);
          }
        });
        
        if (newlyUnlocked.length > 0) {
          set((state) => ({
            userAchievements: {
              ...state.userAchievements,
              unlockedIds: [...state.userAchievements.unlockedIds, ...newlyUnlocked],
            },
          }));
        }
        
        return newlyUnlocked;
      },

      // Exercise History
      exerciseHistory: [],
      
      getExerciseHistory: (exerciseName) => {
        const state = get();
        return state.exerciseHistory.find((h) => h.exerciseName.toLowerCase() === exerciseName.toLowerCase()) || null;
      },
      
      updateExerciseHistory: (exerciseName, record) =>
        set((state) => {
          const existing = state.exerciseHistory.find(
            (h) => h.exerciseName.toLowerCase() === exerciseName.toLowerCase()
          );
          
          if (existing) {
            return {
              exerciseHistory: state.exerciseHistory.map((h) =>
                h.exerciseName.toLowerCase() === exerciseName.toLowerCase()
                  ? { ...h, records: [...h.records, record] }
                  : h
              ),
            };
          }
          
          const newHistory: ExerciseHistory = {
            exerciseId: generateId(),
            exerciseName,
            records: [record],
          };
          
          return { exerciseHistory: [...state.exerciseHistory, newHistory] };
        }),

      // UI State
      selectedDate: new Date().toISOString().split('T')[0],
      setSelectedDate: (date) => set({ selectedDate: date }),
      
      // Undo functionality
      lastAction: null,
      setLastAction: (action) => set({ lastAction: action }),
    }),
    {
      name: 'my-gym-storage',
    }
  )
);
