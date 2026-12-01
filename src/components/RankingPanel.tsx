import type { RankedGame } from "../types";
import { SENTIMENT_COLORS, fmtDec, fmtInt, fmtPct } from "../utils/format";
import SegmentedBar from "./SegmentedBar";

type Props = {
  games: RankedGame[];
  loading?: boolean;
  selectedId?: string;
  onSelect: (game: RankedGame) => void;
  onDownload: () => void;
  downloading: boolean;
};

function RankingSkeleton() {
  return (
    <div className="ranking-skeleton">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="skeleton-row" />
      ))}
    </div>
  );
}

/** Comparativa de todos los juegos analizados, ordenados por el límite inferior de Wilson. */
export default function RankingPanel({ games, loading = false, selectedId, onSelect, onDownload, downloading }: Props) {
  return (
    <section className="card ranking-card" id="ranking-section">
      <div className="section-head">
        <div>
          <p className="eyebrow small">Comparativa entre juegos</p>
          <h3>Ranking de sentimiento</h3>
          <p className="muted small">
            Ordenado por el límite inferior de Wilson (95 %): penaliza los juegos con pocas reseñas.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onDownload} disabled={downloading || games.length === 0}>
          {downloading ? <><span className="spinner" /> Generando…</> : "Descargar ranking PDF"}
        </button>
      </div>

      {loading ? (
        <RankingSkeleton />
      ) : games.length === 0 ? (
        <p className="empty-inline">Aún no hay juegos analizados. Busca un juego para comenzar.</p>
      ) : (
        <div className="table-wrap">
          <table className="ranking-table">
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Juego</th>
                <th scope="col" className="num">Reseñas</th>
                <th scope="col" className="dist-col">Distribución</th>
                <th scope="col" className="num">Positivas</th>
                <th scope="col" className="num">Wilson</th>
                <th scope="col" className="num">Horas x̄</th>
              </tr>
            </thead>
            <tbody>
              {games.map((g) => (
                <tr
                  key={g.id}
                  className={g.id === selectedId ? "selected" : undefined}
                  onClick={() => onSelect(g)}
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && onSelect(g)}
                >
                  <td>
                    <span className="rank-badge">{g.rank}</span>
                  </td>
                  <td>
                    <div className="table-game-cell">
                      {g.imageUrl && <img src={g.imageUrl} alt="" className="table-game-img" />}
                      <span>{g.title || `App ${g.id}`}</span>
                    </div>
                  </td>
                  <td className="num">{fmtInt(g.totalReviews)}</td>
                  <td className="dist-col">
                    <SegmentedBar
                      compact
                      ariaLabel={`Distribución del sentimiento de ${g.title}`}
                      segments={[
                        { key: "p", label: "Positivo", value: g.positive, color: SENTIMENT_COLORS.Positive },
                        { key: "n", label: "Neutral", value: g.neutral, color: SENTIMENT_COLORS.Neutral },
                        { key: "x", label: "Negativo", value: g.negative, color: SENTIMENT_COLORS.Negative },
                      ]}
                    />
                  </td>
                  <td className="num">{fmtPct(g.positivePct)}</td>
                  <td className="num strong">{fmtPct(g.wilsonScore)}</td>
                  <td className="num">{fmtDec(g.averageHours, 1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
