import { useEffect, useState } from "react";
import type { CommentDto, CommentFilters, CommentHighlights, CommentModelPrediction, PagedResult, SentimentLabel } from "../types";
import { RELEVANCE_NAMES, SENTIMENT_COLORS, SENTIMENT_NAMES, fmtDate, fmtDec, fmtInt } from "../utils/format";

type Props = {
  page: PagedResult<CommentDto> | null;
  highlights: CommentHighlights | null;
  filters: CommentFilters;
  loading: boolean;
  onFiltersChange: (f: CommentFilters) => void;
};

const SENTIMENT_OPTIONS: Array<{ value: SentimentLabel | ""; label: string }> = [
  { value: "", label: "Todos" },
  { value: "Positive", label: "Positivos" },
  { value: "Neutral", label: "Neutrales" },
  { value: "Negative", label: "Negativos" },
  { value: "Irrelevant", label: "No clasificables" },
];

function SentimentTag({ label }: { label: SentimentLabel }) {
  return (
    <span className={`sentiment-tag tag-${label.toLowerCase()}`}>
      <span className="legend-swatch" style={{ background: SENTIMENT_COLORS[label] }} />
      {SENTIMENT_NAMES[label]}
    </span>
  );
}

const LONG_REVIEW = 600;

const MODEL_CHIPS: Array<{ key: "lexicon" | "tfIdf" | "transformer"; name: string }> = [
  { key: "lexicon", name: "Léxico" },
  { key: "tfIdf", name: "TF-IDF" },
  { key: "transformer", name: "Transformer" },
];

function ModelChip({ name, prediction }: { name: string; prediction: CommentModelPrediction | null }) {
  if (!prediction) return <span className="model-chip pending">{name}: pendiente</span>;
  return (
    <span className="model-chip" title={`Confianza ${Math.round(prediction.confidence * 100)} %`}>
      <span className="legend-swatch" style={{ background: SENTIMENT_COLORS[prediction.label] }} />
      {name}: {SENTIMENT_NAMES[prediction.label]}
    </span>
  );
}

function CommentCard({ c, clamp = false }: { c: CommentDto; clamp?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = !clamp && c.comment.length > LONG_REVIEW;

  return (
    <article className="comment-item">
      <header className="comment-header">
        <SentimentTag label={c.sentimentLabel} />
        <span className={`vote ${c.votedUp ? "up" : "down"}`}>{c.votedUp ? "👍 Recomienda" : "👎 No recomienda"}</span>
        {c.toneConflict && (
          <span className="flag" title="El tono del texto contradice la recomendación del autor">
            {c.sarcasmSuspected ? "Sarcasmo" : "Tono ≠ voto"}
          </span>
        )}
        {!c.isRelevant && <span className="flag muted-flag">{RELEVANCE_NAMES[c.relevanceReason] ?? c.relevanceReason}</span>}
        <time dateTime={c.date}>{fmtDate(c.date)}</time>
      </header>
      <p className={clamp ? "clamp" : isLong && !expanded ? "collapsed" : undefined}>
        {c.comment || <em className="muted">(sin texto)</em>}
      </p>
      {isLong && (
        <button type="button" className="link-button" onClick={() => setExpanded((v) => !v)} aria-expanded={expanded}>
          {expanded ? "Ver menos" : "Ver reseña completa"}
        </button>
      )}
      {c.comment && (
        <div className="model-chips" aria-label="Resultado de los tres modelos">
          {MODEL_CHIPS.map((m) => (
            <ModelChip key={m.key} name={m.name} prediction={c.models?.[m.key] ?? null} />
          ))}
        </div>
      )}
      <footer>
        <span>{fmtDec(c.hoursGameplay, 1)} h jugadas</span>
        <span>{fmtInt(c.votesUp)} votos útiles</span>
        {c.isRelevant && <span>Puntuación {fmtDec(c.sentimentScore, 2)}</span>}
        <span>Confianza {fmtDec(c.confidence * 100, 0)} %</span>
      </footer>
    </article>
  );
}

export default function CommentsSection({ page, highlights, filters, loading, onFiltersChange }: Props) {
  const [search, setSearch] = useState(filters.search);

  // Búsqueda con espera de 400 ms para no lanzar una petición por tecla.
  useEffect(() => {
    if (search === filters.search) return;
    const t = setTimeout(() => onFiltersChange({ ...filters, search, page: 1 }), 400);
    return () => clearTimeout(t);
  }, [search, filters, onFiltersChange]);

  const hasHighlights = highlights && (highlights.positive.length || highlights.negative.length);

  return (
    <section className="card comments-card">
      <div className="section-head">
        <div>
          <p className="eyebrow small">Reseñas de Steam</p>
          <h3>Explorador de comentarios</h3>
        </div>
        {page && <span className="chip">{fmtInt(page.total)} resultados</span>}
      </div>

      {hasHighlights ? (
        <div className="highlights">
          <div>
            <h4>Positiva más valorada</h4>
            {highlights.positive[0] ? <CommentCard c={highlights.positive[0]} clamp /> : <p className="muted">—</p>}
          </div>
          <div>
            <h4>Negativa más valorada</h4>
            {highlights.negative[0] ? <CommentCard c={highlights.negative[0]} clamp /> : <p className="muted">—</p>}
          </div>
        </div>
      ) : null}

      <div className="comment-filters">
        <div className="segmented-control" role="group" aria-label="Filtrar por sentimiento">
          {SENTIMENT_OPTIONS.map((o) => (
            <button
              key={o.value || "all"}
              type="button"
              className={filters.sentiment === o.value ? "active" : ""}
              onClick={() => onFiltersChange({ ...filters, sentiment: o.value, page: 1 })}
            >
              {o.label}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="input"
          placeholder="Buscar en las reseñas…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Buscar en las reseñas"
        />
        <select
          className="input"
          value={filters.sort}
          onChange={(e) => onFiltersChange({ ...filters, sort: e.target.value as CommentFilters["sort"], page: 1 })}
          aria-label="Ordenar reseñas"
        >
          <option value="recent">Más recientes</option>
          <option value="helpful">Más útiles</option>
          <option value="hours">Más horas jugadas</option>
        </select>
      </div>

      <div className={`comment-list ${loading ? "is-loading" : ""}`}>
        {page?.items.length === 0 && <p className="empty-inline">No hay reseñas con estos filtros.</p>}
        {page?.items.map((c) => <CommentCard key={c.id} c={c} />)}
      </div>

      {page && page.totalPages > 1 && (
        <nav className="pagination" aria-label="Paginación de reseñas">
          <button
            type="button"
            className="btn btn-ghost"
            disabled={filters.page <= 1}
            onClick={() => onFiltersChange({ ...filters, page: filters.page - 1 })}
          >
            ← Anterior
          </button>
          <span>
            Página {fmtInt(page.page)} de {fmtInt(page.totalPages)}
          </span>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={filters.page >= page.totalPages}
            onClick={() => onFiltersChange({ ...filters, page: filters.page + 1 })}
          >
            Siguiente →
          </button>
        </nav>
      )}
    </section>
  );
}
