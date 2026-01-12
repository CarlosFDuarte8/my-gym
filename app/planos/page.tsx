'use client';

import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Card, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import {
  Plus,
  Edit2,
  Trash2,
  Calendar,
  Dumbbell,
  Clock,
} from 'lucide-react';
import type { WorkoutPlan, Exercise } from '../types';

export default function PlanosPage() {
  const {
    workoutPlans,
    activeWorkoutPlanId,
    addWorkoutPlan,
    deleteWorkoutPlan,
    setActiveWorkoutPlan,
    addExerciseToDay,
    updateExercise,
    deleteExercise,
    updateWorkoutDay,
  } = useStore();

  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(activeWorkoutPlanId);
  const [editingDayId, setEditingDayId] = useState<string | null>(null);
  const [showNewPlanModal, setShowNewPlanModal] = useState(false);
  const [showNewExerciseModal, setShowNewExerciseModal] = useState(false);
  const [editingExercise, setEditingExercise] = useState<{
    dayId: string;
    exercise: Exercise | null;
  } | null>(null);

  const [newPlanName, setNewPlanName] = useState('');
  const [newPlanDescription, setNewPlanDescription] = useState('');

  const [exerciseForm, setExerciseForm] = useState({
    name: '',
    sets: 3,
    reps: '10',
    weight: 0,
    notes: '',
  });

  const selectedPlan = workoutPlans.find((p) => p.id === selectedPlanId);

  const handleCreatePlan = () => {
    if (!newPlanName.trim()) return;

    const newPlan: WorkoutPlan = {
      id: Math.random().toString(36).substring(2, 15),
      name: newPlanName,
      description: newPlanDescription,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      days: [
        { id: 'day-1', title: 'Segunda-feira', subtitle: 'Treino A', dayOfWeek: 1, estimatedTime: '~1h', exercises: [] },
        { id: 'day-2', title: 'Terça-feira', subtitle: 'Treino B', dayOfWeek: 2, estimatedTime: '~1h', exercises: [] },
        { id: 'day-3', title: 'Quarta-feira', subtitle: 'Treino C', dayOfWeek: 3, estimatedTime: '~1h', exercises: [] },
        { id: 'day-4', title: 'Quinta-feira', subtitle: 'Treino D', dayOfWeek: 4, estimatedTime: '~1h', exercises: [] },
        { id: 'day-5', title: 'Sexta-feira', subtitle: 'Treino E', dayOfWeek: 5, estimatedTime: '~1h', exercises: [] },
        { id: 'day-6', title: 'Sábado', subtitle: 'Descanso', dayOfWeek: 6, estimatedTime: '-', exercises: [], isRestDay: true },
        { id: 'day-0', title: 'Domingo', subtitle: 'Descanso', dayOfWeek: 0, estimatedTime: '-', exercises: [], isRestDay: true },
      ],
    };

    addWorkoutPlan(newPlan);
    setSelectedPlanId(newPlan.id);
    setShowNewPlanModal(false);
    setNewPlanName('');
    setNewPlanDescription('');
  };

  const handleAddExercise = () => {
    if (!selectedPlanId || !editingDayId || !exerciseForm.name.trim()) return;

    const exercise: Exercise = {
      id: Math.random().toString(36).substring(2, 15),
      name: exerciseForm.name,
      sets: exerciseForm.sets,
      reps: exerciseForm.reps,
      weight: exerciseForm.weight,
      weightUnit: 'kg',
      notes: exerciseForm.notes,
    };

    if (editingExercise?.exercise) {
      updateExercise(selectedPlanId, editingDayId, editingExercise.exercise.id, exercise);
    } else {
      addExerciseToDay(selectedPlanId, editingDayId, exercise);
    }

    setShowNewExerciseModal(false);
    setEditingExercise(null);
    setExerciseForm({ name: '', sets: 3, reps: '10', weight: 0, notes: '' });
  };

  const handleDeleteExercise = (dayId: string, exerciseId: string) => {
    if (!selectedPlanId) return;
    deleteExercise(selectedPlanId, dayId, exerciseId);
  };

  const handleEditExercise = (dayId: string, exercise: Exercise) => {
    setEditingDayId(dayId);
    setEditingExercise({ dayId, exercise });
    setExerciseForm({
      name: exercise.name,
      sets: exercise.sets,
      reps: exercise.reps,
      weight: exercise.weight || 0,
      notes: exercise.notes || '',
    });
    setShowNewExerciseModal(true);
  };

  const handleUpdateDaySubtitle = (dayId: string, subtitle: string) => {
    if (!selectedPlanId) return;
    updateWorkoutDay(selectedPlanId, dayId, { subtitle });
    setEditingDayId(null);
  };

  const handleToggleRestDay = (dayId: string, isRestDay: boolean) => {
    if (!selectedPlanId) return;
    updateWorkoutDay(selectedPlanId, dayId, { 
      isRestDay, 
      subtitle: isRestDay ? 'Descanso' : 'Treino',
      estimatedTime: isRestDay ? '-' : '~1h',
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Planos de Treino</h1>
          <p className="text-zinc-400 mt-1">Gerencie seus planos e exercícios</p>
        </div>
        <Button onClick={() => setShowNewPlanModal(true)}>
          <Plus className="w-4 h-4" />
          Novo Plano
        </Button>
      </div>

      {/* Lista de Planos */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {workoutPlans.map((plan) => (
          <Card
            key={plan.id}
            className={`cursor-pointer transition-all ${
              selectedPlanId === plan.id
                ? 'ring-2 ring-green-500 bg-green-500/5'
                : 'hover:bg-zinc-800/50'
            }`}
            onClick={() => setSelectedPlanId(plan.id)}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-zinc-800 rounded-xl">
                  <Calendar className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <h3 className="font-semibold">{plan.name}</h3>
                  <p className="text-sm text-zinc-400">
                    {plan.days.filter((d) => !d.isRestDay).length} dias de treino
                  </p>
                </div>
              </div>
              {activeWorkoutPlanId === plan.id && (
                <span className="px-2 py-1 bg-green-500/20 text-green-500 text-xs rounded-full">
                  Ativo
                </span>
              )}
            </div>
            {plan.description && (
              <p className="text-sm text-zinc-500 mt-3">{plan.description}</p>
            )}
            <div className="flex gap-2 mt-4">
              {activeWorkoutPlanId !== plan.id && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveWorkoutPlan(plan.id);
                  }}
                >
                  Ativar
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm('Deseja excluir este plano?')) {
                    deleteWorkoutPlan(plan.id);
                    if (selectedPlanId === plan.id) {
                      setSelectedPlanId(null);
                    }
                  }
                }}
              >
                <Trash2 className="w-4 h-4 text-red-400" />
              </Button>
            </div>
          </Card>
        ))}

        {workoutPlans.length === 0 && (
          <Card className="col-span-full text-center py-12">
            <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-zinc-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Nenhum plano criado</h3>
            <p className="text-zinc-400 mb-4">Crie seu primeiro plano de treino</p>
            <Button onClick={() => setShowNewPlanModal(true)}>
              <Plus className="w-4 h-4" />
              Criar Plano
            </Button>
          </Card>
        )}
      </div>

      {/* Detalhes do Plano Selecionado */}
      {selectedPlan && (
        <Card>
          <div className="flex items-center justify-between mb-6">
            <CardTitle>{selectedPlan.name}</CardTitle>
            <Button variant="outline" size="sm">
              <Edit2 className="w-4 h-4" />
              Editar
            </Button>
          </div>

          <div className="grid gap-4">
            {selectedPlan.days.map((day) => (
              <div
                key={day.id}
                className="bg-zinc-800/50 rounded-xl p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        day.isRestDay
                          ? 'bg-zinc-700 text-zinc-400'
                          : 'bg-green-500/20 text-green-500'
                      }`}
                    >
                      {day.isRestDay ? '😴' : <Dumbbell className="w-5 h-5" />}
                    </div>
                    <div>
                      <h4 className="font-semibold">{day.title}</h4>
                      {editingDayId === day.id ? (
                        <div className="flex items-center gap-2 mt-1">
                          <Input
                            className="h-8 text-sm"
                            defaultValue={day.subtitle}
                            onBlur={(e) =>
                              handleUpdateDaySubtitle(day.id, e.target.value)
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                handleUpdateDaySubtitle(
                                  day.id,
                                  (e.target as HTMLInputElement).value
                                );
                              }
                            }}
                            autoFocus
                          />
                        </div>
                      ) : (
                        <p
                          className="text-sm text-zinc-400 cursor-pointer hover:text-zinc-300"
                          onClick={() => setEditingDayId(day.id)}
                        >
                          {day.subtitle}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 text-sm text-zinc-500">
                      <Clock className="w-4 h-4" />
                      {day.estimatedTime}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleRestDay(day.id, !day.isRestDay)}
                    >
                      {day.isRestDay ? 'Ativar' : 'Descanso'}
                    </Button>
                  </div>
                </div>

                {!day.isRestDay && (
                  <>
                    <div className="space-y-2">
                      {day.exercises.map((exercise, index) => (
                        <div
                          key={exercise.id}
                          className="flex items-center justify-between py-2 px-3 bg-zinc-900/50 rounded-lg group"
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-green-500 font-medium w-6">
                              {index + 1}.
                            </span>
                            <span>{exercise.name}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm text-zinc-400">
                              {exercise.sets}x {exercise.reps}
                              {exercise.weight
                                ? ` • ${exercise.weight}${exercise.weightUnit}`
                                : ''}
                            </span>
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                              <button
                                className="p-1 hover:bg-zinc-700 rounded"
                                onClick={() => handleEditExercise(day.id, exercise)}
                                title="Editar exercício"
                              >
                                <Edit2 className="w-4 h-4 text-zinc-400" />
                              </button>
                              <button
                                className="p-1 hover:bg-zinc-700 rounded"
                                onClick={() =>
                                  handleDeleteExercise(day.id, exercise.id)
                                }
                                title="Excluir exercício"
                              >
                                <Trash2 className="w-4 h-4 text-red-400" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full mt-3"
                      onClick={() => {
                        setEditingDayId(day.id);
                        setEditingExercise(null);
                        setExerciseForm({
                          name: '',
                          sets: 3,
                          reps: '10',
                          weight: 0,
                          notes: '',
                        });
                        setShowNewExerciseModal(true);
                      }}
                    >
                      <Plus className="w-4 h-4" />
                      Adicionar Exercício
                    </Button>
                  </>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Modal Novo Plano */}
      <Modal
        isOpen={showNewPlanModal}
        onClose={() => setShowNewPlanModal(false)}
        title="Novo Plano de Treino"
      >
        <div className="space-y-4">
          <Input
            label="Nome do Plano"
            placeholder="Ex: Plano de Hipertrofia"
            value={newPlanName}
            onChange={(e) => setNewPlanName(e.target.value)}
          />
          <Input
            label="Descrição (opcional)"
            placeholder="Ex: Foco em ganho de massa muscular"
            value={newPlanDescription}
            onChange={(e) => setNewPlanDescription(e.target.value)}
          />
          <div className="flex gap-3 pt-4">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setShowNewPlanModal(false)}
            >
              Cancelar
            </Button>
            <Button className="flex-1" onClick={handleCreatePlan}>
              Criar Plano
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal Novo/Editar Exercício */}
      <Modal
        isOpen={showNewExerciseModal}
        onClose={() => {
          setShowNewExerciseModal(false);
          setEditingExercise(null);
        }}
        title={editingExercise?.exercise ? 'Editar Exercício' : 'Novo Exercício'}
      >
        <div className="space-y-4">
          <Input
            label="Nome do Exercício"
            placeholder="Ex: Supino Reto"
            value={exerciseForm.name}
            onChange={(e) =>
              setExerciseForm({ ...exerciseForm, name: e.target.value })
            }
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Séries"
              type="number"
              value={exerciseForm.sets}
              onChange={(e) =>
                setExerciseForm({
                  ...exerciseForm,
                  sets: parseInt(e.target.value) || 0,
                })
              }
            />
            <Input
              label="Repetições"
              placeholder="10 ou 8-12"
              value={exerciseForm.reps}
              onChange={(e) =>
                setExerciseForm({ ...exerciseForm, reps: e.target.value })
              }
            />
          </div>
          <Input
            label="Carga (kg)"
            type="number"
            placeholder="Opcional"
            value={exerciseForm.weight || ''}
            onChange={(e) =>
              setExerciseForm({
                ...exerciseForm,
                weight: parseFloat(e.target.value) || 0,
              })
            }
          />
          <Input
            label="Observações"
            placeholder="Ex: Descanso de 60s"
            value={exerciseForm.notes}
            onChange={(e) =>
              setExerciseForm({ ...exerciseForm, notes: e.target.value })
            }
          />
          <div className="flex gap-3 pt-4">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => {
                setShowNewExerciseModal(false);
                setEditingExercise(null);
              }}
            >
              Cancelar
            </Button>
            <Button className="flex-1" onClick={handleAddExercise}>
              {editingExercise?.exercise ? 'Salvar' : 'Adicionar'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
