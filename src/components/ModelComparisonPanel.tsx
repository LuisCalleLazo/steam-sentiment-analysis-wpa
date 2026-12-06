import type { ModelComparison, ModelDistribution, ModelEvaluation, ModelKey, ModelStats, ModelsServiceStatus } from "../types";
import { SENTIMENT_COLORS, fmtDateTime, fmtInt, fmtPct } from "../utils/format";
import SegmentedBar, { type Segment } from "./SegmentedBar";

type Props = {
  comparison: ModelComparison;
  service: ModelsServiceStatus | null;
  syncActive: boolean;
  onAnalyzePending: () => void;
};

const SHORT_NAME: Record<ModelKey, string> = {
  lexicon: "Léxico",
  tfidf: "TF-IDF + LR",
  transformer: "Transformer",
};

/** Segmentos de una distribución (positivo / neutral / negativo y, si aplica, «otro»). */
const segmentsOf = (d: ModelDistribution, otherLabel?: string): Segment[] => {
  const segments: Segment[] = [
    { key: "pos", label: "Positivo", value: d.positive, color: SENTIMENT_COLORS.Positive },
    { key: "neu", label: "Neutral", value: d.neutral, color: SENTIMENT_COLORS.Neutral },
    { key: "neg", label: "Negativo", value: d.negative, color: SENTIMENT_COLORS.Negative },
  ];
  if (otherLabel && d.other > 0)
    segments.push({ key: "other", label: otherLabel, value: d.other, color: SENTIMENT_COLORS.Irrelevant });
  return segments;
};

// ── Encabezado: estado del servicio y cobertura ──────────────────────────────
function Overview({ comparison, service, syncActive, onAnalyzePending }: Props) {
  const analyzed = comparison.totalWithText - comparison.pendingAnalysis;
  const coverage = comparison.totalWithText > 0 ? (analyzed / comparison.totalWithText) * 100 : 0;
  const serviceText = !service
    ? "Comprobando servicio…"
    : service.available
      ? "Servicio de modelos disponible"
      : service.enabled
        ? "Servicio de modelos no disponible"
        : "Servicio de modelos desactivado";

  return (
    <section className="card models-overview">
      <div className="section-head">
        <div>
          <p className="eyebrow small">Cuaderno ScriptModelos · ComentariosSteam.ipynb</p>
          <h3>Comparativa de los tres modelos de análisis</h3>
          <p className="muted small models-intro">
            Cada reseña se analiza con tres modelos de complejidad creciente. Se comparan con la recomendación del
            autor en Steam (la misma referencia que usa el cuaderno) sobre el mismo conjunto de reseñas.
          </p>
        </div>
        <span className={`chip service-chip ${service?.available ? "ok" : service ? "down" : ""}`} title={service?.error ?? undefined}>
          <span className="status-dot" /> {serviceText}
        </span>
      </div>

      <div className="models-coverage">
        <div>
          <span className="muted small">Reseñas analizadas por los modelos</span>
          <strong>
            {fmtInt(analyzed)} <span className="muted">de {fmtInt(comparison.totalWithText)}</span>
          </strong>
        </div>
        <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(coverage)}>
          <div className="progress-fill" style={{ width: `${coverage}%` }} />
        </div>
        {comparison.pendingAnalysis > 0 && (
          <div className="pending-row">
            <span className="muted small">
              {fmtInt(comparison.pendingAnalysis)} reseñas pendientes. Se analizan al sincronizar.
            </span>
            <button type="button" className="btn btn-secondary small" onClick={onAnalyzePending} disabled={syncActive}>
              {syncActive ? "Sincronizando…" : "Analizar pendientes"}
            </button>
          </div>
        )}
        {service && !service.available && service.error && <p className="sync-error small">⚠ {service.error}</p>}
      </div>
    </section>
  );
}

// ── Tarjeta de un modelo ─────────────────────────────────────────────────────
function ModelCard({ model, best }: { model: ModelStats; best: boolean }) {
  const e = model.evaluation;
  return (
    <article className={`card model-card ${best ? "best" : ""}`}>
      <header className="model-card-head">
        <span className="level-badge">{model.level}</span>
        {best && <span className="best-badge">Mejor F1 macro</span>}
      </header>
      <h4>{model.name}</h4>
      <p className="model-technique">
        {model.technique} · <code>{model.library}</code>
      </p>
      <p className="model-description">{model.description}</p>

      {model.distribution.total === 0 ? (
        <p className="empty-inline">Sin resultados todavía.</p>
      ) : (
        <>
          <div className="model-headline">
            <strong>{fmtPct(model.distribution.positivePct)}</strong>
            <span className="muted small">positivas · n = {fmtInt(model.distribution.total)}</span>
          </div>
          <SegmentedBar compact ariaLabel={`Distribución de ${model.name}`} segments={segmentsOf(model.distribution)} />
          <dl className="mini-stats model-mini">
            <div>
              <dt>Exactitud</dt>
              <dd>{e ? fmtPct(e.accuracy) : "—"}</dd>
            </div>
            <div>
              <dt>F1 macro</dt>
              <dd>{e ? fmtPct(e.macroF1) : "—"}</dd>
            </div>
            <div>
              <dt>Confianza media</dt>
              <dd>{fmtPct(model.averageConfidence)}</dd>
            </div>
          </dl>
        </>
      )}
    </article>
  );
}

// ── Tabla de métricas ────────────────────────────────────────────────────────
type MetricRow = { label: string; hint: string; value: (e: ModelEvaluation) => number };

const METRICS: MetricRow[] = [
  { label: "Exactitud", hint: "Predicciones que coinciden con la recomendación (neutral = fallo).", value: (e) => e.accuracy },
  { label: "Exactitud sin neutrales", hint: "Solo sobre las predicciones positivas o negativas.", value: (e) => e.polarAccuracy },
  { label: "F1 macro", hint: "Media del F1 de las clases «recomienda» y «no recomienda».", value: (e) => e.macroF1 },
  { label: "Precisión (positivo)", hint: "De lo que predijo positivo, cuánto recomendaba.", value: (e) => e.precisionPositive },
  { label: "Recall (positivo)", hint: "De lo que recomendaba, cuánto detectó como positivo.", value: (e) => e.recallPositive },
  { label: "F1 (positivo)", hint: "Media armónica de precisión y recall positivos.", value: (e) => e.f1Positive },
  { label: "Precisión (negativo)", hint: "De lo que predijo negativo, cuánto no recomendaba.", value: (e) => e.precisionNegative },
  { label: "Recall (negativo)", hint: "De lo que no recomendaba, cuánto detectó como negativo.", value: (e) => e.recallNegative },
  { label: "F1 (negativo)", hint: "Media armónica de precisión y recall negativos.", value: (e) => e.f1Negative },
];

function MetricsTable({ comparison }: { comparison: ModelComparison }) {
  const evaluated = comparison.models.filter((m) => m.evaluation);
  const scopeText =
    comparison.evaluationScope === "test"
      ? `Evaluado sobre las ${fmtInt(comparison.evaluationSize)} reseñas del 20 % de prueba de TF-IDF (no las vio al entrenar).`
      : `Evaluado sobre ${fmtInt(comparison.evaluationSize)} reseñas. Aún no hay partición de prueba suficiente, así que TF-IDF aparece favorecido (se evalúa con datos de entrenamiento).`;

  return (
    <section className="card metrics-card">
      <div className="section-head">
        <div>
          <p className="eyebrow small">Evaluación</p>
          <h3>Métricas frente a la recomendación de Steam</h3>
          <p className="muted small">{scopeText}</p>
        </div>
      </div>

      {evaluated.length === 0 ? (
        <p className="empty-inline">Todavía no hay reseñas analizadas por los tres modelos.</p>
      ) : (
        <div className="table-wrap">
          <table className="metrics-table">
            <thead>
              <tr>
                <th scope="col">Métrica</th>
                {comparison.models.map((m) => (
                  <th key={m.key} scope="col" className="num">
                    <span className="th-level">{m.level}</span>
                    {SHORT_NAME[m.key]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {METRICS.map((row) => {
                const values = comparison.models.map((m) => (m.evaluation ? row.value(m.evaluation) : null));
                const best = Math.max(...values.filter((v): v is number => v !== null));
                return (
                  <tr key={row.label}>
                    <th scope="row" title={row.hint}>
                      {row.label}
                    </th>
                    {values.map((v, i) => (
                      <td key={comparison.models[i].key} className={`num ${v !== null && v === best ? "best-cell" : ""}`}>
                        {v === null ? "—" : fmtPct(v)}
                      </td>
                    ))}
                  </tr>
                );
              })}
              <tr>
                <th scope="row" title="Solo el Transformer distingue la clase neutral.">
                  Predicciones neutrales
                </th>
                {comparison.models.map((m) => (
                  <td key={m.key} className="num">
                    {m.evaluation ? fmtPct(m.evaluation.neutralPct) : "—"}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
      {(comparison.steamReference.positivePct >= 80 || comparison.steamReference.positivePct <= 20) &&
        comparison.steamReference.total > 0 && (
          <p className="imbalance-note">
            ⚠ Las clases están desbalanceadas: el {fmtPct(comparison.steamReference.positivePct)} de los autores
            recomienda el juego. Un modelo que responda siempre lo mismo obtiene una exactitud alta sin distinguir nada,
            por eso el mejor modelo se elige por <strong>F1 macro</strong>, que pesa igual las dos clases.
          </p>
        )}
      <p className="muted small table-note">
        El mejor valor de cada fila aparece resaltado. Como la recomendación de Steam es binaria, una predicción
        neutral no coincide con ninguna clase y cuenta como fallo.
      </p>
    </section>
  );
}

// ── Distribuciones y concordancia ────────────────────────────────────────────
function DistributionCompare({ comparison }: { comparison: ModelComparison }) {
  const rows: Array<{ label: string; note: string; segments: Segment[] }> = [
    {
      label: "Recomendación Steam",
      note: "referencia",
      segments: [
        { key: "pos", label: "Recomienda", value: comparison.steamReference.positive, color: SENTIMENT_COLORS.Positive },
        { key: "neg", label: "No recomienda", value: comparison.steamReference.negative, color: SENTIMENT_COLORS.Negative },
      ],
    },
    ...comparison.models.map((m) => ({
      label: `${m.level} · ${SHORT_NAME[m.key]}`,
      note: `n = ${fmtInt(m.distribution.total)}`,
      segments: segmentsOf(m.distribution),
    })),
    {
      label: "Análisis combinado",
      note: "sistema",
      segments: segmentsOf(comparison.combinedAnalysis, "No clasificable"),
    },
  ];

  return (
    <section className="card model-dist-card">
      <div className="section-head">
        <div>
          <p className="eyebrow small">Comparativa</p>
          <h3>Distribución del sentimiento por modelo</h3>
        </div>
      </div>
      <div className="rows-chart">
        {rows.map((r) => (
          <div key={r.label} className="comparison-row">
            <span className="comparison-label">{r.label}</span>
            <SegmentedBar compact ariaLabel={`Distribución: ${r.label}`} segments={r.segments} />
            <span className="comparison-note">{r.note}</span>
          </div>
        ))}
      </div>
      <ul className="inline-legend">
        <li><span className="legend-swatch" style={{ background: SENTIMENT_COLORS.Positive }} />Positivo / Recomienda</li>
        <li><span className="legend-swatch" style={{ background: SENTIMENT_COLORS.Neutral }} />Neutral</li>
        <li><span className="legend-swatch" style={{ background: SENTIMENT_COLORS.Negative }} />Negativo / No recomienda</li>
        <li><span className="legend-swatch" style={{ background: SENTIMENT_COLORS.Irrelevant }} />No clasificable</li>
      </ul>
      <p className="muted small table-note">
        El análisis combinado es el del propio sistema (DistilBERT + léxico + voto del autor). Usa la recomendación
        como señal, por eso no se incluye en la tabla de métricas.
      </p>
    </section>
  );
}

function AgreementPanel({ comparison }: { comparison: ModelComparison }) {
  return (
    <section className="card agreement-card">
      <div className="section-head">
        <div>
          <p className="eyebrow small">Consistencia</p>
          <h3>Concordancia entre modelos</h3>
        </div>
      </div>
      <div className="unanimous">
        <strong>{fmtPct(comparison.unanimousPct)}</strong>
        <span className="muted small">
          de las reseñas reciben la misma etiqueta de los tres modelos ({fmtInt(comparison.unanimousCount)} de{" "}
          {fmtInt(comparison.unanimousBase)}).
        </span>
      </div>
      <ul className="hbars">
        {comparison.agreement.map((a) => (
          <li key={`${a.a}-${a.b}`}>
            <span className="hbar-label">
              {SHORT_NAME[a.a]} ↔ {SHORT_NAME[a.b]}
            </span>
            <span className="hbar-track">
              <span className="hbar-fill" style={{ width: `${a.pct}%`, background: SENTIMENT_COLORS.Positive }} />
            </span>
            <span className="hbar-value">
              {fmtPct(a.pct)} <small>(n = {fmtInt(a.n)})</small>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ── Entrenamiento de TF-IDF ──────────────────────────────────────────────────
function TfIdfTrainingCard({ comparison }: { comparison: ModelComparison }) {
  const t = comparison.tfIdfTraining;
  return (
    <section className="card training-card">
      <div className="section-head">
        <div>
          <p className="eyebrow small">Nivel 2 · Entrenamiento</p>
          <h3>TF-IDF + regresión logística en este juego</h3>
          <p className="muted small">
            Se entrena con las reseñas almacenadas del juego (sin filtro de fechas) y la recomendación de Steam como
            etiqueta: 80 % entrenamiento, 20 % prueba, <code>random_state=42</code>, 1.000 términos.
          </p>
        </div>
      </div>
      {!t ? (
        <p className="empty-inline">Aún no se ha entrenado. Se entrena al terminar la próxima sincronización.</p>
      ) : t.error ? (
        <p className="sync-note">{t.error}</p>
      ) : (
        <>
          <dl className="mini-stats training-stats">
            <div><dt>Entrenamiento</dt><dd>{fmtInt(t.trainSize)}</dd></div>
            <div><dt>Prueba</dt><dd>{fmtInt(t.testSize)}</dd></div>
            <div><dt>Exactitud (prueba)</dt><dd>{fmtPct(t.accuracy)}</dd></div>
            <div><dt>Entrenado</dt><dd>{fmtDateTime(t.trainedAt)}</dd></div>
          </dl>
          <div className="table-wrap">
            <table className="metrics-table compact">
              <caption className="muted small">classification_report de scikit-learn (conjunto de prueba)</caption>
              <thead>
                <tr>
                  <th scope="col">Clase</th>
                  <th scope="col" className="num">Precisión</th>
                  <th scope="col" className="num">Recall</th>
                  <th scope="col" className="num">F1</th>
                  <th scope="col" className="num">Soporte</th>
                </tr>
              </thead>
              <tbody>
                {t.report.map((r) => (
                  <tr key={r.label}>
                    <th scope="row">{r.label === "Positive" ? "Recomienda" : "No recomienda"}</th>
                    <td className="num">{fmtPct(r.precision)}</td>
                    <td className="num">{fmtPct(r.recall)}</td>
                    <td className="num">{fmtPct(r.f1)}</td>
                    <td className="num">{fmtInt(r.support)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

/**
 * Pestaña «Modelos»: estado y cobertura → los tres modelos → métricas → distribución y
 * concordancia → detalle del entrenamiento de TF-IDF.
 */
export default function ModelComparisonPanel(props: Props) {
  const { comparison } = props;
  return (
    <div className="models-tab">
      <Overview {...props} />
      <div className="model-cards">
        {comparison.models.map((m) => (
          <ModelCard key={m.key} model={m} best={m.key === comparison.bestModelKey} />
        ))}
      </div>
      <MetricsTable comparison={comparison} />
      <DistributionCompare comparison={comparison} />
      <AgreementPanel comparison={comparison} />
      <TfIdfTrainingCard comparison={comparison} />
    </div>
  );
}
