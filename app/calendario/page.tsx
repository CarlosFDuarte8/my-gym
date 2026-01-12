'use client';

import { useState, useEffect, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ChevronLeft, ChevronRight, Check, X, Calendar as CalendarIcon } from 'lucide-react';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameDay, 
  addMonths, 
  subMonths,
  getDay,
  startOfWeek,
  endOfWeek
} from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function CalendarioPage() {
  const [mounted, setMounted] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  
  const { workoutSessions, workoutPlans, activeWorkoutPlanId } = useStore();

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  const activePlan = workoutPlans.find(p => p.id === activeWorkoutPlanId);

  // Calcular dias do mês com padding para semanas completas
  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
    
    return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  }, [currentMonth]);

  // Sessões por data
  const sessionsByDate = useMemo(() => {
    const map = new Map<string, typeof workoutSessions>();
    workoutSessions.forEach(session => {
      const dateKey = format(new Date(session.date), 'yyyy-MM-dd');
      if (!map.has(dateKey)) {
        map.set(dateKey, []);
      }
      map.get(dateKey)!.push(session);
    });
    return map;
  }, [workoutSessions]);

  // Sessão selecionada
  const selectedSession = selectedDate 
    ? sessionsByDate.get(format(selectedDate, 'yyyy-MM-dd'))?.[0]
    : null;

  // Estatísticas do mês
  const monthStats = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    
    const sessionsInMonth = workoutSessions.filter(s => {
      const date = new Date(s.date);
      return date >= monthStart && date <= monthEnd;
    });
    
    const completedCount = sessionsInMonth.filter(s => s.completed).length;
    const totalVolume = sessionsInMonth.reduce((sum, s) => sum + (s.totalVolume || 0), 0);
    
    return {
      total: sessionsInMonth.length,
      completed: completedCount,
      volume: totalVolume,
    };
  }, [currentMonth, workoutSessions]);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-green-500"></div>
      </div>
    );
  }

  const weekDays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

  const getDayStatus = (date: Date) => {
    const dateKey = format(date, 'yyyy-MM-dd');
    const sessions = sessionsByDate.get(dateKey);
    
    if (!sessions || sessions.length === 0) {
      // Verificar se era dia de treino
      if (activePlan) {
        const dayOfWeek = getDay(date);
        const workoutDay = activePlan.days.find(d => d.dayOfWeek === dayOfWeek);
        if (workoutDay && !workoutDay.isRestDay && date < new Date()) {
          return 'missed'; // Dia de treino não realizado
        }
      }
      return 'empty';
    }
    
    const hasCompleted = sessions.some(s => s.completed);
    return hasCompleted ? 'completed' : 'partial';
  };

  const getDayClass = (status: string, isCurrentMonth: boolean, isToday: boolean) => {
    let base = 'w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all ';
    
    if (!isCurrentMonth) {
      base += 'text-zinc-600 ';
    } else {
      switch (status) {
        case 'completed':
          base += 'bg-green-500 text-white ';
          break;
        case 'partial':
          base += 'bg-yellow-500 text-white ';
          break;
        case 'missed':
          base += 'bg-red-500/30 text-red-400 ';
          break;
        default:
          base += 'text-zinc-300 hover:bg-zinc-700 ';
      }
    }
    
    if (isToday) {
      base += 'ring-2 ring-white ring-offset-2 ring-offset-zinc-900 ';
    }
    
    return base;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Calendário</h1>
        <p className="text-zinc-400">Visualize seu histórico de treinos</p>
      </div>

      {/* Estatísticas do mês */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-green-400">{monthStats.completed}</p>
            <p className="text-xs text-zinc-400">Treinos realizados</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-white">{monthStats.total}</p>
            <p className="text-xs text-zinc-400">Total de sessões</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-blue-400">{Math.round(monthStats.volume / 1000)}k</p>
            <p className="text-xs text-zinc-400">Volume (kg)</p>
          </CardContent>
        </Card>
      </div>

      {/* Calendário */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5 text-green-500" />
              {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Dias da semana */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekDays.map(day => (
              <div key={day} className="text-center text-xs text-zinc-500 font-medium py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Dias do calendário */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, index) => {
              const isCurrentMonth = day.getMonth() === currentMonth.getMonth();
              const isToday = isSameDay(day, new Date());
              const status = getDayStatus(day);
              const isSelected = selectedDate && isSameDay(day, selectedDate);
              
              return (
                <button
                  key={index}
                  onClick={() => setSelectedDate(day)}
                  className={`${getDayClass(status, isCurrentMonth, isToday)} ${isSelected ? 'ring-2 ring-green-500' : ''}`}
                >
                  {format(day, 'd')}
                </button>
              );
            })}
          </div>

          {/* Legenda */}
          <div className="flex items-center justify-center gap-4 mt-4 pt-4 border-t border-zinc-800">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-xs text-zinc-400">Completo</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <span className="text-xs text-zinc-400">Parcial</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-red-500/30"></div>
              <span className="text-xs text-zinc-400">Perdido</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detalhes do dia selecionado */}
      {selectedDate && (
        <Card>
          <CardHeader>
            <CardTitle>
              {format(selectedDate, "EEEE, d 'de' MMMM", { locale: ptBR })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedSession ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Status</span>
                  <span className={`flex items-center gap-1 ${selectedSession.completed ? 'text-green-400' : 'text-yellow-400'}`}>
                    {selectedSession.completed ? (
                      <>
                        <Check className="h-4 w-4" /> Completo
                      </>
                    ) : (
                      <>
                        <X className="h-4 w-4" /> Incompleto
                      </>
                    )}
                  </span>
                </div>
                
                {selectedSession.duration && (
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Duração</span>
                    <span className="text-white">{selectedSession.duration} min</span>
                  </div>
                )}
                
                {selectedSession.totalVolume && (
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Volume total</span>
                    <span className="text-white">{Math.round(selectedSession.totalVolume)} kg</span>
                  </div>
                )}
                
                <div className="pt-4 border-t border-zinc-800">
                  <p className="text-sm text-zinc-400 mb-2">Exercícios:</p>
                  <div className="space-y-1">
                    {selectedSession.exercises.map((ex, i) => (
                      <div key={i} className="flex items-center justify-between text-sm">
                        <span className="text-white">{ex.exerciseName}</span>
                        <span className={ex.completed ? 'text-green-400' : 'text-zinc-500'}>
                          {ex.sets.filter(s => s.completed).length}/{ex.sets.length} séries
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-zinc-400">Nenhum treino registrado neste dia</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
