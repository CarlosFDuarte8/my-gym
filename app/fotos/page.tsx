'use client';

import { useState, useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Camera, Plus, Trash2, Calendar, User } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { ProgressPhoto } from '../types';

export default function FotosPage() {
  const [mounted, setMounted] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<ProgressPhoto | null>(null);
  const [photoType, setPhotoType] = useState<'front' | 'side' | 'back'>('front');
  const [notes, setNotes] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { progressPhotos, addProgressPhoto, deleteProgressPhoto } = useStore();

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

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      const newPhoto: ProgressPhoto = {
        id: Math.random().toString(36).substring(2, 15),
        date: new Date().toISOString().split('T')[0],
        imageData: base64,
        type: photoType,
        notes: notes || undefined,
      };
      addProgressPhoto(newPhoto);
      setShowModal(false);
      setNotes('');
    };
    reader.readAsDataURL(file);
  };

  const handleDeletePhoto = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta foto?')) {
      deleteProgressPhoto(id);
      setSelectedPhoto(null);
    }
  };

  // Agrupar fotos por data
  const photosByDate = progressPhotos.reduce((acc, photo) => {
    if (!acc[photo.date]) {
      acc[photo.date] = [];
    }
    acc[photo.date].push(photo);
    return acc;
  }, {} as Record<string, ProgressPhoto[]>);

  const sortedDates = Object.keys(photosByDate).sort((a, b) => 
    new Date(b).getTime() - new Date(a).getTime()
  );

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'front': return 'Frente';
      case 'side': return 'Lateral';
      case 'back': return 'Costas';
      default: return type;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Fotos de Progresso</h1>
          <p className="text-zinc-400">Acompanhe sua evolução visual</p>
        </div>
        <Button onClick={() => setShowModal(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Nova Foto
        </Button>
      </div>

      {progressPhotos.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <Camera className="h-12 w-12 text-zinc-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">Nenhuma foto ainda</h3>
              <p className="text-zinc-400 mb-4">
                Tire fotos regularmente para acompanhar seu progresso visual
              </p>
              <Button onClick={() => setShowModal(true)}>
                Adicionar primeira foto
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {sortedDates.map((date) => (
            <Card key={date}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-green-500" />
                  {format(new Date(date), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  {photosByDate[date].map((photo) => (
                    <div
                      key={photo.id}
                      className="relative group cursor-pointer rounded-lg overflow-hidden aspect-[3/4]"
                      onClick={() => setSelectedPhoto(photo)}
                    >
                      <img
                        src={photo.imageData}
                        alt={`Progresso - ${getTypeLabel(photo.type)}`}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="absolute bottom-0 left-0 right-0 p-2">
                          <span className="text-xs text-white font-medium">
                            {getTypeLabel(photo.type)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal para adicionar foto */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Adicionar Foto de Progresso"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              Tipo de foto
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['front', 'side', 'back'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setPhotoType(type)}
                  className={`p-3 rounded-lg border text-center transition-all ${
                    photoType === type
                      ? 'bg-green-500/20 border-green-500 text-green-400'
                      : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:border-zinc-600'
                  }`}
                >
                  <User className="h-6 w-6 mx-auto mb-1" />
                  <span className="text-sm">{getTypeLabel(type)}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              Observações (opcional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: Após 2 meses de treino..."
              className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-green-500"
              rows={2}
            />
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            aria-label="Selecionar foto"
          />

          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => setShowModal(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              onClick={() => fileInputRef.current?.click()}
              className="flex-1"
            >
              <Camera className="h-4 w-4 mr-2" />
              Escolher Foto
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal para visualizar foto */}
      <Modal
        isOpen={!!selectedPhoto}
        onClose={() => setSelectedPhoto(null)}
        title=""
      >
        {selectedPhoto && (
          <div className="space-y-4">
            <div className="relative">
              <img
                src={selectedPhoto.imageData}
                alt="Foto de progresso"
                className="w-full rounded-lg"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">{getTypeLabel(selectedPhoto.type)}</p>
                <p className="text-sm text-zinc-400">
                  {format(new Date(selectedPhoto.date), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}
                </p>
                {selectedPhoto.notes && (
                  <p className="text-sm text-zinc-300 mt-2">{selectedPhoto.notes}</p>
                )}
              </div>
              <Button
                variant="ghost"
                onClick={() => handleDeletePhoto(selectedPhoto.id)}
                className="text-red-400 hover:text-red-300"
              >
                <Trash2 className="h-5 w-5" />
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
