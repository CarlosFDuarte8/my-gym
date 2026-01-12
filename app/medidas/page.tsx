'use client';

import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Card, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { ProgressLineChart } from '../components/charts/Charts';
import {
  Plus,
  Ruler,
  Scale,
  Target,
  TrendingUp,
  TrendingDown,
  Calendar,
  Edit2,
  Trash2,
  ArrowLeftRight,
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { BodyMeasurement } from '../types';
import { convertWeight } from '../types';

const measurementFields = [
  { key: 'neck', label: 'Pescoço', group: 'upper' },
  { key: 'shoulders', label: 'Ombros', group: 'upper' },
  { key: 'chest', label: 'Peitoral', group: 'upper' },
  { key: 'leftArm', label: 'Braço Esq. (relaxado)', group: 'upper' },
  { key: 'rightArm', label: 'Braço Dir. (relaxado)', group: 'upper' },
  { key: 'leftArmFlexed', label: 'Braço Esq. (contraído)', group: 'upper' },
  { key: 'rightArmFlexed', label: 'Braço Dir. (contraído)', group: 'upper' },
  { key: 'leftForearm', label: 'Antebraço Esq.', group: 'upper' },
  { key: 'rightForearm', label: 'Antebraço Dir.', group: 'upper' },
  { key: 'waist', label: 'Cintura', group: 'core' },
  { key: 'hips', label: 'Quadril', group: 'core' },
  { key: 'leftThigh', label: 'Coxa Esq.', group: 'lower' },
  { key: 'rightThigh', label: 'Coxa Dir.', group: 'lower' },
  { key: 'leftCalf', label: 'Panturrilha Esq.', group: 'lower' },
  { key: 'rightCalf', label: 'Panturrilha Dir.', group: 'lower' },
];

export default function MedidasPage() {
  const {
    bodyMeasurements,
    addBodyMeasurement,
    updateBodyMeasurement,
    deleteBodyMeasurement,
    userProfile,
  } = useStore();

  const [showModal, setShowModal] = useState(false);
  const [editingMeasurement, setEditingMeasurement] = useState<BodyMeasurement | null>(null);
  const [displayWeightUnit, setDisplayWeightUnit] = useState<'kg' | 'lbs'>(
    userProfile?.preferredWeightUnit || 'kg'
  );

  const [formData, setFormData] = useState<Partial<BodyMeasurement>>({
    date: new Date().toISOString().split('T')[0],
    weight: 0,
    weightUnit: 'kg',
    height: 170,
    heightUnit: 'cm',
    bodyFat: undefined,
    leanMass: undefined,
  });

  const sortedMeasurements = [...bodyMeasurements].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const latestMeasurement = sortedMeasurements[0];
  const previousMeasurement = sortedMeasurements[1];

  const handleOpenModal = (measurement?: BodyMeasurement) => {
    if (measurement) {
      setEditingMeasurement(measurement);
      setFormData(measurement);
    } else {
      setEditingMeasurement(null);
      setFormData({
        date: new Date().toISOString().split('T')[0],
        weight: latestMeasurement?.weight || 0,
        weightUnit: 'kg',
        height: latestMeasurement?.height || 170,
        heightUnit: 'cm',
        bodyFat: latestMeasurement?.bodyFat,
        leanMass: latestMeasurement?.leanMass,
        // Copiar medidas anteriores
        ...Object.fromEntries(
          measurementFields.map((f) => [
            f.key,
            latestMeasurement?.[f.key as keyof BodyMeasurement] || undefined,
          ])
        ),
      });
    }
    setShowModal(true);
  };

  const handleSaveMeasurement = () => {
    if (!formData.weight || !formData.date) return;

    const measurement: BodyMeasurement = {
      id: editingMeasurement?.id || Math.random().toString(36).substring(2, 15),
      date: formData.date,
      weight: formData.weight,
      weightUnit: formData.weightUnit || 'kg',
      height: formData.height || 170,
      heightUnit: formData.heightUnit || 'cm',
      bodyFat: formData.bodyFat,
      leanMass: formData.leanMass,
      neck: formData.neck,
      shoulders: formData.shoulders,
      chest: formData.chest,
      waist: formData.waist,
      hips: formData.hips,
      leftArm: formData.leftArm,
      rightArm: formData.rightArm,
      leftArmFlexed: formData.leftArmFlexed,
      rightArmFlexed: formData.rightArmFlexed,
      leftForearm: formData.leftForearm,
      rightForearm: formData.rightForearm,
      leftThigh: formData.leftThigh,
      rightThigh: formData.rightThigh,
      leftCalf: formData.leftCalf,
      rightCalf: formData.rightCalf,
      notes: formData.notes,
    };

    if (editingMeasurement) {
      updateBodyMeasurement(editingMeasurement.id, measurement);
    } else {
      addBodyMeasurement(measurement);
    }

    setShowModal(false);
    setEditingMeasurement(null);
    setFormData({});
  };

  const handleDeleteMeasurement = (id: string) => {
    if (confirm('Deseja excluir esta medição?')) {
      deleteBodyMeasurement(id);
    }
  };

  const getWeightDiff = (current?: number, previous?: number) => {
    if (!current || !previous) return null;
    return current - previous;
  };

  const getMeasurementDiff = (key: string) => {
    const current = latestMeasurement?.[key as keyof BodyMeasurement] as number | undefined;
    const previous = previousMeasurement?.[key as keyof BodyMeasurement] as number | undefined;
    return getWeightDiff(current, previous);
  };

  const toggleWeightUnit = () => {
    setDisplayWeightUnit((prev) => (prev === 'kg' ? 'lbs' : 'kg'));
  };

  const displayWeight = (weight: number, fromUnit: 'kg' | 'lbs' = 'kg') => {
    const converted = convertWeight(weight, fromUnit, displayWeightUnit);
    return `${converted.toFixed(1)} ${displayWeightUnit}`;
  };

  // Dados para gráfico de evolução
  const chartData = sortedMeasurements
    .slice(0, 10)
    .reverse()
    .map((m) => ({
      date: format(new Date(m.date), 'dd/MM'),
      weight: m.weight,
      bodyFat: m.bodyFat || 0,
    }));

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Medidas Corporais</h1>
          <p className="text-zinc-400 mt-1">Registre e acompanhe suas medidas</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={toggleWeightUnit}>
            <ArrowLeftRight className="w-4 h-4" />
            {displayWeightUnit.toUpperCase()}
          </Button>
          <Button onClick={() => handleOpenModal()}>
            <Plus className="w-4 h-4" />
            Nova Medição
          </Button>
        </div>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-500/20 rounded-xl">
              <Scale className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-xs text-zinc-400">Peso</p>
              <p className="text-xl font-bold">
                {latestMeasurement ? displayWeight(latestMeasurement.weight, latestMeasurement.weightUnit) : '--'}
              </p>
              {previousMeasurement && latestMeasurement && (
                <DiffIndicator
                  diff={latestMeasurement.weight - previousMeasurement.weight}
                  unit={displayWeightUnit}
                  inverse
                />
              )}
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
              <p className="text-xs text-zinc-400">% Gordura</p>
              <p className="text-xl font-bold">
                {latestMeasurement?.bodyFat?.toFixed(1) || '--'}%
              </p>
              {previousMeasurement?.bodyFat && latestMeasurement?.bodyFat && (
                <DiffIndicator
                  diff={latestMeasurement.bodyFat - previousMeasurement.bodyFat}
                  unit="%"
                  inverse
                />
              )}
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-purple-500/20 rounded-xl">
              <Target className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <p className="text-xs text-zinc-400">% Massa Magra</p>
              <p className="text-xl font-bold">
                {latestMeasurement?.leanMass?.toFixed(1) || '--'}%
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Gráfico de evolução */}
      {chartData.length > 1 && (
        <Card>
          <CardTitle className="mb-4">Evolução</CardTitle>
          <CardContent>
            <ProgressLineChart
              data={chartData}
              height={250}
              lines={[
                { dataKey: 'weight', color: '#3b82f6', name: 'Peso (kg)' },
                { dataKey: 'bodyFat', color: '#f59e0b', name: '% Gordura' },
              ]}
            />
          </CardContent>
        </Card>
      )}

      {/* Medidas detalhadas */}
      {latestMeasurement && (
        <div className="grid lg:grid-cols-3 gap-6">
          <Card>
            <CardTitle className="mb-4">Membros Superiores</CardTitle>
            <CardContent>
              <div className="space-y-3">
                {measurementFields
                  .filter((f) => f.group === 'upper')
                  .map((field) => {
                    const value = latestMeasurement[field.key as keyof BodyMeasurement] as number | undefined;
                    const diff = getMeasurementDiff(field.key);
                    return (
                      <div
                        key={field.key}
                        className="flex items-center justify-between py-2 border-b border-zinc-800 last:border-0"
                      >
                        <span className="text-zinc-400">{field.label}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">
                            {value ? `${value} cm` : '--'}
                          </span>
                          {diff !== null && diff !== 0 && (
                            <span
                              className={`text-xs ${
                                diff > 0 ? 'text-green-500' : 'text-red-500'
                              }`}
                            >
                              {diff > 0 ? '+' : ''}
                              {diff.toFixed(1)}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardTitle className="mb-4">Tronco</CardTitle>
            <CardContent>
              <div className="space-y-3">
                {measurementFields
                  .filter((f) => f.group === 'core')
                  .map((field) => {
                    const value = latestMeasurement[field.key as keyof BodyMeasurement] as number | undefined;
                    const diff = getMeasurementDiff(field.key);
                    return (
                      <div
                        key={field.key}
                        className="flex items-center justify-between py-2 border-b border-zinc-800 last:border-0"
                      >
                        <span className="text-zinc-400">{field.label}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">
                            {value ? `${value} cm` : '--'}
                          </span>
                          {diff !== null && diff !== 0 && (
                            <span
                              className={`text-xs ${
                                field.key === 'waist'
                                  ? diff < 0
                                    ? 'text-green-500'
                                    : 'text-red-500'
                                  : diff > 0
                                  ? 'text-green-500'
                                  : 'text-red-500'
                              }`}
                            >
                              {diff > 0 ? '+' : ''}
                              {diff.toFixed(1)}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardTitle className="mb-4">Membros Inferiores</CardTitle>
            <CardContent>
              <div className="space-y-3">
                {measurementFields
                  .filter((f) => f.group === 'lower')
                  .map((field) => {
                    const value = latestMeasurement[field.key as keyof BodyMeasurement] as number | undefined;
                    const diff = getMeasurementDiff(field.key);
                    return (
                      <div
                        key={field.key}
                        className="flex items-center justify-between py-2 border-b border-zinc-800 last:border-0"
                      >
                        <span className="text-zinc-400">{field.label}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">
                            {value ? `${value} cm` : '--'}
                          </span>
                          {diff !== null && diff !== 0 && (
                            <span
                              className={`text-xs ${
                                diff > 0 ? 'text-green-500' : 'text-red-500'
                              }`}
                            >
                              {diff > 0 ? '+' : ''}
                              {diff.toFixed(1)}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Histórico */}
      <Card>
        <CardTitle className="mb-4">Histórico de Medições</CardTitle>
        <CardContent>
          {sortedMeasurements.length > 0 ? (
            <div className="space-y-3">
              {sortedMeasurements.map((measurement) => (
                <div
                  key={measurement.id}
                  className="flex items-center justify-between py-3 px-4 bg-zinc-800/50 rounded-xl group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-blue-500" />
                    </div>
                    <div>
                      <p className="font-medium">
                        {format(new Date(measurement.date), "dd 'de' MMMM, yyyy", {
                          locale: ptBR,
                        })}
                      </p>
                      <p className="text-sm text-zinc-400">
                        {displayWeight(measurement.weight, measurement.weightUnit)}
                        {measurement.bodyFat && ` • ${measurement.bodyFat.toFixed(1)}% gordura`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      className="p-2 hover:bg-zinc-700 rounded-lg"
                      onClick={() => handleOpenModal(measurement)}
                      title="Editar medição"
                    >
                      <Edit2 className="w-4 h-4 text-zinc-400" />
                    </button>
                    <button
                      className="p-2 hover:bg-zinc-700 rounded-lg"
                      onClick={() => handleDeleteMeasurement(measurement.id)}
                      title="Excluir medição"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-zinc-500">
              Nenhuma medição registrada ainda
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal de Nova Medição */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingMeasurement(null);
        }}
        title={editingMeasurement ? 'Editar Medição' : 'Nova Medição'}
        size="lg"
      >
        <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2">
          {/* Data */}
          <Input
            label="Data"
            type="date"
            value={formData.date || ''}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          />

          {/* Peso e Altura */}
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Peso"
              type="number"
              step="0.1"
              value={formData.weight || ''}
              onChange={(e) =>
                setFormData({ ...formData, weight: parseFloat(e.target.value) || 0 })
              }
              suffix="kg"
            />
            <Input
              label="Altura"
              type="number"
              value={formData.height || ''}
              onChange={(e) =>
                setFormData({ ...formData, height: parseFloat(e.target.value) || 0 })
              }
              suffix="cm"
            />
          </div>

          {/* Composição Corporal */}
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="% Gordura Corporal"
              type="number"
              step="0.1"
              value={formData.bodyFat || ''}
              onChange={(e) =>
                setFormData({ ...formData, bodyFat: parseFloat(e.target.value) || undefined })
              }
              suffix="%"
            />
            <Input
              label="% Massa Magra"
              type="number"
              step="0.1"
              value={formData.leanMass || ''}
              onChange={(e) =>
                setFormData({ ...formData, leanMass: parseFloat(e.target.value) || undefined })
              }
              suffix="%"
            />
          </div>

          {/* Medidas Corporais */}
          <div>
            <h4 className="font-medium mb-3">Medidas Corporais (cm)</h4>
            
            <div className="space-y-4">
              <div>
                <p className="text-sm text-zinc-400 mb-2">Membros Superiores</p>
                <div className="grid grid-cols-2 gap-3">
                  {measurementFields
                    .filter((f) => f.group === 'upper')
                    .map((field) => (
                      <Input
                        key={field.key}
                        label={field.label}
                        type="number"
                        step="0.1"
                        value={(formData as Record<string, unknown>)[field.key] as number || ''}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            [field.key]: parseFloat(e.target.value) || undefined,
                          })
                        }
                      />
                    ))}
                </div>
              </div>

              <div>
                <p className="text-sm text-zinc-400 mb-2">Tronco</p>
                <div className="grid grid-cols-2 gap-3">
                  {measurementFields
                    .filter((f) => f.group === 'core')
                    .map((field) => (
                      <Input
                        key={field.key}
                        label={field.label}
                        type="number"
                        step="0.1"
                        value={(formData as Record<string, unknown>)[field.key] as number || ''}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            [field.key]: parseFloat(e.target.value) || undefined,
                          })
                        }
                      />
                    ))}
                </div>
              </div>

              <div>
                <p className="text-sm text-zinc-400 mb-2">Membros Inferiores</p>
                <div className="grid grid-cols-2 gap-3">
                  {measurementFields
                    .filter((f) => f.group === 'lower')
                    .map((field) => (
                      <Input
                        key={field.key}
                        label={field.label}
                        type="number"
                        step="0.1"
                        value={(formData as Record<string, unknown>)[field.key] as number || ''}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            [field.key]: parseFloat(e.target.value) || undefined,
                          })
                        }
                      />
                    ))}
                </div>
              </div>
            </div>
          </div>

          {/* Observações */}
          <Input
            label="Observações"
            placeholder="Anotações adicionais..."
            value={formData.notes || ''}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          />
        </div>

        <div className="flex gap-3 mt-6 pt-4 border-t border-zinc-800">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => {
              setShowModal(false);
              setEditingMeasurement(null);
            }}
          >
            Cancelar
          </Button>
          <Button className="flex-1" onClick={handleSaveMeasurement}>
            {editingMeasurement ? 'Salvar' : 'Adicionar'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function DiffIndicator({
  diff,
  unit,
  inverse = false,
}: {
  diff: number;
  unit: string;
  inverse?: boolean;
}) {
  const isPositive = diff > 0;
  const isGood = inverse ? !isPositive : isPositive;

  return (
    <p
      className={`text-xs flex items-center gap-1 ${
        isGood ? 'text-green-500' : 'text-red-500'
      }`}
    >
      {isPositive ? (
        <TrendingUp className="w-3 h-3" />
      ) : (
        <TrendingDown className="w-3 h-3" />
      )}
      {isPositive ? '+' : ''}
      {diff.toFixed(1)} {unit}
    </p>
  );
}
