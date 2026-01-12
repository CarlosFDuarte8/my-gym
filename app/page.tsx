'use client';

import React from 'react';
import { useStore } from './store/useStore';
import { Card, CardTitle, CardContent } from './components/ui/Card';
import { Button } from './components/ui/Button';
import { ProgressBar } from './components/ui/ProgressBar';
import { WeightProgressChart, BodyCompositionChart } from './components/charts/Charts';
import {
  Dumbbell,
  TrendingUp,
  Calendar,
  Clock,
  ChevronRight,
  Flame,
  Target,
  Trophy,
  Play,
} from 'lucide-react';
import Link from 'next/link';
import { format, startOfWeek, endOfWeek } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Home() {
  const {
    userProfile,
    workoutPlans,
    activeWorkoutPlanId,
    workoutSessions,
    bodyMeasurements,
  } = useStore();

  const activePlan = workoutPlans.find((p) => p.id === activeWorkoutPlanId);
  const latestMeasurement = bodyMeasurements.length > 0
    ? bodyMeasurements.reduce((latest, current) =>
        new Date(current.date) > new Date(latest.date) ? current : latest
      )
    : null;

  // Treino de hoje
  const today = new Date();
  const dayOfWeek = today.getDay();
  const todayWorkout = activePlan?.days.find((d) => d.dayOfWeek === dayOfWeek);

  // Estatísticas da semana
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(today, { weekStartsOn: 1 });
  const weekSessions = workoutSessions.filter((session) => {
    const sessionDate = new Date(session.date);
    return sessionDate >= weekStart && sessionDate <= weekEnd && session.completed;
  });

  // Dados para o gráfico de peso
  const weightData = bodyMeasurements
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-10)
    .map((m) => ({
      date: format(new Date(m.date), 'dd/MM'),
      weight: m.weight,
    }));

  // Calcular dias consecutivos de treino (streak)
  const calculateStreak = () => {
    if (workoutSessions.length === 0) return 0;
    const sortedSessions = [...workoutSessions]
      .filter((s) => s.completed)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    // Simplificado para demonstração
    const streak = sortedSessions.length > 0 ? Math.min(sortedSessions.length, 7) : 0;
    return streak;
  };

  const streak = calculateStreak();

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header de boas-vindas */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">
            Olá, {userProfile?.name || 'Atleta'}! 👋
          </h1>
          <p className="text-zinc-400 mt-1">
            {format(today, "EEEE, dd 'de' MMMM", { locale: ptBR })}
          </p>
        </div>
        {todayWorkout && !todayWorkout.isRestDay && (
          <Link href="/treino">
            <Button size="lg" className="gap-2">
              <Play className="w-5 h-5" />
              Iniciar Treino
            </Button>
          </Link>
        )}
      </div>

      {/* Cards de estatísticas rápidas */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/5 border border-green-500/20">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-green-500/20 rounded-xl">
              <Flame className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-xs text-zinc-400">Sequência</p>
              <p className="text-xl font-bold">{streak} dias</p>
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/20">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-500/20 rounded-xl">
              <Dumbbell className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-xs text-zinc-400">Esta Semana</p>
              <p className="text-xl font-bold">{weekSessions.length} treinos</p>
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border border-yellow-500/20">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-yellow-500/20 rounded-xl">
              <Target className="w-5 h-5 text-yellow-500" />
            </div>
            <div>
              <p className="text-xs text-zinc-400">Peso Atual</p>
              <p className="text-xl font-bold">
                {latestMeasurement?.weight || '--'} kg
              </p>
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border border-purple-500/20">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-purple-500/20 rounded-xl">
              <Trophy className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <p className="text-xs text-zinc-400">Total Treinos</p>
              <p className="text-xl font-bold">{workoutSessions.length}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Treino do dia */}
      {todayWorkout && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-green-500/20 rounded-xl">
                <Calendar className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <CardTitle>Treino de Hoje</CardTitle>
                <p className="text-sm text-zinc-400">{todayWorkout.subtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-zinc-400 text-sm">
              <Clock className="w-4 h-4" />
              {todayWorkout.estimatedTime}
            </div>
          </div>

          {todayWorkout.isRestDay ? (
            <div className="bg-zinc-800/50 rounded-xl p-6 text-center">
              <p className="text-zinc-400">Hoje é dia de descanso! 😴</p>
              <p className="text-sm text-zinc-500 mt-1">
                Aproveite para recuperar os músculos
              </p>
            </div>
          ) : (
            <CardContent>
              <div className="grid gap-2 mb-4">
                {todayWorkout.exercises.slice(0, 5).map((exercise, index) => (
                  <div
                    key={exercise.id}
                    className="flex items-center justify-between py-2 px-3 bg-zinc-800/50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-green-500 font-medium w-6">
                        {index + 1}.
                      </span>
                      <span className="text-zinc-200">{exercise.name}</span>
                    </div>
                    <span className="text-sm text-zinc-400">
                      {exercise.sets}x {exercise.reps}
                    </span>
                  </div>
                ))}
                {todayWorkout.exercises.length > 5 && (
                  <p className="text-sm text-zinc-500 text-center">
                    +{todayWorkout.exercises.length - 5} exercícios
                  </p>
                )}
              </div>
              <Link href="/treino">
                <Button className="w-full">
                  Ver Treino Completo
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
            </CardContent>
          )}
        </Card>
      )}

      {/* Gráficos */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Progresso do Peso */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-500/20 rounded-xl">
                <TrendingUp className="w-5 h-5 text-blue-500" />
              </div>
              <CardTitle>Evolução do Peso</CardTitle>
            </div>
            <Link href="/progresso">
              <Button variant="ghost" size="sm">
                Ver mais
                <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
          <CardContent>
            {weightData.length > 1 ? (
              <WeightProgressChart data={weightData} height={200} />
            ) : (
              <div className="h-[200px] flex items-center justify-center text-zinc-500">
                Adicione mais medidas para ver o gráfico
              </div>
            )}
          </CardContent>
        </Card>

        {/* Composição Corporal */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-purple-500/20 rounded-xl">
                <Target className="w-5 h-5 text-purple-500" />
              </div>
              <CardTitle>Composição Corporal</CardTitle>
            </div>
            <Link href="/medidas">
              <Button variant="ghost" size="sm">
                Ver mais
                <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
          <CardContent>
            {latestMeasurement?.bodyFat && latestMeasurement?.leanMass ? (
              <div className="flex items-center gap-6">
                <BodyCompositionChart
                  fatMass={latestMeasurement.bodyFat}
                  leanMass={latestMeasurement.leanMass}
                  height={160}
                />
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span className="text-sm text-zinc-400">Massa Magra</span>
                    <span className="font-semibold">
                      {latestMeasurement.leanMass.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500" />
                    <span className="text-sm text-zinc-400">Massa Gorda</span>
                    <span className="font-semibold">
                      {latestMeasurement.bodyFat.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-[160px] flex items-center justify-center text-zinc-500">
                Adicione dados de composição corporal
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Progresso da Semana */}
      <Card>
        <CardTitle className="mb-4">Progresso da Semana</CardTitle>
        <CardContent>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-zinc-400">
              Meta: 5 treinos por semana
            </span>
            <span className="text-sm font-semibold text-green-500">
              {weekSessions.length}/5
            </span>
          </div>
          <ProgressBar
            value={weekSessions.length}
            max={5}
            size="lg"
            color="green"
          />
          <div className="grid grid-cols-7 gap-2 mt-4">
            {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map(
              (day, index) => {
                const dayNumber = index === 6 ? 0 : index + 1;
                const hasWorkout = weekSessions.some(
                  (s) => new Date(s.date).getDay() === dayNumber
                );
                const isTodayDay = dayOfWeek === dayNumber;

                return (
                  <div
                    key={day}
                    className={`flex flex-col items-center gap-1.5 py-2 px-1 rounded-lg ${
                      isTodayDay ? 'bg-zinc-800' : ''
                    }`}
                  >
                    <span
                      className={`text-xs ${
                        isTodayDay ? 'text-green-500 font-medium' : 'text-zinc-500'
                      }`}
                    >
                      {day}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        hasWorkout
                          ? 'bg-green-500 text-white'
                          : 'bg-zinc-800 text-zinc-500'
                      }`}
                    >
                      {hasWorkout ? '✓' : ''}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
