'use client';

import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Search, TrendingUp, Dumbbell, Calendar, Award } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function HistoricoPage() {
  const [mounted, setMounted] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedExercise, setSelectedExercise] = useState<string | null>(null);
  
  const { exerciseHistory, workoutPlans, activeWorkoutPlanId } = useStore();

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-green-500"></div>
      </div>
    );
  }

  // Obter lista de exercícios do plano ativo e do histórico
  const activePlan = workoutPlans.find(p => p.id === activeWorkoutPlanId);
  const planExercises = activePlan?.days.flatMap(d => d.exercises.map(e => e.name)) || [];
  const historyExercises = exerciseHistory.map(h => h.exerciseName);
  const allExercises = [...new Set([...planExercises, ...historyExercises])].sort();

  const filteredExercises = allExercises.filter(name =>
    name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedHistory = selectedExercise 
    ? exerciseHistory.find(h => h.exerciseName.toLowerCase() === selectedExercise.toLowerCase())
    : null;

  // Dados para o gráfico
  const chartData = selectedHistory?.records.map(r => ({
    date: format(new Date(r.date), 'dd/MM', { locale: ptBR }),
    peso: r.maxWeight,
    volume: r.totalVolume,
  })) || [];

  // Estatísticas do exercício selecionado
  const stats = selectedHistory ? {
    maxWeight: Math.max(...selectedHistory.records.map(r => r.maxWeight)),
    maxReps: Math.max(...selectedHistory.records.map(r => r.maxReps)),
    totalVolume: selectedHistory.records.reduce((sum, r) => sum + r.totalVolume, 0),
    totalSessions: selectedHistory.records.length,
    lastRecord: selectedHistory.records[selectedHistory.records.length - 1],
  } : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Histórico de Exercícios</h1>
        <p className="text-zinc-400">Acompanhe sua evolução em cada exercício</p>
      </div>

      {/* Busca */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-zinc-400" />
        <Input
          placeholder="Buscar exercício..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lista de exercícios */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Dumbbell className="h-5 w-5 text-green-500" />
              Exercícios ({filteredExercises.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1 max-h-[400px] overflow-y-auto">
              {filteredExercises.length > 0 ? (
                filteredExercises.map((name) => {
                  const hasHistory = historyExercises.some(
                    h => h.toLowerCase() === name.toLowerCase()
                  );
                  const isSelected = selectedExercise?.toLowerCase() === name.toLowerCase();

                  return (
                    <button
                      key={name}
                      onClick={() => setSelectedExercise(name)}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-all flex items-center justify-between ${
                        isSelected
                          ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                          : 'hover:bg-zinc-800 text-zinc-300'
                      }`}
                    >
                      <span className="truncate">{name}</span>
                      {hasHistory && (
                        <span className="text-xs px-2 py-0.5 bg-zinc-700 rounded text-zinc-400">
                          {exerciseHistory.find(h => h.exerciseName.toLowerCase() === name.toLowerCase())?.records.length || 0}
                        </span>
                      )}
                    </button>
                  );
                })
              ) : (
                <p className="text-zinc-500 text-center py-4">Nenhum exercício encontrado</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Detalhes do exercício */}
        <div className="lg:col-span-2 space-y-6">
          {selectedExercise ? (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>{selectedExercise}</CardTitle>
                </CardHeader>
                <CardContent>
                  {stats ? (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="text-center p-3 bg-zinc-800 rounded-lg">
                        <Award className="h-5 w-5 text-yellow-400 mx-auto mb-1" />
                        <p className="text-lg font-bold text-white">{stats.maxWeight} kg</p>
                        <p className="text-xs text-zinc-400">Peso máximo</p>
                      </div>
                      <div className="text-center p-3 bg-zinc-800 rounded-lg">
                        <TrendingUp className="h-5 w-5 text-green-400 mx-auto mb-1" />
                        <p className="text-lg font-bold text-white">{stats.maxReps}</p>
                        <p className="text-xs text-zinc-400">Reps máximas</p>
                      </div>
                      <div className="text-center p-3 bg-zinc-800 rounded-lg">
                        <Dumbbell className="h-5 w-5 text-blue-400 mx-auto mb-1" />
                        <p className="text-lg font-bold text-white">{Math.round(stats.totalVolume)}</p>
                        <p className="text-xs text-zinc-400">Volume total (kg)</p>
                      </div>
                      <div className="text-center p-3 bg-zinc-800 rounded-lg">
                        <Calendar className="h-5 w-5 text-purple-400 mx-auto mb-1" />
                        <p className="text-lg font-bold text-white">{stats.totalSessions}</p>
                        <p className="text-xs text-zinc-400">Sessões</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-zinc-400 text-center py-4">
                      Nenhum histórico registrado para este exercício
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Gráfico de progressão */}
              {chartData.length > 1 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-green-500" />
                      Progressão de Carga
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                          <XAxis 
                            dataKey="date" 
                            stroke="#71717a"
                            tick={{ fill: '#a1a1aa', fontSize: 12 }}
                          />
                          <YAxis 
                            stroke="#71717a"
                            tick={{ fill: '#a1a1aa', fontSize: 12 }}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#18181b',
                              border: '1px solid #3f3f46',
                              borderRadius: '8px',
                            }}
                            labelStyle={{ color: '#fff' }}
                          />
                          <Line
                            type="monotone"
                            dataKey="peso"
                            stroke="#22c55e"
                            strokeWidth={2}
                            dot={{ fill: '#22c55e', strokeWidth: 2 }}
                            name="Peso (kg)"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Últimos registros */}
              {selectedHistory && selectedHistory.records.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Últimos Registros</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 max-h-[300px] overflow-y-auto">
                      {[...selectedHistory.records].reverse().slice(0, 10).map((record, i) => (
                        <div 
                          key={i}
                          className="flex items-center justify-between p-3 bg-zinc-800 rounded-lg"
                        >
                          <div>
                            <p className="text-white font-medium">
                              {format(new Date(record.date), "d 'de' MMM", { locale: ptBR })}
                            </p>
                            <p className="text-sm text-zinc-400">
                              {record.sets.length} séries
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-green-400 font-bold">{record.maxWeight} kg</p>
                            <p className="text-sm text-zinc-400">
                              Volume: {Math.round(record.totalVolume)} kg
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          ) : (
            <Card>
              <CardContent className="py-12">
                <div className="text-center">
                  <Dumbbell className="h-12 w-12 text-zinc-600 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-white mb-2">Selecione um exercício</h3>
                  <p className="text-zinc-400">
                    Escolha um exercício da lista para ver seu histórico e evolução
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
