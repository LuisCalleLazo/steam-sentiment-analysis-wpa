import type { SyncStatus } from "../types";
import { fmtDateTime, fmtInt, fmtPct } from "../utils/format";

type Props = {
  status: SyncStatus | null;
  onSync: () => void;
  onPause: () => void;
  busy: boolean;
};

const STATUS_TEXT: Record<SyncStatus["status"], string> = {
  Idle: "Sin sincronizar",
  Queued: "En cola",
  Running: "Sincronizando",
  Paused: "En pausa",
  Completed: "Sincronizado",
  Failed: "Error",
};

/**
 * Estado de la extracción de reseñas desde la Web API de Steam: reseñas almacenadas,
 * total informado por Steam, pendientes, fase actual y reintentos.
 */
export default function SyncPanel({ status, onSync, onPause, busy }: Props) {
  const total = status?.totalAvailable ?? null;
  const stored = status?.storedTotal ?? 0;
  const coverage = total && total > 0 ? Math.min(100, (stored / total) * 100) : null;
  const active = status?.isActive ?? false;
  const pausing = status?.pauseRequested ?? false;
  const paused = status?.status === "Paused";

  return (
    <section className="sync-panel card" aria-live="polite">
      <div className="sync-head">
        <div>
          <p className="eyebrow small">Extracción de reseñas · Steam Web API</p>
          <h3>
            <span className={`status-dot status-${(status?.status ?? "Idle").toLowerCase()}`} />
            {STATUS_TEXT[status?.status ?? "Idle"]}
            {active && status?.phase ? <span className="muted"> · {status.phase}</span> : null}
          </h3>
        </div>
        <div className="sync-actions">
          {active ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onPause}
              disabled={busy || pausing}
              title="Detiene la descarga. Lo descargado se conserva y podrás reanudar desde el mismo punto."
            >
              {pausing ? <><span className="spinner" /> Pausando…</> : "⏸ Pausar"}
            </button>
          ) : (
            <button type="button" className="btn btn-secondary" onClick={onSync} disabled={busy}>
              {paused ? "▶ Reanudar" : "Actualizar reseñas"}
            </button>
          )}
        </div>
      </div>

      <div
        className="progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={coverage ?? undefined}
        aria-label="Cobertura de reseñas descargadas"
      >
        <div className={`progress-fill ${active ? "active" : ""}`} style={{ width: `${coverage ?? 0}%` }} />
      </div>

      <dl className="sync-stats">
        <div>
          <dt>Almacenadas</dt>
          <dd>{fmtInt(stored)}</dd>
        </div>
        <div>
          <dt>Disponibles en Steam</dt>
          <dd>{total !== null ? fmtInt(total) : "—"}</dd>
        </div>
        <div>
          <dt>Pendientes</dt>
          <dd>{status?.pending !== null && status?.pending !== undefined ? fmtInt(status.pending) : "—"}</dd>
        </div>
        <div>
          <dt>Cobertura</dt>
          <dd>{coverage !== null ? fmtPct(coverage) : "—"}</dd>
        </div>
        {active ? (
          <>
            <div>
              <dt>Páginas leídas</dt>
              <dd>{fmtInt(status?.pagesFetched ?? 0)}</dd>
            </div>
            <div>
              <dt>Nuevas / actualizadas</dt>
              <dd>
                {fmtInt(status?.inserted ?? 0)} / {fmtInt(status?.updated ?? 0)}
              </dd>
            </div>
          </>
        ) : (
          <div>
            <dt>Última sincronización</dt>
            <dd>{fmtDateTime(status?.lastSyncAt)}</dd>
          </div>
        )}
        {(status?.modelsAnalyzed ?? 0) > 0 && (
          <div>
            <dt>Analizadas por los 3 modelos</dt>
            <dd>{fmtInt(status!.modelsAnalyzed)}</dd>
          </div>
        )}
        {(status?.retries ?? 0) > 0 && (
          <div>
            <dt>Reintentos</dt>
            <dd>{fmtInt(status!.retries)}</dd>
          </div>
        )}
      </dl>

      {status?.status === "Failed" && status.error && <p className="sync-error">⚠ {status.error}</p>}
      {status?.modelsWarning && (
        <p className="sync-note">
          ⚠ Los tres modelos no se pudieron aplicar en esta sincronización ({status.modelsWarning}). Las reseñas se
          guardaron igual; se analizarán en la próxima sincronización.
        </p>
      )}
      {paused && (
        <p className="sync-note">
          Descarga en pausa. Las reseñas ya descargadas se conservan y se muestran en el análisis; pulsa
          «Reanudar» para continuar desde el mismo punto.
        </p>
      )}
      {!active && status?.status === "Completed" && status.pending !== null && status.pending > 0 && !status.historyCompleted && (
        <p className="sync-note">
          Cada sincronización descarga un bloque de reseñas y continúa desde donde se quedó. Pulsa «Actualizar
          reseñas» para seguir completando el histórico.
        </p>
      )}
    </section>
  );
}
