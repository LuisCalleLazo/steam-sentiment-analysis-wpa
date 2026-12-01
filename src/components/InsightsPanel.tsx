import type { GameStats } from "../types";

type Props = { stats: GameStats };

/** Resumen ejecutivo y conclusiones redactadas por el backend a partir de los datos. */
export default function InsightsPanel({ stats }: Props) {
  return (
    <section className="card insights-card">
      <div className="section-head">
        <div>
          <p className="eyebrow small">Resumen ejecutivo</p>
          <h3>Conclusiones del análisis</h3>
        </div>
      </div>
      <p className="summary-text">{stats.summary}</p>
      {stats.insights.length > 0 && (
        <ol className="insights-list">
          {stats.insights.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ol>
      )}
      <p className="engine-note">Motor de análisis: {stats.analysisEngine}</p>
    </section>
  );
}
