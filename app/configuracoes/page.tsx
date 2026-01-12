'use client';

import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { 
  Settings as SettingsIcon, 
  Moon, 
  Sun, 
  Bell, 
  Volume2, 
  VolumeX,
  Timer,
  Droplets,
  Download,
  Upload,
  Trash2,
  Save
} from 'lucide-react';

export default function ConfiguracoesPage() {
  const [mounted, setMounted] = useState(false);
  const [saved, setSaved] = useState(false);
  
  const { userProfile, setUserProfile } = useStore();
  
  const [formData, setFormData] = useState({
    defaultRestTime: userProfile?.defaultRestTime || 60,
    soundEnabled: userProfile?.soundEnabled ?? true,
    notificationsEnabled: userProfile?.notificationsEnabled ?? true,
    theme: userProfile?.theme || 'dark',
    dailyWaterGoal: userProfile?.dailyWaterGoal || 2500,
  });

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (userProfile) {
      const timer = setTimeout(() => {
        setFormData({
          defaultRestTime: userProfile.defaultRestTime || 60,
          soundEnabled: userProfile.soundEnabled ?? true,
          notificationsEnabled: userProfile.notificationsEnabled ?? true,
          theme: userProfile.theme || 'dark',
          dailyWaterGoal: userProfile.dailyWaterGoal || 2500,
        });
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [userProfile]);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-green-500"></div>
      </div>
    );
  }

  const handleSave = () => {
    if (userProfile) {
      setUserProfile({
        ...userProfile,
        ...formData,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const handleExportData = () => {
    const data = localStorage.getItem('my-gym-storage');
    if (data) {
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `my-gym-backup-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = e.target?.result as string;
          JSON.parse(data); // Validate JSON
          if (confirm('Isso irá substituir todos os seus dados atuais. Deseja continuar?')) {
            localStorage.setItem('my-gym-storage', data);
            window.location.reload();
          }
        } catch {
          alert('Arquivo inválido. Por favor, selecione um arquivo de backup válido.');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleClearData = () => {
    if (confirm('Tem certeza que deseja apagar TODOS os seus dados? Esta ação não pode ser desfeita.')) {
      if (confirm('ÚLTIMA CONFIRMAÇÃO: Todos os treinos, medidas e configurações serão perdidos. Continuar?')) {
        localStorage.removeItem('my-gym-storage');
        window.location.reload();
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Configurações</h1>
          <p className="text-zinc-400">Personalize seu aplicativo</p>
        </div>
        <Button onClick={handleSave} className="flex items-center gap-2">
          <Save className="h-4 w-4" />
          {saved ? 'Salvo!' : 'Salvar'}
        </Button>
      </div>

      {/* Aparência */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Moon className="h-5 w-5 text-purple-400" />
            Aparência
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-3">
              Tema
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: 'light', label: 'Claro', icon: Sun },
                { value: 'dark', label: 'Escuro', icon: Moon },
                { value: 'system', label: 'Sistema', icon: SettingsIcon },
              ].map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => setFormData({ ...formData, theme: value as 'light' | 'dark' | 'system' })}
                  className={`p-4 rounded-lg border flex flex-col items-center gap-2 transition-all ${
                    formData.theme === value
                      ? 'bg-green-500/20 border-green-500 text-green-400'
                      : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:border-zinc-600'
                  }`}
                >
                  <Icon className="h-6 w-6" />
                  <span className="text-sm">{label}</span>
                </button>
              ))}
            </div>
            <p className="text-xs text-zinc-500 mt-2">
              Nota: O tema claro será implementado em uma atualização futura
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Treino */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Timer className="h-5 w-5 text-blue-400" />
            Treino
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              Tempo de descanso padrão (segundos)
            </label>
            <Input
              type="number"
              value={formData.defaultRestTime}
              onChange={(e) => setFormData({ ...formData, defaultRestTime: parseInt(e.target.value) || 60 })}
              min={10}
              max={300}
            />
            <p className="text-xs text-zinc-500 mt-1">
              Tempo padrão entre séries (10-300 segundos)
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Hidratação */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Droplets className="h-5 w-5 text-cyan-400" />
            Hidratação
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              Meta diária de água (ml)
            </label>
            <Input
              type="number"
              value={formData.dailyWaterGoal}
              onChange={(e) => setFormData({ ...formData, dailyWaterGoal: parseInt(e.target.value) || 2500 })}
              min={500}
              max={5000}
              step={100}
            />
            <p className="text-xs text-zinc-500 mt-1">
              Recomendado: 2000-3000ml por dia
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Notificações e Sons */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-yellow-400" />
            Notificações e Sons
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="h-5 w-5 text-zinc-400" />
              <div>
                <p className="text-white">Notificações</p>
                <p className="text-sm text-zinc-500">Lembretes de treino e água</p>
              </div>
            </div>
            <button
              onClick={() => setFormData({ ...formData, notificationsEnabled: !formData.notificationsEnabled })}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                formData.notificationsEnabled ? 'bg-green-500' : 'bg-zinc-700'
              }`}
              aria-label={formData.notificationsEnabled ? 'Desativar notificações' : 'Ativar notificações'}
            >
              <div
                className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                  formData.notificationsEnabled ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {formData.soundEnabled ? (
                <Volume2 className="h-5 w-5 text-zinc-400" />
              ) : (
                <VolumeX className="h-5 w-5 text-zinc-400" />
              )}
              <div>
                <p className="text-white">Sons</p>
                <p className="text-sm text-zinc-500">Efeitos sonoros e alertas</p>
              </div>
            </div>
            <button
              onClick={() => setFormData({ ...formData, soundEnabled: !formData.soundEnabled })}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                formData.soundEnabled ? 'bg-green-500' : 'bg-zinc-700'
              }`}
              aria-label={formData.soundEnabled ? 'Desativar sons' : 'Ativar sons'}
            >
              <div
                className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                  formData.soundEnabled ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Dados */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5 text-green-400" />
            Dados
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="secondary"
              onClick={handleExportData}
              className="flex items-center justify-center gap-2"
            >
              <Download className="h-4 w-4" />
              Exportar Dados
            </Button>
            
            <label className="cursor-pointer">
              <div className="flex items-center justify-center gap-2 px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-300 hover:bg-zinc-700 transition-colors">
                <Upload className="h-4 w-4" />
                Importar Dados
              </div>
              <input
                type="file"
                accept=".json"
                onChange={handleImportData}
                className="hidden"
                aria-label="Importar arquivo de backup"
              />
            </label>
          </div>

          <div className="pt-4 border-t border-zinc-800">
            <Button
              variant="ghost"
              onClick={handleClearData}
              className="w-full text-red-400 hover:text-red-300 hover:bg-red-500/10"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Apagar Todos os Dados
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Sobre */}
      <Card>
        <CardContent className="p-4 text-center">
          <p className="text-zinc-400 text-sm">MyGym v1.0.0</p>
          <p className="text-zinc-500 text-xs mt-1">
            Feito com ❤️ para ajudar você a alcançar seus objetivos
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
