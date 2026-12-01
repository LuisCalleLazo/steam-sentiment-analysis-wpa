import type { GameStats } from "../types";
import { SENTIMENT_COLORS, SENTIMENT_NAMES, fmtInt, fmtPct } from "../utils/format";
import SegmentedBar from "./SegmentedBar";

type Props = { stats: GameStats };

/**
 * Distribución del sentimiento (parte del todo) y comparativa entre la recomendación
 * binaria de Steam y la clasificación del análisis, sobre el mismo total de reseñas.
 */
export default function SentimentDistribution({ stats }: Props) {
  const notRecommended = stats.totalInRange - stats.steamRecommended;

  return (
    <section className="card distribution-card">
      <div className="section-head">
        <div>
          <p className="eyebrow small">Distribución</p>
          <h3>Sentimiento hacia el juego</h3>
        </div>
        <span className="chip">n = {fmtInt(stats.relevant)} relevantes</span>
      </div>

      <SegmentedBar
        ariaLabel="Distribución del sentimiento en reseñas relevantes"
        segments={(["Positive", "Neutral", "Negative"] as const).map((k) => ({
          key: k,
          label: SENTIMENT_NAMES[k],
          value: stats[k.toLowerCase() as "positive" | "neutral" | "negative"],
          color: SENTIMENT_COLORS[k],
        }))}
      />

      <div className="comparison">
        <h4>Recomendación en Steam frente al análisis</h4>
        <p className="muted small">
          Steam solo registra «recomienda / no recomienda». El análisis añade las opiniones neutrales y separa los
          comentarios que no hablan del juego.
        </p>

        <div className="comparison-row">
          <span className="comparison-label">Recomendación Steam</span>
          <SegmentedBar
            compact
            ariaLabel="Recomendaciones en Steam"
            segments={[
              { key: "up", label: "Recomienda", value: stats.steamRecommended, color: SENTIMENT_COLORS.Positive },
              { key: "down", label: "No recomienda", value: notRecommended, color: SENTIMENT_COLORS.Negative },
            ]}
          />
          <span className="comparison-note">
            {fmtPct(stats.steamRecommendedPct)} recomienda
          </span>
        </div>
        <div className="comparison-row">
          <span className="comparison-label">Análisis de sentimiento</span>
          <SegmentedBar
            compact
            ariaLabel="Clasificación del análisis"
            segments={(["Positive", "Neutral", "Negative", "Irrelevant"] as const).map((k) => ({
              key: k,
              label: SENTIMENT_NAMES[k],
              value: stats[k.toLowerCase() as "positive" | "neutral" | "negative" | "irrelevant"],
              color: SENTIMENT_COLORS[k],
            }))}
          />
          <span className="comparison-note">
            {fmtPct(stats.totalInRange > 0 ? (stats.positive / stats.totalInRange) * 100 : 0)} positivo
          </span>
        </div>

        <ul className="inline-legend">
          {(["Positive", "Neutral", "Negative", "Irrelevant"] as const).map((k) => (
            <li key={k}>
              <span className="legend-swatch" style={{ background: SENTIMENT_COLORS[k] }} />
              {k === "Positive" ? "Positivo / Recomienda" : k === "Negative" ? "Negativo / No recomienda" : SENTIMENT_NAMES[k]}
            </li>
          ))}
        </ul>

        <p className="agreement">
          <strong>{fmtPct(stats.modelVoteAgreementPct)}</strong> de concordancia entre el texto y la recomendación del
          autor (reseñas con polaridad clara). Confianza media de la clasificación:{" "}
          <strong>{fmtPct(stats.averageConfidence * 100)}</strong>.
        </p>
      </div>
    </section>
  );
}
