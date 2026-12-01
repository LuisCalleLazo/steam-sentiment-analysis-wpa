import type { GameStats } from "../types";
import { fmtDec, fmtPct } from "../utils/format";

type Props = { stats: GameStats };

type EqRow = {
  name: string;
  symbol: string;
  formula: string;
  value: string;
  description: string;
};

const interpretCorrelation = (r: number): string => {
  const abs = Math.abs(r);
  const direction = r >= 0 ? "positiva" : "negativa";
  if (abs >= 0.7) return `fuerte ${direction}`;
  if (abs >= 0.4) return `moderada ${direction}`;
  if (abs >= 0.2) return `débil ${direction}`;
  return "prácticamente nula";
};

/** Estadística descriptiva calculada en el backend sobre la puntuación de sentimiento. */
export default function EquationsPanel({ stats }: Props) {
  const s = stats.score;
  const equations: EqRow[] = [
    {
      name: "Media aritmética",
      symbol: "x̄",
      formula: "x̄ = (1/n) · Σ xᵢ",
      value: fmtDec(s.mean, 3),
      description: "Puntuación media de sentimiento (−1 muy negativo, +1 muy positivo).",
    },
    {
      name: "Mediana",
      symbol: "Md",
      formula: "Md = x₍ₙ₊₁₎/₂",
      value: fmtDec(s.median, 3),
      description: `Valor central. Rango intercuartílico: ${fmtDec(s.q1, 2)} a ${fmtDec(s.q3, 2)}.`,
    },
    {
      name: "Desviación estándar",
      symbol: "s",
      formula: "s = √[ Σ(xᵢ − x̄)² / (n − 1) ]",
      value: fmtDec(s.standardDeviation, 3),
      description: "Dispersión de las puntuaciones respecto a la media (muestral).",
    },
    {
      name: "Coeficiente de variación",
      symbol: "CV",
      formula: "CV = (s / |x̄|) · 100",
      value: fmtPct(s.coefficientOfVariation),
      description: "Variabilidad relativa a la media.",
    },
    {
      name: "Correlación de Pearson",
      symbol: "r",
      formula: "r = Σ(xᵢ−x̄)(yᵢ−ȳ) / √[Σ(xᵢ−x̄)²·Σ(yᵢ−ȳ)²]",
      value: fmtDec(stats.hoursScoreCorrelation, 3),
      description: `Horas jugadas frente a puntuación: relación ${interpretCorrelation(stats.hoursScoreCorrelation)}.`,
    },
    {
      name: "Índice de polarización",
      symbol: "IP",
      formula: "IP = #{|xᵢ| > 0,6} / n · 100",
      value: fmtPct(stats.polarizationIndex),
      description: "Porcentaje de reseñas con una puntuación extrema.",
    },
    {
      name: "Límite inferior de Wilson",
      symbol: "W",
      formula: "W = (p̂ + z²/2n − z√[p̂(1−p̂)/n + z²/4n²]) / (1 + z²/n)",
      value: fmtPct(stats.wilsonPositiveLowerBound),
      description: "Proporción positiva mínima con un 95 % de confianza (z = 1,96).",
    },
    {
      name: "Concordancia texto–voto",
      symbol: "C",
      formula: "#{signo(texto) = voto} / n · 100",
      value: fmtPct(stats.modelVoteAgreementPct),
      description: "Coincidencia del texto con la recomendación del autor (control de calidad).",
    },
  ];

  return (
    <section className="card equations-card">
      <div className="section-head">
        <div>
          <p className="eyebrow small">Análisis estadístico</p>
          <h3>Indicadores y ecuaciones</h3>
        </div>
        <span className="chip">n = {s.count} reseñas relevantes</span>
      </div>

      <div className="equations-grid">
        {equations.map((eq) => (
          <article key={eq.symbol} className="eq-card">
            <div className="eq-header">
              <span className="eq-symbol">{eq.symbol}</span>
              <span className="eq-name">{eq.name}</span>
            </div>
            <div className="eq-formula">{eq.formula}</div>
            <div className="eq-result">{eq.value}</div>
            <p className="eq-description">{eq.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
