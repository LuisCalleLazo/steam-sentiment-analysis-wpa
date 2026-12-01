import type { GameStats } from "../types";
import { SENTIMENT_COLORS, fmtInt, fmtPct } from "../utils/format";

type Props = { stats: GameStats };

type Kpi = { label: string; value: string; note: string; swatch?: string; hint?: string };

export default function KpiGrid({ stats }: Props) {
  const kpis: Kpi[] = [
    {
      label: "Reseñas analizadas",
      value: fmtInt(stats.totalInRange),
      note: `${fmtInt(stats.relevant)} opinan sobre el juego`,
    },
    {
      label: "Positivas",
      value: fmtPct(stats.positivePct),
      note: `${fmtInt(stats.positive)} reseñas relevantes`,
      swatch: SENTIMENT_COLORS.Positive,
    },
    {
      label: "Neutrales",
      value: fmtPct(stats.neutralPct),
      note: `${fmtInt(stats.neutral)} reseñas relevantes`,
      swatch: SENTIMENT_COLORS.Neutral,
    },
    {
      label: "Negativas",
      value: fmtPct(stats.negativePct),
      note: `${fmtInt(stats.negative)} reseñas relevantes`,
      swatch: SENTIMENT_COLORS.Negative,
    },
    {
      label: "No clasificables",
      value: fmtPct(stats.irrelevantPct),
      note: `${fmtInt(stats.irrelevant)} excluidas de los %`,
      swatch: SENTIMENT_COLORS.Irrelevant,
    },
    {
      label: "Aprobación mínima (95 %)",
      value: fmtPct(stats.wilsonPositiveLowerBound),
      note: "Límite inferior de Wilson",
      hint: "Con un 95 % de confianza, la proporción real de opiniones positivas frente a negativas es al menos este valor.",
    },
  ];

  return (
    <section className="kpi-grid" aria-label="Indicadores principales">
      {kpis.map((k) => (
        <article key={k.label} className="kpi card" title={k.hint}>
          <span className="kpi-label">
            {k.swatch && <span className="legend-swatch" style={{ background: k.swatch }} />}
            {k.label}
          </span>
          <strong className="kpi-value">{k.value}</strong>
          <span className="kpi-note">{k.note}</span>
        </article>
      ))}
    </section>
  );
}
