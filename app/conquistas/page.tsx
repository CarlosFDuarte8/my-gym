'use client';

import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { ACHIEVEMENTS } from '../types';
import { Trophy, Lock, Star, Flame, Dumbbell, Ruler, Camera, Zap } from 'lucide-react';

export default function ConquistasPage() {
  const [mounted, setMounted] = useState(false);
  const { userAchievements, checkAndUnlockAchievements } = useStore();

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (mounted) {
      checkAndUnlockAchievements();
    }
  }, [mounted, checkAndUnlockAchievements]);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-green-500"></div>
      </div>
    );
  }

  const { unlockedIds, stats } = userAchievements;
  const unlockedCount = unlockedIds.length;
  const totalCount = ACHIEVEMENTS.length;
  const progressPercentage = (unlockedCount / totalCount) * 100;

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'workout': return <Dumbbell className="h-5 w-5" />;
      case 'consistency': return <Flame className="h-5 w-5" />;
      case 'strength': return <Zap className="h-5 w-5" />;
      case 'measurement': return <Ruler className="h-5 w-5" />;
      case 'special': return <Camera className="h-5 w-5" />;
      default: return <Star className="h-5 w-5" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'workout': return 'text-blue-400 bg-blue-500/20';
      case 'consistency': return 'text-orange-400 bg-orange-500/20';
      case 'strength': return 'text-purple-400 bg-purple-500/20';
      case 'measurement': return 'text-cyan-400 bg-cyan-500/20';
      case 'special': return 'text-pink-400 bg-pink-500/20';
      default: return 'text-zinc-400 bg-zinc-500/20';
    }
  };

  const groupedAchievements = {
    workout: ACHIEVEMENTS.filter(a => a.category === 'workout'),
    consistency: ACHIEVEMENTS.filter(a => a.category === 'consistency'),
    strength: ACHIEVEMENTS.filter(a => a.category === 'strength'),
    measurement: ACHIEVEMENTS.filter(a => a.category === 'measurement'),
    special: ACHIEVEMENTS.filter(a => a.category === 'special'),
  };

  const categoryNames: Record<string, string> = {
    workout: 'Treinos',
    consistency: 'Consistência',
    strength: 'Força',
    measurement: 'Medidas',
    special: 'Especiais',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Conquistas</h1>
        <p className="text-zinc-400">Acompanhe suas conquistas e metas</p>
      </div>

      {/* Resumo */}
      <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-yellow-500/30 rounded-full">
              <Trophy className="h-8 w-8 text-yellow-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white">{unlockedCount} de {totalCount}</h3>
              <p className="text-yellow-200/70">conquistas desbloqueadas</p>
              <div className="mt-2 h-2 bg-zinc-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-yellow-500 rounded-full transition-all"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Estatísticas */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-white">{stats.totalWorkouts}</p>
            <p className="text-sm text-zinc-400">Treinos completos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-white">{stats.currentStreak}</p>
            <p className="text-sm text-zinc-400">Sequência atual</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-white">{stats.longestStreak}</p>
            <p className="text-sm text-zinc-400">Maior sequência</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-white">{Math.round(stats.totalVolume / 1000)}k</p>
            <p className="text-sm text-zinc-400">Volume total (kg)</p>
          </CardContent>
        </Card>
      </div>

      {/* Conquistas por categoria */}
      {Object.entries(groupedAchievements).map(([category, achievements]) => {
        const unlockedInCategory = achievements.filter(a => unlockedIds.includes(a.id)).length;
        
        return (
          <Card key={category}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`p-2 rounded-lg ${getCategoryColor(category)}`}>
                    {getCategoryIcon(category)}
                  </div>
                  <CardTitle>{categoryNames[category]}</CardTitle>
                </div>
                <span className="text-sm text-zinc-400">
                  {unlockedInCategory}/{achievements.length}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {achievements.map((achievement) => {
                  const isUnlocked = unlockedIds.includes(achievement.id);
                  
                  return (
                    <div
                      key={achievement.id}
                      className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                        isUnlocked
                          ? 'bg-zinc-800 border-green-500/50'
                          : 'bg-zinc-900/50 border-zinc-800 opacity-60'
                      }`}
                    >
                      <div className={`text-3xl ${isUnlocked ? '' : 'grayscale opacity-50'}`}>
                        {achievement.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className={`font-medium truncate ${isUnlocked ? 'text-white' : 'text-zinc-500'}`}>
                            {achievement.name}
                          </h4>
                          {!isUnlocked && <Lock className="h-3 w-3 text-zinc-500 flex-shrink-0" />}
                        </div>
                        <p className={`text-sm truncate ${isUnlocked ? 'text-zinc-400' : 'text-zinc-600'}`}>
                          {achievement.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
