'use client';

import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Card, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Tabs, TabPanel } from '../components/ui/Tabs';
import {
  WeightProgressChart,
  ProgressLineChart,
  WorkoutVolumeChart,
  BodyCompositionChart,
} from '../components/charts/Charts';
import {
  TrendingUp,
  TrendingDown,
  Dumbbell,
  Target,
  Activity,
  Scale,
  BarChart2,
} from 'lucide-react';
import { format, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function ProgressoPage() {
  const { bodyMeasurements, workoutSessions } = useStore();
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');

  // Calcular dados de progresso
  const sortedMeasurements = [...bodyMeasurements].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const latestMeasurement = sortedMeasurements[sortedMeasurements.length - 1];
  const previousMeasurement = sortedMeasurements[sortedMeasurements.length - 2];

  // Variação de peso
  const weightChange = latestMeasurement && previousMeasurement
    ? latestMeasurement.weight - previousMeasurement.weight
    : 0;

  // Dados para gráficos
  const weightData = sortedMeasurements.slice(-12).map((m) => ({
    date: format(new Date(m.date), 'dd/MM'),
    weight: m.weight,
  }));

  // Estatísticas de treino
  const today = new Date();
  const lastMonthStart = subMonths(today, 1);
  const lastMonthSessions = workoutSessions.filter(
    (s) => new Date(s.date) >= lastMonthStart && s.completed
  );

  // Volume semanal (simulado)
  const weeklyVolumeData = [
    { day: 'Seg', volume: 4500 },
    { day: 'Ter', volume: 5200 },
    { day: 'Qua', volume: 4800 },
    { day: 'Qui', volume: 5100 },
    { day: 'Sex', volume: 3500 },
    { day: 'Sáb', volume: 0 },
    { day: 'Dom', volume: 0 },
  ];

  // Dados de evolução de medidas
  const measurementTrendData = sortedMeasurements.slice(-6).map((m) => ({
    date: format(new Date(m.date), 'dd/MM'),
    chest: m.chest || 0,
    waist: m.waist || 0,
    hips: m.hips || 0,
    rightArm: m.rightArm || 0,
  }));

  const tabs = [
    { id: 'overview', label: 'Visão Geral', icon: <BarChart2 className="w-4 h-4" /> },
    { id: 'weight', label: 'Peso', icon: <Scale className="w-4 h-4" /> },
    { id: 'measurements', label: 'Medidas', icon: <Target className="w-4 h-4" /> },
    { id: 'workouts', label: 'Treinos', icon: <Dumbbell className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Progresso</h1>
          <p className="text-zinc-400 mt-1">Acompanhe sua evolução</p>
        </div>
        <div className="flex gap-2">
          {(['week', 'month', 'year'] as const).map((p) => (
            <Button
              key={p}
              variant={period === p ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setPeriod(p)}
            >
              {p === 'week' ? '7 dias' : p === 'month' ? '30 dias' : '1 ano'}
            </Button>
          ))}
        </div>
      </div>

      <Tabs tabs={tabs} defaultTab="overview">
        <TabPanel id="overview" activeTab="overview">
          {/* Cards de resumo */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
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
                  {weightChange !== 0 && (
                    <p
                      className={`text-xs flex items-center gap-1 ${
                        weightChange < 0 ? 'text-green-500' : 'text-yellow-500'
                      }`}
                    >
                      {weightChange < 0 ? (
                        <TrendingDown className="w-3 h-3" />
                      ) : (
                        <TrendingUp className="w-3 h-3" />
                      )}
                      {Math.abs(weightChange).toFixed(1)} kg
                    </p>
                  )}
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-green-500/20 rounded-xl">
                  <Dumbbell className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <p className="text-xs text-zinc-400">Treinos (30d)</p>
                  <p className="text-xl font-bold">{lastMonthSessions.length}</p>
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-purple-500/20 rounded-xl">
                  <Target className="w-5 h-5 text-purple-500" />
                </div>
                <div>
                  <p className="text-xs text-zinc-400">% Gordura</p>
                  <p className="text-xl font-bold">
                    {latestMeasurement?.bodyFat?.toFixed(1) || '--'}%
                  </p>
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-yellow-500/20 rounded-xl">
                  <Activity className="w-5 h-5 text-yellow-500" />
                </div>
                <div>
                  <p className="text-xs text-zinc-400">Massa Magra</p>
                  <p className="text-xl font-bold">
                    {latestMeasurement?.leanMass?.toFixed(1) || '--'}%
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Gráficos principais */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardTitle className="mb-4">Evolução do Peso</CardTitle>
              <CardContent>
                {weightData.length > 1 ? (
                  <WeightProgressChart data={weightData} height={250} />
                ) : (
                  <div className="h-[250px] flex items-center justify-center text-zinc-500">
                    Adicione mais medidas para ver o gráfico
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardTitle className="mb-4">Composição Corporal</CardTitle>
              <CardContent>
                {latestMeasurement?.bodyFat && latestMeasurement?.leanMass ? (
                  <div className="flex flex-col items-center">
                    <BodyCompositionChart
                      fatMass={latestMeasurement.bodyFat}
                      leanMass={latestMeasurement.leanMass}
                      height={200}
                    />
                    <div className="flex gap-6 mt-4">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-green-500" />
                        <span className="text-sm">
                          Massa Magra: {latestMeasurement.leanMass.toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-blue-500" />
                        <span className="text-sm">
                          Gordura: {latestMeasurement.bodyFat.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-[250px] flex items-center justify-center text-zinc-500">
                    Adicione dados de composição corporal
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Volume de treino */}
          <Card className="mt-6">
            <CardTitle className="mb-4">Volume Semanal de Treino</CardTitle>
            <CardContent>
              <WorkoutVolumeChart data={weeklyVolumeData} height={200} />
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel id="weight" activeTab="overview">
          <Card>
            <CardTitle className="mb-4">Histórico de Peso</CardTitle>
            <CardContent>
              {weightData.length > 0 ? (
                <>
                  <WeightProgressChart data={weightData} height={300} />
                  <div className="mt-6 space-y-2">
                    {sortedMeasurements.slice(-10).reverse().map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between py-2 px-3 bg-zinc-800/50 rounded-lg"
                      >
                        <span className="text-zinc-400">
                          {format(new Date(m.date), "dd 'de' MMMM, yyyy", {
                            locale: ptBR,
                          })}
                        </span>
                        <span className="font-semibold">{m.weight} kg</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-zinc-500">
                  Nenhum registro de peso encontrado
                </div>
              )}
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel id="measurements" activeTab="overview">
          <Card>
            <CardTitle className="mb-4">Evolução das Medidas</CardTitle>
            <CardContent>
              {measurementTrendData.length > 1 ? (
                <ProgressLineChart
                  data={measurementTrendData}
                  height={300}
                  lines={[
                    { dataKey: 'chest', color: '#22c55e', name: 'Peitoral' },
                    { dataKey: 'waist', color: '#3b82f6', name: 'Cintura' },
                    { dataKey: 'rightArm', color: '#f59e0b', name: 'Braço D.' },
                  ]}
                />
              ) : (
                <div className="h-[300px] flex items-center justify-center text-zinc-500">
                  Adicione mais medidas para ver o gráfico
                </div>
              )}
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel id="workouts" activeTab="overview">
          <Card>
            <CardTitle className="mb-4">Histórico de Treinos</CardTitle>
            <CardContent>
              {workoutSessions.length > 0 ? (
                <div className="space-y-3">
                  {workoutSessions
                    .filter((s) => s.completed)
                    .slice(-10)
                    .reverse()
                    .map((session) => (
                      <div
                        key={session.id}
                        className="flex items-center justify-between py-3 px-4 bg-zinc-800/50 rounded-xl"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center">
                            <Dumbbell className="w-5 h-5 text-green-500" />
                          </div>
                          <div>
                            <p className="font-medium">
                              {format(new Date(session.date), "EEEE", {
                                locale: ptBR,
                              })}
                            </p>
                            <p className="text-sm text-zinc-400">
                              {session.exercises.length} exercícios
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-zinc-400">
                            {format(new Date(session.date), "dd/MM/yyyy")}
                          </p>
                          {session.duration && (
                            <p className="text-xs text-zinc-500">
                              {session.duration} min
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="py-12 text-center text-zinc-500">
                  Nenhum treino registrado ainda
                </div>
              )}
            </CardContent>
          </Card>
        </TabPanel>
      </Tabs>
    </div>
  );
}
