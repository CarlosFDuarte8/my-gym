'use client';

import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Droplets, Plus, Minus, Target, TrendingUp } from 'lucide-react';
import { format, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const WATER_AMOUNTS = [100, 200, 250, 300, 500];

export default function AguaPage() {
  const [mounted, setMounted] = useState(false);
  const [selectedDate] = useState(new Date().toISOString().split('T')[0]);
  
  const { 
    dailyWater, 
    addWaterLog, 
    removeWaterLog, 
    userProfile 
  } = useStore();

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

  const todayWater = dailyWater.find(d => d.date === selectedDate);
  const goal = userProfile?.dailyWaterGoal || 2500;
  const current = todayWater?.total || 0;
  const percentage = Math.min((current / goal) * 100, 100);

  // Dados da semana
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });
  
  const weekData = weekDays.map(day => {
    const dateStr = format(day, 'yyyy-MM-dd');
    const dayData = dailyWater.find(d => d.date === dateStr);
    return {
      date: dateStr,
      dayName: format(day, 'EEE', { locale: ptBR }),
      total: dayData?.total || 0,
      goal,
      percentage: Math.min(((dayData?.total || 0) / goal) * 100, 100),
    };
  });

  // Média da semana
  const weekTotal = weekData.reduce((sum, d) => sum + d.total, 0);
  const weekAverage = Math.round(weekTotal / 7);

  const handleAddWater = (amount: number) => {
    addWaterLog(selectedDate, amount);
  };

  const handleRemoveLastLog = () => {
    if (todayWater && todayWater.logs.length > 0) {
      const lastLog = todayWater.logs[todayWater.logs.length - 1];
      removeWaterLog(selectedDate, lastLog.id);
    }
  };

  // Função para determinar a cor baseada na porcentagem
  const getProgressColor = (percent: number) => {
    if (percent >= 100) return 'bg-green-500';
    if (percent >= 75) return 'bg-blue-500';
    if (percent >= 50) return 'bg-yellow-500';
    return 'bg-zinc-600';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Hidratação</h1>
        <p className="text-zinc-400">Acompanhe seu consumo de água</p>
      </div>

      {/* Progresso do dia */}
      <Card className="overflow-hidden">
        <CardContent className="p-6">
          <div className="flex flex-col items-center">
            {/* Círculo de progresso */}
            <div className="relative w-48 h-48 mb-4">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="none"
                  className="text-zinc-700"
                />
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="none"
                  strokeDasharray={2 * Math.PI * 88}
                  strokeDashoffset={2 * Math.PI * 88 * (1 - percentage / 100)}
                  strokeLinecap="round"
                  className={percentage >= 100 ? 'text-green-500' : 'text-blue-500'}
                  style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <Droplets className="h-8 w-8 text-blue-400 mb-1" />
                <span className="text-3xl font-bold text-white">{current}</span>
                <span className="text-sm text-zinc-400">de {goal} ml</span>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-center gap-2 mb-4">
              {percentage >= 100 ? (
                <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm font-medium">
                  🎉 Meta atingida!
                </span>
              ) : (
                <span className="text-zinc-400">
                  Faltam <span className="text-white font-medium">{goal - current} ml</span>
                </span>
              )}
            </div>

            {/* Botões de adicionar água */}
            <div className="w-full space-y-3">
              <p className="text-sm text-zinc-400 text-center">Adicionar água:</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {WATER_AMOUNTS.map(amount => (
                  <Button
                    key={amount}
                    variant="secondary"
                    size="sm"
                    onClick={() => handleAddWater(amount)}
                    className="flex items-center gap-1"
                  >
                    <Plus className="h-4 w-4" />
                    {amount}ml
                  </Button>
                ))}
              </div>
              
              {todayWater && todayWater.logs.length > 0 && (
                <div className="flex justify-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveLastLog}
                    className="text-red-400 hover:text-red-300"
                  >
                    <Minus className="h-4 w-4 mr-1" />
                    Desfazer último
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Estatísticas */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Target className="h-5 w-5 text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-zinc-400">Meta diária</p>
                <p className="text-xl font-bold text-white">{goal} ml</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <TrendingUp className="h-5 w-5 text-green-400" />
              </div>
              <div>
                <p className="text-sm text-zinc-400">Média semanal</p>
                <p className="text-xl font-bold text-white">{weekAverage} ml</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gráfico da semana */}
      <Card>
        <CardHeader>
          <CardTitle>Esta semana</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end justify-between gap-2 h-32">
            {weekData.map((day, index) => {
              const isToday = day.date === new Date().toISOString().split('T')[0];
              const height = Math.max((day.total / goal) * 100, 5);
              
              return (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div 
                    className="w-full relative"
                    style={{ height: '100px' }}
                  >
                    <div 
                      className={`absolute bottom-0 w-full rounded-t transition-all ${getProgressColor(day.percentage)} ${isToday ? 'ring-2 ring-white' : ''}`}
                      style={{ height: `${height}%` }}
                    />
                  </div>
                  <span className={`text-xs mt-2 ${isToday ? 'text-white font-bold' : 'text-zinc-400'}`}>
                    {day.dayName}
                  </span>
                  <span className="text-xs text-zinc-500">
                    {day.total > 0 ? `${Math.round(day.total / 1000 * 10) / 10}L` : '-'}
                  </span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Registros de hoje */}
      {todayWater && todayWater.logs.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Registros de hoje</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {todayWater.logs.map((log) => (
                <div 
                  key={log.id} 
                  className="flex items-center justify-between py-2 border-b border-zinc-800 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <Droplets className="h-4 w-4 text-blue-400" />
                    <span className="text-white">{log.amount} ml</span>
                  </div>
                  <span className="text-sm text-zinc-400">{log.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
