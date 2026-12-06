import { useCallback, useEffect, useRef, useState } from "react";
import "./App.css";

import {
  downloadGameReport,
  downloadRankingReport,
  fetchGame,
  getComments,
  getGameStats,
  getHighlights,
  getHoursHistogram,
  getModelsStatus,
  getRankedGames,
  getSyncStatus,
  pauseSync,
  startSync,
} from "./services/api";

import type {
  CommentDto,
  CommentFilters,
  CommentHighlights,
  DateRange,
  GameDto,
  GameStats,
  HistogramResultDto,
  ModelsServiceStatus,
  PagedResult,
  RankedGame,
  SyncStatus,
} from "./types";

import CommentsSection from "./components/CommentsSection";
import DateFilterBar from "./components/DateFilterBar";
import EquationsPanel from "./components/EquationsPanel";
import GameOverview from "./components/GameOverview";
import GameSearchSelect from "./components/GameSearchSelect";
import HistogramChart from "./components/HistogramChart";
import InsightsPanel from "./components/InsightsPanel";
import KpiGrid from "./components/KpiGrid";
import ModelComparisonPanel from "./components/ModelComparisonPanel";
import SectionTabs, { type SectionKey } from "./components/SectionTabs";
import PlaytimeSentiment from "./components/PlaytimeSentiment";
import RankingPanel from "./components/RankingPanel";
import RelevancePanel from "./components/RelevancePanel";
import SentimentDistribution from "./components/SentimentDistribution";
import SentimentTimeline from "./components/SentimentTimeline";
import SyncPanel from "./components/SyncPanel";

type GameOption = { value: string; label: string };

const POLL_MS = 3000;
const INITIAL_FILTERS: CommentFilters = { sentiment: "", search: "", sort: "recent", page: 1 };
const NO_DATES: DateRange = { startDate: "", endDate: "" };

const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

type Analytics = { key: string; stats: GameStats; hours: HistogramResultDto; highlights: CommentHighlights };
type CommentsState = { key: string; page: PagedResult<CommentDto> };

const keyOf = (id: string, range: DateRange, extra = "") => `${id}|${range.startDate}|${range.endDate}|${extra}`;

function App() {
  // ── Selección ──────────────────────────────────────────────────────────────
  const [selectedOption, setSelectedOption] = useState<GameOption | null>(null);
  const gameId = selectedOption?.value ?? null;

  // ── Datos (cada bloque guarda la clave de la petición que lo produjo) ──────
  const [game, setGame] = useState<GameDto | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [commentsState, setCommentsState] = useState<CommentsState | null>(null);
  const [sync, setSync] = useState<SyncStatus | null>(null);
  const [ranking, setRanking] = useState<RankedGame[]>([]);
  const [rankingLoaded, setRankingLoaded] = useState(false);
  const [modelsStatus, setModelsStatus] = useState<ModelsServiceStatus | null>(null);
  const [section, setSection] = useState<SectionKey>("summary");

  // ── Filtros ────────────────────────────────────────────────────────────────
  const [dates, setDates] = useState<DateRange>(NO_DATES);
  const [filters, setFilters] = useState<CommentFilters>(INITIAL_FILTERS);

  // ── Acciones en curso y errores ────────────────────────────────────────────
  const [syncBusy, setSyncBusy] = useState(false);
  const [downloading, setDownloading] = useState<"game" | "ranking" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyticsKey = gameId ? keyOf(gameId, dates) : "";
  const commentsKey = gameId ? keyOf(gameId, dates, JSON.stringify(filters)) : "";

  // Solo se muestran datos del juego actual; el estado de carga se deriva de las claves.
  const current = analytics && analytics.key.startsWith(`${gameId}|`) ? analytics : null;
  const stats = current?.stats ?? null;
  const statsLoading = !!gameId && analytics?.key !== analyticsKey;
  const comments = commentsState && commentsState.key.startsWith(`${gameId}|`) ? commentsState.page : null;
  const commentsLoading = !!gameId && commentsState?.key !== commentsKey;

  // Referencias para que las respuestas asíncronas y el sondeo usen el estado actual.
  const gameIdRef = useRef(gameId);
  const datesRef = useRef(dates);
  const filtersRef = useRef(filters);
  useEffect(() => {
    gameIdRef.current = gameId;
    datesRef.current = dates;
    filtersRef.current = filters;
  }, [gameId, dates, filters]);

  const loadRanking = useCallback(() => {
    getRankedGames()
      .then(setRanking)
      .catch(() => setRanking([]))
      .finally(() => setRankingLoaded(true));
  }, []);

  const loadAnalytics = useCallback(async (id: string, range: DateRange) => {
    try {
      const [s, h, hl] = await Promise.all([getGameStats(id, range), getHoursHistogram(id, range), getHighlights(id, range)]);
      if (gameIdRef.current === id) setAnalytics({ key: keyOf(id, range), stats: s, hours: h, highlights: hl });
    } catch (e) {
      if (gameIdRef.current === id) setError(`No se pudieron cargar las estadísticas: ${message(e)}`);
    }
  }, []);

  const loadComments = useCallback(async (id: string, f: CommentFilters, range: DateRange) => {
    try {
      const page = await getComments(id, f, range);
      if (gameIdRef.current === id) setCommentsState({ key: keyOf(id, range, JSON.stringify(f)), page });
    } catch (e) {
      if (gameIdRef.current === id) setError(`No se pudieron cargar las reseñas: ${message(e)}`);
    }
  }, []);

  const loadModelsStatus = useCallback(() => {
    getModelsStatus()
      .then(setModelsStatus)
      .catch((e) => setModelsStatus({ available: false, enabled: true, models: {}, error: message(e) }));
  }, []);

  // ── Ranking global y estado del servicio de modelos al iniciar ─────────────
  useEffect(loadRanking, [loadRanking]);
  useEffect(loadModelsStatus, [loadModelsStatus]);

  // ── Selección de juego (desde el buscador o el ranking) ───────────────────
  const selectGame = useCallback((option: GameOption | null) => {
    gameIdRef.current = option?.value ?? null;
    setSelectedOption(option);
    setGame(null);
    setSync(null);
    setError(null);
    setFilters(INITIAL_FILTERS);
  }, []);

  // ── Al cambiar de juego: metadatos, estado de sincronización y primera extracción ─
  useEffect(() => {
    if (!gameId) return;

    fetchGame(gameId)
      .then((g) => {
        if (gameIdRef.current === gameId) setGame(g);
      })
      .catch((e) => setError(`No se pudo cargar la información del juego: ${message(e)}`));

    getSyncStatus(gameId)
      .then(async (s) => {
        // Si nunca se sincronizó, se inicia la extracción automáticamente.
        const status = s.status === "Idle" ? await startSync(gameId) : s;
        if (gameIdRef.current === gameId) setSync(status);
      })
      .catch((e) => setError(`No se pudo consultar la sincronización: ${message(e)}`));
  }, [gameId]);

  // ── Estadísticas: al cambiar de juego o de periodo ─────────────────────────
  useEffect(() => {
    if (gameId) void loadAnalytics(gameId, dates);
  }, [gameId, dates, loadAnalytics]);

  // ── Reseñas: al cambiar de juego, filtros o periodo ────────────────────────
  useEffect(() => {
    if (gameId) void loadComments(gameId, filters, dates);
  }, [gameId, filters, dates, loadComments]);

  // ── Sondeo del progreso mientras la sincronización está activa ─────────────
  const syncActive = sync?.isActive ?? false;
  useEffect(() => {
    if (!gameId || !syncActive) return;
    let lastStored = -1;
    let ticks = 0;

    const timer = setInterval(async () => {
      try {
        const s = await getSyncStatus(gameId);
        if (gameIdRef.current !== gameId) return;
        setSync(s);
        ticks++;

        const finished = !s.isActive;
        // Refresca los gráficos a medida que llegan reseñas (cada ~9 s) y al terminar.
        if (finished || (s.storedTotal !== lastStored && ticks % 3 === 0)) {
          lastStored = s.storedTotal;
          void loadAnalytics(gameId, datesRef.current);
          void loadComments(gameId, filtersRef.current, datesRef.current);
        }
        if (finished) {
          loadRanking();
          loadModelsStatus();
        }
      } catch {
        // Error temporal de red: se reintenta en el siguiente ciclo.
      }
    }, POLL_MS);

    return () => clearInterval(timer);
  }, [gameId, syncActive, loadAnalytics, loadComments, loadRanking, loadModelsStatus]);

  // ── Acciones ───────────────────────────────────────────────────────────────
  const handleSync = useCallback(async () => {
    if (!gameId) return;
    setSyncBusy(true);
    try {
      setSync(await startSync(gameId));
    } catch (e) {
      setError(`No se pudo iniciar la sincronización: ${message(e)}`);
    } finally {
      setSyncBusy(false);
    }
  }, [gameId]);

  const handlePause = useCallback(async () => {
    if (!gameId) return;
    setSyncBusy(true);
    try {
      setSync(await pauseSync(gameId));
    } catch (e) {
      setError(`No se pudo pausar la sincronización: ${message(e)}`);
    } finally {
      setSyncBusy(false);
    }
  }, [gameId]);

  const handleGameReport = useCallback(async () => {
    if (!gameId) return;
    setDownloading("game");
    try {
      await downloadGameReport(gameId, dates);
    } catch (e) {
      setError(`No se pudo generar el informe: ${message(e)}`);
    } finally {
      setDownloading(null);
    }
  }, [gameId, dates]);

  const handleRankingReport = useCallback(async () => {
    setDownloading("ranking");
    try {
      await downloadRankingReport();
    } catch (e) {
      setError(`No se pudo generar el ranking: ${message(e)}`);
    } finally {
      setDownloading(null);
    }
  }, []);

  const selectFromRanking = useCallback(
    (g: RankedGame) => {
      selectGame({ value: g.id, label: g.title });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [selectGame],
  );

  const hasData = (stats?.totalStored ?? 0) > 0;

  return (
    <div className="app-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">Steam sentiment analysis</p>
          <h1>Análisis de sentimiento por juego</h1>
          <p className="header-sub">
            Reseñas reales de Steam clasificadas por relevancia y sentimiento hacia el juego.
          </p>
        </div>

        <div className="header-actions">
          <GameSearchSelect value={selectedOption} onChange={selectGame} />
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleGameReport}
            disabled={!hasData || downloading !== null}
            title={hasData ? "Descargar el informe estadístico en PDF" : "Selecciona un juego con reseñas analizadas"}
          >
            {downloading === "game" ? <><span className="spinner" /> Generando PDF…</> : "Descargar informe PDF"}
          </button>
        </div>
      </header>

      {error && (
        <div className="api-status error" role="alert">
          <span>⚠ {error}</span>
          <button type="button" className="btn btn-ghost small" onClick={() => setError(null)}>
            Cerrar
          </button>
        </div>
      )}

      <main className="content-grid">
        {!gameId && (
          <div className="empty-state card span-12">
            <div className="empty-icon" aria-hidden>🎮</div>
            <h3>Busca un juego para ver su análisis</h3>
            <p>
              Se descargarán sus reseñas desde la Web API de Steam, se analizarán y se mostrarán aquí sus estadísticas.
              También puedes elegir un juego ya analizado en el ranking.
            </p>
          </div>
        )}

        {gameId && (
          <>
            {game ? <GameOverview game={game} stats={stats} /> : <div className="card skeleton-card span-7" />}
            <SyncPanel status={sync} onSync={handleSync} onPause={handlePause} busy={syncBusy} />

            <DateFilterBar value={dates} onChange={setDates} />

            {!hasData ? (
              <div className="empty-state card span-12">
                {sync?.isActive || statsLoading ? (
                  <>
                    <span className="spinner large" />
                    <h3>Descargando y analizando reseñas…</h3>
                    <p>Los gráficos aparecerán en cuanto se almacenen las primeras reseñas.</p>
                  </>
                ) : (
                  <>
                    <h3>Este juego todavía no tiene reseñas analizadas</h3>
                    <p>Pulsa «Actualizar reseñas» para descargarlas desde Steam.</p>
                  </>
                )}
              </div>
            ) : (
              stats && (
                <div className={`dashboard ${statsLoading ? "is-loading" : ""}`}>
                  <KpiGrid stats={stats} />
                  <SectionTabs
                    value={section}
                    onChange={setSection}
                    pendingModels={stats.models.pendingAnalysis}
                    reviewCount={stats.totalInRange}
                  />

                  {section === "summary" &&
                    (stats.totalInRange === 0 ? (
                      <div className="empty-state card span-12">
                        <h3>No hay reseñas en el periodo seleccionado</h3>
                        <p>Amplía el rango de fechas para ver resultados.</p>
                      </div>
                    ) : (
                      <>
                        <SentimentDistribution stats={stats} />
                        <InsightsPanel stats={stats} />
                        <SentimentTimeline stats={stats} />
                        <PlaytimeSentiment stats={stats} />
                        <RelevancePanel stats={stats} />
                        <HistogramChart stats={stats} hours={current?.hours ?? null} />
                        <EquationsPanel stats={stats} />
                      </>
                    ))}

                  {section === "models" && (
                    <ModelComparisonPanel
                      comparison={stats.models}
                      service={modelsStatus}
                      syncActive={syncActive}
                      onAnalyzePending={handleSync}
                    />
                  )}

                  {section === "reviews" && (
                    <CommentsSection
                      page={comments}
                      highlights={current?.highlights ?? null}
                      filters={filters}
                      loading={commentsLoading}
                      onFiltersChange={setFilters}
                    />
                  )}
                </div>
              )
            )}
          </>
        )}

        <RankingPanel
          games={ranking}
          loading={!rankingLoaded}
          selectedId={gameId ?? undefined}
          onSelect={selectFromRanking}
          onDownload={handleRankingReport}
          downloading={downloading === "ranking"}
        />
      </main>

      <footer className="app-footer">
        Datos: Steam Web API (IUserReviewsService). Análisis local con DistilBERT multilingüe, léxico bilingüe y la
        recomendación explícita de cada autor, más los tres modelos del cuaderno (léxico, TF-IDF + regresión
        logística y Transformer RoBERTuito).
      </footer>
    </div>
  );
}

export default App;
