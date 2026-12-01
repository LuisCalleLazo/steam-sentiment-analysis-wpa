import type { GameStats } from "../types";
import { SENTIMENT_COLORS, fmtInt, fmtPct } from "../utils/format";

type Props = { stats: GameStats };

/** Primera dimensión del análisis: qué reseñas no opinan sobre el juego y por qué. */
export default function RelevancePanel({ stats }: Props) {
  const max = Math.max(1, ...stats.irrelevanceReasons.map((r) => r.count));

  return (
    <section className="card relevance-card">
      <div className="section-head">
        <div>
          <p className="eyebrow small">Relevancia</p>
          <h3>Comentarios no clasificables</h3>
        </div>
        <span className="chip">
          {fmtInt(stats.irrelevant)} · {fmtPct(stats.irrelevantPct)}
        </span>
      </div>

      <p className="muted small">
        Reseñas que no expresan una opinión sobre el juego. Se excluyen de los porcentajes de sentimiento para no
        distorsionar las estadísticas.
      </p>

      {stats.irrelevanceReasons.length === 0 ? (
        <p className="empty-inline">Todas las reseñas del rango son relevantes.</p>
      ) : (
        <ul className="hbars">
          {stats.irrelevanceReasons.map((r) => (
            <li key={r.key}>
              <span className="hbar-label">{r.label}</span>
              <span className="hbar-track">
                <span className="hbar-fill" style={{ width: `${(r.count / max) * 100}%`, background: SENTIMENT_COLORS.Neutral }} />
              </span>
              <span className="hbar-value">
                {fmtInt(r.count)} <small>({fmtPct(r.pct)})</small>
              </span>
            </li>
          ))}
        </ul>
      )}

      <dl className="mini-stats">
        <div>
          <dt>Tono contrario al voto</dt>
          <dd title="El texto suena positivo y el autor no recomienda el juego, o viceversa (sarcasmo, quejas a terceros...)">
            {fmtInt(stats.toneConflicts)}
          </dd>
        </div>
        <div>
          <dt>Marcadores de sarcasmo</dt>
          <dd>{fmtInt(stats.sarcasmSuspected)}</dd>
        </div>
        <div>
          <dt>Idioma principal</dt>
          <dd>{stats.languages[0]?.label ?? "—"}</dd>
        </div>
      </dl>
    </section>
  );
}
