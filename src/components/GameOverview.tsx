import type { GameDto, GameStats } from "../types";
import { fmtDate, fmtInt } from "../utils/format";

type Props = {
  game: GameDto;
  stats: GameStats | null;
};

export default function GameOverview({ game, stats }: Props) {
  const releaseYear = game.date ? new Date(game.date).getFullYear() : NaN;

  return (
    <section className="game-overview card">
      {game.imageUrl && (
        <div className="cover-panel">
          <img src={game.imageUrl} alt={`Portada de ${game.title}`} />
        </div>
      )}

      <div className="game-meta">
        <div className="meta-row">
          {game.category && <span className="badge">{game.category}</span>}
          {releaseYear > 1970 && <span className="muted">Lanzamiento: {fmtDate(game.date)}</span>}
          <span className="muted">App ID {game.id}</span>
        </div>

        <h2>{game.title}</h2>
        {game.description && <p className="game-description">{game.description}</p>}

        <dl className="detail-list">
          <div>
            <dt>Desarrollador</dt>
            <dd>{game.developer || "—"}</dd>
          </div>
          <div>
            <dt>Valoración en Steam</dt>
            <dd>{stats?.steamReviewScoreDesc || "—"}</dd>
          </div>
          <div>
            <dt>Reseñas en Steam ({stats?.language || "idioma configurado"})</dt>
            <dd>{stats && stats.steamTotalReviews > 0 ? fmtInt(stats.steamTotalReviews) : "—"}</dd>
          </div>
          <div>
            <dt>Reseñas almacenadas</dt>
            <dd>{stats ? fmtInt(stats.totalStored) : "—"}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
