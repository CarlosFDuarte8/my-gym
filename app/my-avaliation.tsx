import React from "react";

const MeasureCard = ({ title, children }: { title: string; children: React.ReactNode }) => {
  return (
    <div className="bg-zinc-800 rounded-xl p-4">
      <p className="text-sm text-zinc-400">{title}</p>
      {children}
    </div>
  );
};
const Measure = ({ label, value }: { label: string; value: string }) => {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-zinc-400">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
};
export default function AvaliacaoFisica() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-4 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-zinc-900 rounded-2xl p-5 shadow-lg">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">
            Avaliação Física
          </h1>
          <p className="text-sm text-zinc-400">
            Academia Starvip • 09/01/2026
          </p>
        </div>

        {/* Dados pessoais */}
        <div className="bg-zinc-900 rounded-2xl p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <Info label="Idade" value="30 anos" />
          <Info label="Altura" value="1,70 m" />
          <Info label="Peso" value="83 kg" />
          <Info label="Sexo" value="Masculino" />
        </div>

        {/* Composição corporal */}
        <div className="bg-zinc-900 rounded-2xl p-5 space-y-4">
          <h2 className="text-lg font-semibold">Composição Corporal</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="Massa Gorda"
              value="18,6%"
              subtitle="15,47 kg"
              highlight="Melhor que a média"
            />
            <StatCard
              title="Massa Magra"
              value="81,4%"
              subtitle="67,53 kg"
              highlight="Ótima base muscular"
            />
            <StatCard
              title="Peso Ideal"
              value="79,45 kg"
              subtitle="-3,55 kg"
              highlight="Meta próxima"
            />
          </div>
        </div>

        {/* Indicadores */}
        <div className="bg-zinc-900 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Indicator label="Relação Cintura / Quadril" value="0,83" status="Baixo risco" />
          <Indicator label="Classificação Geral" value="Melhor que a média" status="Positiva" />
        </div>

        {/* Histórico */}
        <div className="bg-zinc-900 rounded-2xl p-5 space-y-4">
          <h2 className="text-lg font-semibold">Histórico & Evolução</h2>

          <div className="bg-zinc-800 rounded-xl p-4">
            <p className="text-sm text-zinc-400 mb-2">Evolução do Peso</p>
            <div className="flex justify-between text-sm">
              <span>09/01/2026</span>
              <span className="font-semibold">83 kg</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-zinc-800 rounded-xl p-4">
              <p className="text-sm text-zinc-400">Massa Gorda</p>
              <p className="text-lg font-semibold">15,47 kg</p>
              <p className="text-xs text-zinc-400">18,64%</p>
            </div>
            <div className="bg-zinc-800 rounded-xl p-4">
              <p className="text-sm text-zinc-400">Massa Magra</p>
              <p className="text-lg font-semibold">67,53 kg</p>
              <p className="text-xs text-zinc-400">81,36%</p>
            </div>
          </div>
        </div>

        {/* Medidas Corporais */}
        <div className="bg-zinc-900 rounded-2xl p-5 space-y-4">
          <h2 className="text-lg font-semibold">Medidas Corporais (cm)</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <MeasureCard title="Membros Superiores">
              <Measure label="Pescoço" value="37" />
              <Measure label="Ombro" value="119" />
              <Measure label="Antebraço esquerdo" value="27" />
              <Measure label="Antebraço direito" value="28" />
              <Measure label="Braço relaxado esquerdo" value="31" />
              <Measure label="Braço relaxado direito" value="33" />
              <Measure label="Braço contraído esquerdo" value="34" />
              <Measure label="Braço contraído direito" value="35" />
            </MeasureCard>

            <MeasureCard title="Membros Inferiores">
              <Measure label="Coxa esquerda" value="51" />
              <Measure label="Coxa direita" value="52" />
              <Measure label="Panturrilha esquerda" value="40" />
              <Measure label="Panturrilha direita" value="40" />
            </MeasureCard>
          </div>
        </div>

        {/* Observação */}
        <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-5">
          <p className="text-sm text-green-400">
            Você possui uma boa base de massa magra. O foco ideal é redução de
            gordura corporal mantendo força e definição muscular.
          </p>
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-zinc-400">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  highlight,
}: {
  title: string;
  value: string;
  subtitle: string;
  highlight: string;
}) {
  return (
    <div className="bg-zinc-800 rounded-xl p-4 text-center">
      <p className="text-sm text-zinc-400">{title}</p>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-zinc-400">{subtitle}</p>
      <p className="text-xs text-green-400 mt-1">{highlight}</p>
    </div>
  );
}

function Indicator({
  label,
  value,
  status,
}: {
  label: string;
  value: string;
  status: string;
}) {
  return (
    <div className="bg-zinc-800 rounded-xl p-4">
      <p className="text-xs text-zinc-400">{label}</p>
      <p className="text-lg font-semibold">{value}</p>
      <p className="text-xs text-green-400">{status}</p>
    </div>
  );
}
