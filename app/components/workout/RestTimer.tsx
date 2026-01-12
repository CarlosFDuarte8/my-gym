'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, RotateCcw, Plus, Minus, Volume2, VolumeX } from 'lucide-react';
import { Button } from '../ui/Button';
import { useStore } from '../../store/useStore';

interface RestTimerProps {
  defaultTime?: number;
  onComplete?: () => void;
  autoStart?: boolean;
}

export const RestTimer: React.FC<RestTimerProps> = ({
  defaultTime,
  onComplete,
  autoStart = false,
}) => {
  const { userProfile } = useStore();
  const initialTime = defaultTime || userProfile?.defaultRestTime || 60;
  
  const [timeLeft, setTimeLeft] = useState(initialTime);
  const [isRunning, setIsRunning] = useState(autoStart);
  const [totalTime, setTotalTime] = useState(initialTime);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Criar áudio para o alarme
  useEffect(() => {
    // Usar Web Audio API para criar um beep
    const audioContext = new (window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    audioRef.current = null; // Usamos Web Audio API em vez de HTMLAudioElement
    
    return () => {
      audioContext.close();
    };
  }, []);

  const playBeep = useCallback(() => {
    if (userProfile?.soundEnabled === false) return;
    
    try {
      const audioContext = new (window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
      
      // Segundo beep
      setTimeout(() => {
        const osc2 = audioContext.createOscillator();
        const gain2 = audioContext.createGain();
        osc2.connect(gain2);
        gain2.connect(audioContext.destination);
        osc2.frequency.value = 1000;
        osc2.type = 'sine';
        gain2.gain.setValueAtTime(0.3, audioContext.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        osc2.start(audioContext.currentTime);
        osc2.stop(audioContext.currentTime + 0.5);
      }, 200);
    } catch {
      console.log('Web Audio API not supported');
    }
  }, [userProfile?.soundEnabled]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      const timeout = setTimeout(() => {
        setIsRunning(false);
        playBeep();
        onComplete?.();
      }, 0);
      return () => clearTimeout(timeout);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft, onComplete, playBeep]);

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(totalTime);
  };

  const adjustTime = (seconds: number) => {
    const newTime = Math.max(10, Math.min(300, totalTime + seconds));
    setTotalTime(newTime);
    if (!isRunning) {
      setTimeLeft(newTime);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = (timeLeft / totalTime) * 100;
  const isComplete = timeLeft === 0;
  const isLow = timeLeft <= 5 && timeLeft > 0;

  return (
    <div className="bg-zinc-800 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-zinc-400">Descanso</span>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => adjustTime(-15)}
            className="p-1 h-6 w-6"
            disabled={isRunning}
          >
            <Minus className="h-3 w-3" />
          </Button>
          <span className="text-xs text-zinc-500 min-w-[40px] text-center">
            {formatTime(totalTime)}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => adjustTime(15)}
            className="p-1 h-6 w-6"
            disabled={isRunning}
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {/* Barra de progresso circular */}
      <div className="flex items-center justify-center mb-3">
        <div className="relative w-24 h-24">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="48"
              cy="48"
              r="44"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              className="text-zinc-700"
            />
            <circle
              cx="48"
              cy="48"
              r="44"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              strokeDasharray={2 * Math.PI * 44}
              strokeDashoffset={2 * Math.PI * 44 * (1 - progress / 100)}
              strokeLinecap="round"
              className={`transition-all duration-1000 ${
                isComplete
                  ? 'text-green-500'
                  : isLow
                  ? 'text-red-500 animate-pulse'
                  : 'text-blue-500'
              }`}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span
              className={`text-2xl font-bold ${
                isComplete
                  ? 'text-green-400'
                  : isLow
                  ? 'text-red-400'
                  : 'text-white'
              }`}
            >
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>
      </div>

      {/* Controles */}
      <div className="flex items-center justify-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={resetTimer}
          className="p-2"
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
        <Button
          onClick={toggleTimer}
          className={`px-6 ${isComplete ? 'bg-green-600 hover:bg-green-700' : ''}`}
        >
          {isRunning ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4" />
          )}
        </Button>
        <div className="p-2 text-zinc-500">
          {userProfile?.soundEnabled ? (
            <Volume2 className="h-4 w-4" />
          ) : (
            <VolumeX className="h-4 w-4" />
          )}
        </div>
      </div>

      {isComplete && (
        <p className="text-center text-sm text-green-400 mt-2 animate-pulse">
          Hora de continuar! 💪
        </p>
      )}
    </div>
  );
};

export default RestTimer;
