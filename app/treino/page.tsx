'use client';

import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { ProgressBar } from '../components/ui/ProgressBar';
import {
  Play,
  Pause,
  CheckCircle,
  Clock,
  Dumbbell,
  ChevronRight,
  ChevronDown,
  X,
  Trophy,
  ArrowLeftRight,
} from 'lucide-react';
import type { ExerciseLog } from '../types';

export default function TreinoPage() {
  const {
    workoutPlans,
    activeWorkoutPlanId,
    currentSession,
    startWorkoutSession,
    completeSet,
    completeExercise,
    finishWorkoutSession,
    cancelWorkoutSession,
    userProfile,
  } = useStore();

  const [expandedExercise, setExpandedExercise] = useState<number | null>(0);
  const [timer, setTimer] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [restTimer, setRestTimer] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [weightInputs, setWeightInputs] = useState<Record<string, number>>({});
  const [repsInputs, setRepsInputs] = useState<Record<string, number>>({});
  const [displayUnit, setDisplayUnit] = useState<'kg' | 'lbs'>(
    userProfile?.preferredWeightUnit || 'kg'
  );

  const activePlan = workoutPlans.find((p) => p.id === activeWorkoutPlanId);
  const today = new Date();
  const dayOfWeek = today.getDay();
  const todayWorkout = activePlan?.days.find((d) => d.dayOfWeek === dayOfWeek);

  // Timer do treino
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && currentSession) {
      interval = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, currentSession]);

  // Timer de descanso
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isResting && restTimer > 0) {
      interval = setInterval(() => {
        setRestTimer((prev) => {
          if (prev <= 1) {
            setIsResting(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isResting, restTimer]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartWorkout = () => {
    if (!todayWorkout) return;

    const exercises: ExerciseLog[] = todayWorkout.exercises.map((ex) => ({
      exerciseId: ex.id,
      exerciseName: ex.name,
      completed: false,
      sets: Array.from({ length: ex.sets }, (_, i) => ({
        setNumber: i + 1,
        reps: parseInt(ex.reps.split('-')[0]) || 10,
        weight: ex.weight || 0,
        weightUnit: displayUnit,
        completed: false,
      })),
    }));

    startWorkoutSession(todayWorkout.id, exercises);
    setIsTimerRunning(true);
    setTimer(0);
  };

  const handleCompleteSet = (exerciseIndex: number, setIndex: number) => {
    const key = `${exerciseIndex}-${setIndex}`;
    const weight = weightInputs[key] || 0;
    const reps = repsInputs[key] || 10;

    completeSet(exerciseIndex, setIndex, {
      weight,
      reps,
      weightUnit: displayUnit,
      completed: true,
    });

    // Iniciar timer de descanso (60 segundos padrão)
    setRestTimer(60);
    setIsResting(true);
  };

  const handleCompleteExercise = (exerciseIndex: number) => {
    completeExercise(exerciseIndex);
    if (expandedExercise === exerciseIndex) {
      setExpandedExercise(
        currentSession && exerciseIndex < currentSession.exercises.length - 1
          ? exerciseIndex + 1
          : null
      );
    }
  };

  const handleFinishWorkout = () => {
    setIsTimerRunning(false);
    finishWorkoutSession();
    setShowCompletionModal(true);
  };

  const handleCancelWorkout = () => {
    setIsTimerRunning(false);
    cancelWorkoutSession();
    setTimer(0);
  };

  const completedExercises = currentSession?.exercises.filter((e) => e.completed).length || 0;
  const totalExercises = currentSession?.exercises.length || 0;
  const progress = totalExercises > 0 ? (completedExercises / totalExercises) * 100 : 0;

  if (!todayWorkout) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card className="text-center py-12">
          <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <Dumbbell className="w-8 h-8 text-zinc-400" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Nenhum treino para hoje</h2>
          <p className="text-zinc-400 mb-6">
            Selecione um plano de treino ou configure os dias de treino
          </p>
          <Button>Ver Planos de Treino</Button>
        </Card>
      </div>
    );
  }

  if (todayWorkout.isRestDay) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card className="text-center py-12">
          <div className="text-6xl mb-4">😴</div>
          <h2 className="text-2xl font-bold mb-2">Dia de Descanso!</h2>
          <p className="text-zinc-400">
            Aproveite para recuperar os músculos e volte mais forte amanhã!
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">{todayWorkout.title}</h1>
          <p className="text-zinc-400 mt-1">{todayWorkout.subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDisplayUnit((prev) => (prev === 'kg' ? 'lbs' : 'kg'))}
            className="gap-2"
          >
            <ArrowLeftRight className="w-4 h-4" />
            {displayUnit.toUpperCase()}
          </Button>
        </div>
      </div>

      {/* Timer e Progresso */}
      {currentSession ? (
        <Card className="bg-gradient-to-r from-green-500/10 to-blue-500/10 border border-green-500/20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-zinc-800 rounded-xl">
                <Clock className="w-6 h-6 text-green-500" />
              </div>
              <div>
                <p className="text-sm text-zinc-400">Tempo de Treino</p>
                <p className="text-3xl font-bold font-mono">{formatTime(timer)}</p>
              </div>
            </div>

            {isResting && (
              <div className="flex items-center gap-4 px-4 py-2 bg-blue-500/20 rounded-xl">
                <div className="text-blue-400">
                  <p className="text-xs">Descanso</p>
                  <p className="text-xl font-bold font-mono">{formatTime(restTimer)}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsResting(false)}
                >
                  Pular
                </Button>
              </div>
            )}

            <div className="flex gap-2">
              <Button
                variant={isTimerRunning ? 'secondary' : 'primary'}
                onClick={() => setIsTimerRunning(!isTimerRunning)}
              >
                {isTimerRunning ? (
                  <>
                    <Pause className="w-4 h-4" />
                    Pausar
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Retomar
                  </>
                )}
              </Button>
              <Button variant="danger" onClick={handleCancelWorkout}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-zinc-400">Progresso do Treino</span>
              <span className="text-green-400 font-medium">
                {completedExercises}/{totalExercises} exercícios
              </span>
            </div>
            <ProgressBar value={progress} size="md" color="green" />
          </div>
        </Card>
      ) : (
        <Card>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-500/20 rounded-xl">
                <Dumbbell className="w-6 h-6 text-green-500" />
              </div>
              <div>
                <p className="text-lg font-semibold">Pronto para treinar?</p>
                <p className="text-sm text-zinc-400">
                  {todayWorkout.exercises.length} exercícios • {todayWorkout.estimatedTime}
                </p>
              </div>
            </div>
            <Button size="lg" onClick={handleStartWorkout}>
              <Play className="w-5 h-5" />
              Iniciar Treino
            </Button>
          </div>
        </Card>
      )}

      {/* Lista de Exercícios */}
      <div className="space-y-3">
        {(currentSession?.exercises || todayWorkout.exercises.map((ex) => ({
          exerciseId: ex.id,
          exerciseName: ex.name,
          completed: false,
          sets: Array.from({ length: ex.sets }, (_, j) => ({
            setNumber: j + 1,
            reps: parseInt(ex.reps.split('-')[0]) || 10,
            weight: 0,
            weightUnit: displayUnit as 'kg' | 'lbs',
            completed: false,
          })),
        }))).map((exercise, exerciseIndex) => {
          const originalExercise = todayWorkout.exercises[exerciseIndex];
          const isExpanded = expandedExercise === exerciseIndex;
          const allSetsCompleted = exercise.sets.every((s) => s.completed);

          return (
            <Card
              key={exercise.exerciseId}
              className={`transition-all ${
                exercise.completed ? 'opacity-60' : ''
              } ${isExpanded ? 'ring-1 ring-green-500/30' : ''}`}
            >
              <div
                className="flex items-center justify-between cursor-pointer"
                onClick={() => setExpandedExercise(isExpanded ? null : exerciseIndex)}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      exercise.completed
                        ? 'bg-green-500 text-white'
                        : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {exercise.completed ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      <span className="font-semibold">{exerciseIndex + 1}</span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-zinc-100">
                      {exercise.exerciseName}
                    </h3>
                    <p className="text-sm text-zinc-400">
                      {originalExercise.sets}x {originalExercise.reps}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {currentSession && (
                    <span className="text-sm text-zinc-500">
                      {exercise.sets.filter((s) => s.completed).length}/
                      {exercise.sets.length}
                    </span>
                  )}
                  {isExpanded ? (
                    <ChevronDown className="w-5 h-5 text-zinc-400" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-zinc-400" />
                  )}
                </div>
              </div>

              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-zinc-800">
                  <div className="space-y-3">
                    {exercise.sets.map((set, setIndex) => {
                      const key = `${exerciseIndex}-${setIndex}`;
                      const weight = weightInputs[key] ?? set.weight;
                      const reps = repsInputs[key] ?? set.reps;

                      return (
                        <div
                          key={setIndex}
                          className={`flex items-center gap-4 p-3 rounded-xl ${
                            set.completed ? 'bg-green-500/10' : 'bg-zinc-800/50'
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                              set.completed
                                ? 'bg-green-500 text-white'
                                : 'bg-zinc-700 text-zinc-300'
                            }`}
                          >
                            {set.completed ? '✓' : set.setNumber}
                          </div>

                          <div className="flex-1 grid grid-cols-2 gap-3">
                            <Input
                              type="number"
                              placeholder="Peso"
                              value={weight || ''}
                              onChange={(e) =>
                                setWeightInputs({
                                  ...weightInputs,
                                  [key]: parseFloat(e.target.value) || 0,
                                })
                              }
                              suffix={displayUnit}
                              disabled={set.completed || !currentSession}
                            />
                            <Input
                              type="number"
                              placeholder="Reps"
                              value={reps || ''}
                              onChange={(e) =>
                                setRepsInputs({
                                  ...repsInputs,
                                  [key]: parseInt(e.target.value) || 0,
                                })
                              }
                              suffix="reps"
                              disabled={set.completed || !currentSession}
                            />
                          </div>

                          {currentSession && !set.completed && (
                            <Button
                              size="sm"
                              onClick={() => handleCompleteSet(exerciseIndex, setIndex)}
                            >
                              <CheckCircle className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {currentSession && allSetsCompleted && !exercise.completed && (
                    <Button
                      className="w-full mt-4"
                      onClick={() => handleCompleteExercise(exerciseIndex)}
                    >
                      <CheckCircle className="w-4 h-4" />
                      Concluir Exercício
                    </Button>
                  )}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Botão de Finalizar */}
      {currentSession && completedExercises === totalExercises && totalExercises > 0 && (
        <Button
          size="lg"
          className="w-full bg-gradient-to-r from-green-500 to-green-600"
          onClick={handleFinishWorkout}
        >
          <Trophy className="w-5 h-5" />
          Finalizar Treino
        </Button>
      )}

      {/* Modal de Conclusão */}
      <Modal
        isOpen={showCompletionModal}
        onClose={() => setShowCompletionModal(false)}
        title="🎉 Treino Concluído!"
      >
        <div className="text-center py-6">
          <div className="text-6xl mb-4">💪</div>
          <h3 className="text-xl font-bold mb-2">Parabéns!</h3>
          <p className="text-zinc-400 mb-6">
            Você completou o treino de hoje em {formatTime(timer)}
          </p>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-zinc-800 rounded-xl p-4">
              <p className="text-2xl font-bold text-green-500">{totalExercises}</p>
              <p className="text-sm text-zinc-400">Exercícios</p>
            </div>
            <div className="bg-zinc-800 rounded-xl p-4">
              <p className="text-2xl font-bold text-blue-500">{formatTime(timer)}</p>
              <p className="text-sm text-zinc-400">Tempo Total</p>
            </div>
          </div>

          <Button
            className="w-full"
            onClick={() => setShowCompletionModal(false)}
          >
            Continuar
          </Button>
        </div>
      </Modal>
    </div>
  );
}
