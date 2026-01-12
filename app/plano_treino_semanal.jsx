import React from "react";

const days = [
  {
    title: "Segunda-feira",
    subtitle: "Peito • Ombros • Tríceps",
    time: "~1h05–1h10",
    items: [
      "Supino reto – 4x 6–8",
      "Supino inclinado halteres – 3x 8–10",
      "Desenvolvimento halteres – 3x 8–10",
      "Elevação lateral – 3x 12–15",
      "Tríceps pulley – 3x 10–12",
      "Tríceps testa – 2x 10",
      "HIIT (bike/esteira) – 10–12 min",
    ],
  },
  {
    title: "Terça-feira",
    subtitle: "Pernas (Força)",
    time: "~1h15–1h20",
    items: [
      "Agachamento livre – 4x 6–8",
      "Leg press – 3x 10",
      "Peso morto romeno – 3x 8–10",
      "Cadeira extensora – 2x 12",
      "Panturrilha – 4x 15–20",
      "Cardio leve – 15–20 min",
    ],
  },
  {
    title: "Quarta-feira",
    subtitle: "Costas • Bíceps • Core",
    time: "~1h05–1h10",
    items: [
      "Puxada na frente – 4x 8–10",
      "Remada curvada – 3x 8–10",
      "Remada unilateral – 3x 10",
      "Rosca direta – 3x 10",
      "Rosca alternada – 2x 12",
      "Prancha – 3x 40–60s",
      "Elevação de pernas – 3x 12–15",
    ],
  },
  {
    title: "Quinta-feira",
    subtitle: "Pernas (Metabólico)",
    time: "~1h05–1h10",
    items: [
      "Agachamento frontal – 3x 10",
      "Avanço parado – 3x 12 cada perna",
      "Stiff – 3x 10",
      "Abdutor – 3x 15",
      "Panturrilha – 3x 20",
      "Finalizador cardio – 12–15 min",
    ],
  },
  {
    title: "Sexta-feira",
    subtitle: "Full Body + HIIT",
    time: "~45–50 min",
    items: [
      "Burpee – 10",
      "Flexão – 12",
      "Remada halteres – 12",
      "Agachamento com salto – 15",
      "Abdominal bicicleta – 20",
      "Circuito – 4 voltas",
    ],
  },
];

export default function PlanoTreinoSemanal() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-4 sm:p-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-center">
          Plano de Treino Semanal
        </h1>

        <div className="grid gap-4">
          {days.map((day) => (
            <div
              key={day.title}
              className="bg-zinc-900 rounded-2xl p-4 shadow-lg"
            >
              <div className="flex justify-between items-center mb-2">
                <div>
                  <h2 className="text-lg font-semibold">{day.title}</h2>
                  <p className="text-sm text-zinc-400">{day.subtitle}</p>
                </div>
                <span className="text-xs bg-zinc-800 px-2 py-1 rounded-full">
                  {day.time}
                </span>
              </div>

              <ul className="space-y-1 text-sm">
                {day.items.map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-green-400">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
