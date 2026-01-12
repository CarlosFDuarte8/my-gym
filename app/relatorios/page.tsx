'use client';

import { useState, useEffect, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/Tabs';
import { 
  BarChart2, 
  TrendingUp, 
  Dumbbell, 
  Clock, 
  Target,
  Download,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { 
  format, 
  startOfWeek, 
  endOfWeek, 
  startOfMonth, 
  endOfMonth,
  subWeeks,
  addWeeks,
  subMonths,
  addMonths,
  eachDayOfInterval,
  isSameDay
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function RelatoriosPage() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('semanal');
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const { workoutSessions, bodyMeasurements } = useStore();

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  // Dados semanais
  const weeklyData = useMemo(() => {
    const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
    const days = eachDayOfInterval({ start: weekStart, end: weekEnd });
    
    const sessionsInWeek = workoutSessions.filter(s => {
      const date = new Date(s.date);
      return date >= weekStart && date <= weekEnd;
    });
    
    const dailyData = days.map(day => {
      const daySessions = sessionsInWeek.filter(s => isSameDay(new Date(s.date), day));
      const volume = daySessions.reduce((sum, s) => sum + (s.totalVolume || 0), 0);
      
      return {
        day: format(day, 'EEE', { locale: ptBR }),
        treinos: daySessions.length,
        volume: Math.round(volume),
      };
    });
    
    const totalWorkouts = sessionsInWeek.filter(s => s.completed).length;
    const totalVolume = sessionsInWeek.reduce((sum, s) => sum + (s.totalVolume || 0), 0);
    const totalDuration = sessionsInWeek.reduce((sum, s) => sum + (s.duration || 0), 0);
    const avgDuration = totalWorkouts > 0 ? Math.round(totalDuration / totalWorkouts) : 0;
    
    return {
      period: `${format(weekStart, "d MMM", { locale: ptBR })} - ${format(weekEnd, "d MMM", { locale: ptBR })}`,
      dailyData,
      stats: {
        totalWorkouts,
        totalVolume: Math.round(totalVolume),
        avgDuration,
        totalDuration,
      },
    };
  }, [currentDate, workoutSessions]);

  // Dados mensais
  const monthlyData = useMemo(() => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    
    const sessionsInMonth = workoutSessions.filter(s => {
      const date = new Date(s.date);
      return date >= monthStart && date <= monthEnd;
    });
    
    // Dados por semana do mês
    const weeklyBreakdown = [];
    let weekStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    
    while (weekStart <= monthEnd) {
      const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
      const weekSessions = sessionsInMonth.filter(s => {
        const date = new Date(s.date);
        return date >= weekStart && date <= weekEnd;
      });
      
      weeklyBreakdown.push({
        semana: `Sem ${weeklyBreakdown.length + 1}`,
        treinos: weekSessions.filter(s => s.completed).length,
        volume: Math.round(weekSessions.reduce((sum, s) => sum + (s.totalVolume || 0), 0)),
      });
      
      weekStart = addWeeks(weekStart, 1);
    }
    
    const totalWorkouts = sessionsInMonth.filter(s => s.completed).length;
    const totalVolume = sessionsInMonth.reduce((sum, s) => sum + (s.totalVolume || 0), 0);
    const totalDuration = sessionsInMonth.reduce((sum, s) => sum + (s.duration || 0), 0);
    
    // Mudança de peso no mês
    const measurementsInMonth = bodyMeasurements.filter(m => {
      const date = new Date(m.date);
      return date >= monthStart && date <= monthEnd;
    }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    const weightChange = measurementsInMonth.length >= 2
      ? measurementsInMonth[measurementsInMonth.length - 1].weight - measurementsInMonth[0].weight
      : null;
    
    return {
      period: format(currentDate, 'MMMM yyyy', { locale: ptBR }),
      weeklyBreakdown,
      stats: {
        totalWorkouts,
        totalVolume: Math.round(totalVolume),
        totalHours: Math.round(totalDuration / 60),
        weightChange,
      },
    };
  }, [currentDate, workoutSessions, bodyMeasurements]);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-green-500"></div>
      </div>
    );
  }

  const navigatePeriod = (direction: 'prev' | 'next') => {
    if (activeTab === 'semanal') {
      setCurrentDate(prev => direction === 'prev' ? subWeeks(prev, 1) : addWeeks(prev, 1));
    } else {
      setCurrentDate(prev => direction === 'prev' ? subMonths(prev, 1) : addMonths(prev, 1));
    }
  };

  const exportReport = () => {
    const data = activeTab === 'semanal' ? weeklyData : monthlyData;
    const jsonData = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-${activeTab}-${format(currentDate, 'yyyy-MM-dd')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Relatórios</h1>
          <p className="text-zinc-400">Análise detalhada do seu progresso</p>
        </div>
        <Button variant="secondary" onClick={exportReport} className="flex items-center gap-2">
          <Download className="h-4 w-4" />
          Exportar
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="semanal">Semanal</TabsTrigger>
          <TabsTrigger value="mensal">Mensal</TabsTrigger>
        </TabsList>

        <TabsContent value="semanal" className="space-y-6 mt-6">
          {/* Navegação de período */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <Button variant="ghost" size="sm" onClick={() => navigatePeriod('prev')}>
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <div className="text-center">
                  <p className="text-lg font-medium text-white">{weeklyData.period}</p>
                  <p className="text-sm text-zinc-500">Relatório Semanal</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => navigatePeriod('next')}>
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Estatísticas */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-500/20 rounded-lg">
                    <Dumbbell className="h-5 w-5 text-green-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-white">{weeklyData.stats.totalWorkouts}</p>
                    <p className="text-xs text-zinc-400">Treinos</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/20 rounded-lg">
                    <TrendingUp className="h-5 w-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-white">{(weeklyData.stats.totalVolume / 1000).toFixed(1)}k</p>
                    <p className="text-xs text-zinc-400">Volume (kg)</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-500/20 rounded-lg">
                    <Clock className="h-5 w-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-white">{weeklyData.stats.avgDuration}</p>
                    <p className="text-xs text-zinc-400">Min/treino</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-500/20 rounded-lg">
                    <Target className="h-5 w-5 text-orange-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-white">{weeklyData.stats.totalDuration}</p>
                    <p className="text-xs text-zinc-400">Min total</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Gráfico de volume diário */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart2 className="h-5 w-5 text-green-500" />
                Volume por Dia
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData.dailyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                    <XAxis 
                      dataKey="day" 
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
                    <Bar 
                      dataKey="volume" 
                      fill="#22c55e" 
                      radius={[4, 4, 0, 0]}
                      name="Volume (kg)"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mensal" className="space-y-6 mt-6">
          {/* Navegação de período */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <Button variant="ghost" size="sm" onClick={() => navigatePeriod('prev')}>
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <div className="text-center">
                  <p className="text-lg font-medium text-white capitalize">{monthlyData.period}</p>
                  <p className="text-sm text-zinc-500">Relatório Mensal</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => navigatePeriod('next')}>
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Estatísticas */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-500/20 rounded-lg">
                    <Dumbbell className="h-5 w-5 text-green-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-white">{monthlyData.stats.totalWorkouts}</p>
                    <p className="text-xs text-zinc-400">Treinos</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/20 rounded-lg">
                    <TrendingUp className="h-5 w-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-white">{(monthlyData.stats.totalVolume / 1000).toFixed(1)}k</p>
                    <p className="text-xs text-zinc-400">Volume (kg)</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-500/20 rounded-lg">
                    <Clock className="h-5 w-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-white">{monthlyData.stats.totalHours}h</p>
                    <p className="text-xs text-zinc-400">Tempo total</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${
                    monthlyData.stats.weightChange === null
                      ? 'bg-zinc-500/20'
                      : monthlyData.stats.weightChange < 0
                      ? 'bg-green-500/20'
                      : 'bg-red-500/20'
                  }`}>
                    <Target className={`h-5 w-5 ${
                      monthlyData.stats.weightChange === null
                        ? 'text-zinc-400'
                        : monthlyData.stats.weightChange < 0
                        ? 'text-green-400'
                        : 'text-red-400'
                    }`} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-white">
                      {monthlyData.stats.weightChange !== null 
                        ? `${monthlyData.stats.weightChange > 0 ? '+' : ''}${monthlyData.stats.weightChange.toFixed(1)}`
                        : '-'}
                    </p>
                    <p className="text-xs text-zinc-400">Peso (kg)</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Gráfico de volume semanal */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart2 className="h-5 w-5 text-green-500" />
                Volume por Semana
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData.weeklyBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
                    <XAxis 
                      dataKey="semana" 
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
                    <Bar 
                      dataKey="volume" 
                      fill="#22c55e" 
                      radius={[4, 4, 0, 0]}
                      name="Volume (kg)"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Resumo */}
          <Card>
            <CardHeader>
              <CardTitle>Resumo do Mês</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {monthlyData.weeklyBreakdown.map((week, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-zinc-800 last:border-0">
                    <span className="text-zinc-300">{week.semana}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-zinc-400">{week.treinos} treinos</span>
                      <span className="text-sm text-green-400">{week.volume} kg</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
