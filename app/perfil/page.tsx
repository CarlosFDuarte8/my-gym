'use client';

import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Card, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Input';
import {
  Target,
  Scale,
  Ruler,
  Trophy,
  Edit2,
  Save,
  X,
} from 'lucide-react';
import type { UserProfile } from '../types';

const goalOptions = [
  'Perder gordura',
  'Ganhar massa muscular',
  'Melhorar condicionamento',
  'Aumentar força',
  'Melhorar flexibilidade',
  'Manutenção',
  'Reabilitação',
  'Performance atlética',
];

export default function PerfilPage() {
  const { userProfile, setUserProfile, bodyMeasurements, workoutSessions } = useStore();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<UserProfile>>(
    userProfile || {
      name: '',
      age: 25,
      gender: 'male',
      preferredWeightUnit: 'kg',
      preferredHeightUnit: 'cm',
      goals: [],
      gymName: '',
    }
  );

  const latestMeasurement = bodyMeasurements.length > 0
    ? bodyMeasurements.reduce((latest, current) =>
        new Date(current.date) > new Date(latest.date) ? current : latest
      )
    : null;

  const completedWorkouts = workoutSessions.filter((s) => s.completed).length;

  const handleSave = () => {
    if (!formData.name?.trim()) return;

    setUserProfile({
      name: formData.name,
      age: formData.age || 25,
      gender: formData.gender || 'male',
      preferredWeightUnit: formData.preferredWeightUnit || 'kg',
      preferredHeightUnit: formData.preferredHeightUnit || 'cm',
      goals: formData.goals || [],
      gymName: formData.gymName,
    });

    setIsEditing(false);
  };

  const toggleGoal = (goal: string) => {
    const currentGoals = formData.goals || [];
    if (currentGoals.includes(goal)) {
      setFormData({
        ...formData,
        goals: currentGoals.filter((g) => g !== goal),
      });
    } else {
      setFormData({
        ...formData,
        goals: [...currentGoals, goal],
      });
    }
  };

  // Calcular IMC
  const calculateBMI = () => {
    if (!latestMeasurement?.weight || !latestMeasurement?.height) return null;
    const heightInMeters = latestMeasurement.height / 100;
    return latestMeasurement.weight / (heightInMeters * heightInMeters);
  };

  const bmi = calculateBMI();

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { label: 'Abaixo do peso', color: 'text-yellow-500' };
    if (bmi < 25) return { label: 'Peso normal', color: 'text-green-500' };
    if (bmi < 30) return { label: 'Sobrepeso', color: 'text-yellow-500' };
    return { label: 'Obesidade', color: 'text-red-500' };
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Meu Perfil</h1>
          <p className="text-zinc-400 mt-1">Gerencie suas informações pessoais</p>
        </div>
        {!isEditing ? (
          <Button onClick={() => setIsEditing(true)}>
            <Edit2 className="w-4 h-4" />
            Editar
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setIsEditing(false)}>
              <X className="w-4 h-4" />
              Cancelar
            </Button>
            <Button onClick={handleSave}>
              <Save className="w-4 h-4" />
              Salvar
            </Button>
          </div>
        )}
      </div>

      {/* Card do Perfil */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
            {userProfile?.name?.charAt(0) || 'U'}
          </div>
          
          <div className="flex-1">
            {isEditing ? (
              <div className="space-y-4">
                <Input
                  label="Nome"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Seu nome"
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Idade"
                    type="number"
                    value={formData.age || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, age: parseInt(e.target.value) || 0 })
                    }
                  />
                  <Select
                    label="Sexo"
                    value={formData.gender || 'male'}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        gender: e.target.value as 'male' | 'female' | 'other',
                      })
                    }
                    options={[
                      { value: 'male', label: 'Masculino' },
                      { value: 'female', label: 'Feminino' },
                      { value: 'other', label: 'Outro' },
                    ]}
                  />
                </div>
                <Input
                  label="Academia"
                  value={formData.gymName || ''}
                  onChange={(e) => setFormData({ ...formData, gymName: e.target.value })}
                  placeholder="Nome da sua academia"
                />
              </div>
            ) : (
              <div>
                <h2 className="text-2xl font-bold">{userProfile?.name || 'Usuário'}</h2>
                <p className="text-zinc-400 mt-1">
                  {userProfile?.age} anos • {userProfile?.gender === 'male' ? 'Masculino' : userProfile?.gender === 'female' ? 'Feminino' : 'Outro'}
                </p>
                {userProfile?.gymName && (
                  <p className="text-green-500 text-sm mt-1">{userProfile.gymName}</p>
                )}
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Estatísticas */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-500/20 rounded-xl">
              <Scale className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-xs text-zinc-400">Peso Atual</p>
              <p className="text-xl font-bold">
                {latestMeasurement?.weight || '--'} kg
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-green-500/20 rounded-xl">
              <Ruler className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-xs text-zinc-400">Altura</p>
              <p className="text-xl font-bold">
                {latestMeasurement?.height || '--'} cm
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-yellow-500/20 rounded-xl">
              <Target className="w-5 h-5 text-yellow-500" />
            </div>
            <div>
              <p className="text-xs text-zinc-400">IMC</p>
              <p className="text-xl font-bold">{bmi ? bmi.toFixed(1) : '--'}</p>
              {bmi && (
                <p className={`text-xs ${getBMICategory(bmi).color}`}>
                  {getBMICategory(bmi).label}
                </p>
              )}
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-purple-500/20 rounded-xl">
              <Trophy className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <p className="text-xs text-zinc-400">Treinos</p>
              <p className="text-xl font-bold">{completedWorkouts}</p>
              <p className="text-xs text-zinc-500">completados</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Objetivos */}
      <Card>
        <CardTitle className="mb-4">Meus Objetivos</CardTitle>
        <CardContent>
          {isEditing ? (
            <div className="flex flex-wrap gap-2">
              {goalOptions.map((goal) => (
                <button
                  key={goal}
                  onClick={() => toggleGoal(goal)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    formData.goals?.includes(goal)
                      ? 'bg-green-500 text-white'
                      : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                  }`}
                >
                  {goal}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {userProfile?.goals && userProfile.goals.length > 0 ? (
                userProfile.goals.map((goal) => (
                  <span
                    key={goal}
                    className="px-4 py-2 bg-green-500/20 text-green-500 rounded-xl text-sm font-medium"
                  >
                    {goal}
                  </span>
                ))
              ) : (
                <p className="text-zinc-500">Nenhum objetivo definido</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Preferências */}
      <Card>
        <CardTitle className="mb-4">Preferências</CardTitle>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-4">
            {isEditing ? (
              <>
                <Select
                  label="Unidade de Peso"
                  value={formData.preferredWeightUnit || 'kg'}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      preferredWeightUnit: e.target.value as 'kg' | 'lbs',
                    })
                  }
                  options={[
                    { value: 'kg', label: 'Quilogramas (kg)' },
                    { value: 'lbs', label: 'Libras (lbs)' },
                  ]}
                />
                <Select
                  label="Unidade de Altura"
                  value={formData.preferredHeightUnit || 'cm'}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      preferredHeightUnit: e.target.value as 'cm' | 'ft',
                    })
                  }
                  options={[
                    { value: 'cm', label: 'Centímetros (cm)' },
                    { value: 'ft', label: 'Pés e polegadas (ft)' },
                  ]}
                />
              </>
            ) : (
              <>
                <div className="flex items-center justify-between py-3 px-4 bg-zinc-800/50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Scale className="w-5 h-5 text-zinc-400" />
                    <span className="text-zinc-400">Unidade de Peso</span>
                  </div>
                  <span className="font-medium">
                    {userProfile?.preferredWeightUnit === 'kg' ? 'Quilogramas' : 'Libras'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 px-4 bg-zinc-800/50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Ruler className="w-5 h-5 text-zinc-400" />
                    <span className="text-zinc-400">Unidade de Altura</span>
                  </div>
                  <span className="font-medium">
                    {userProfile?.preferredHeightUnit === 'cm' ? 'Centímetros' : 'Pés'}
                  </span>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Composição Corporal Atual */}
      {latestMeasurement && (latestMeasurement.bodyFat || latestMeasurement.leanMass) && (
        <Card>
          <CardTitle className="mb-4">Composição Corporal Atual</CardTitle>
          <CardContent>
            <div className="grid sm:grid-cols-3 gap-4">
              {latestMeasurement.bodyFat && (
                <div className="text-center py-4 bg-zinc-800/50 rounded-xl">
                  <p className="text-3xl font-bold text-blue-500">
                    {latestMeasurement.bodyFat.toFixed(1)}%
                  </p>
                  <p className="text-sm text-zinc-400 mt-1">Gordura Corporal</p>
                  <p className="text-xs text-zinc-500">
                    {((latestMeasurement.weight * latestMeasurement.bodyFat) / 100).toFixed(1)} kg
                  </p>
                </div>
              )}
              {latestMeasurement.leanMass && (
                <div className="text-center py-4 bg-zinc-800/50 rounded-xl">
                  <p className="text-3xl font-bold text-green-500">
                    {latestMeasurement.leanMass.toFixed(1)}%
                  </p>
                  <p className="text-sm text-zinc-400 mt-1">Massa Magra</p>
                  <p className="text-xs text-zinc-500">
                    {((latestMeasurement.weight * latestMeasurement.leanMass) / 100).toFixed(1)} kg
                  </p>
                </div>
              )}
              {latestMeasurement.waist && latestMeasurement.hips && (
                <div className="text-center py-4 bg-zinc-800/50 rounded-xl">
                  <p className="text-3xl font-bold text-yellow-500">
                    {(latestMeasurement.waist / latestMeasurement.hips).toFixed(2)}
                  </p>
                  <p className="text-sm text-zinc-400 mt-1">Relação Cintura/Quadril</p>
                  <p className="text-xs text-zinc-500">
                    {(latestMeasurement.waist / latestMeasurement.hips) < 0.85
                      ? 'Baixo risco'
                      : 'Risco moderado'}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
