import type { GameStats } from "../types";
import { SENTIMENT_COLORS, SENTIMENT_NAMES, fmtDec, fmtInt, fmtPct } from "../utils/format";
import SegmentedBar from "./SegmentedBar";

type Props = { stats: GameStats };

/** Comparativa del sentimiento según las horas jugadas al escribir la reseña. */
export default function PlaytimeSentiment({ stats }: Props) {
  const keys = ["Positive", "Neutral", "Negative"] as const;

  return (
    <section className="card playtime-card">
      <div className="section-head">
        <div>
          <p className="eyebrow small">Comparativa</p>
          <h3>Sentimiento según horas jugadas</h3>
        </div>
      </div>

      <div className="rows-chart">
        {stats.playtimeBuckets.map((b) => (
          <div key={b.label} className="comparison-row">
            <span className="comparison-label">{b.label}</span>
            <SegmentedBar
              compact
              ariaLabel={`Sentimiento del grupo ${b.label}`}
              segments={keys.map((k) => ({
                key: k,
                label: SENTIMENT_NAMES[k],
                value: b[k.toLowerCase() as "positive" | "neutral" | "negative"],
                color: SENTIMENT_COLORS[k],
              }))}
            />
            <span className="comparison-note">n = {fmtInt(b.total)}</span>
          </div>
        ))}
      </div>

      <ul className="inline-legend">
        {keys.map((k) => (
          <li key={k}>
            <span className="legend-swatch" style={{ background: SENTIMENT_COLORS[k] }} />
            {SENTIMENT_NAMES[k]}
          </li>
        ))}
      </ul>

      <p className="muted small">
        Grupo con más opiniones positivas:{" "}
        <strong>
          {(() => {
            const best = stats.playtimeBuckets.filter((b) => b.total >= 10).sort((a, b) => b.positivePct - a.positivePct)[0];
            return best ? `${best.label} (${fmtPct(best.positivePct)})` : "—";
          })()}
        </strong>{" "}
        · correlación horas–sentimiento: <strong>r = {fmtDec(stats.hoursScoreCorrelation, 2)}</strong>
      </p>
    </section>
  );
}
