// ─────────────────────────────────────────────────────────────────────────────
// Capa de acceso a la API .NET (steam-sentiment-analysis-api)
//
//   GET  /api/game/list?search=               → DropdownOptionDto[]
//   GET  /api/game?gameId=                    → GameDto
//   GET  /api/comment/list?gameId=&page=...   → PagedResult<CommentDto>
//   GET  /api/comment/highlights?gameId=      → CommentHighlights
//   POST /api/comment/sync?gameId=            → SyncStatus (extracción en segundo plano)
//   POST /api/comment/sync/pause?gameId=      → SyncStatus (pausa; se reanuda con /sync)
//   GET  /api/comment/sync-status?gameId=     → SyncStatus
//   GET  /api/sentiment/stats?gameId=         → GameStats
//   GET  /api/sentiment/histogram?gameId=     → HistogramResultDto (horas jugadas)
//   GET  /api/sentiment/ranked                → RankedGame[]
//   GET  /api/models/status                   → ModelsServiceStatus (servicio de los 3 modelos)
//   GET  /api/report/game?gameId=             → PDF
//   GET  /api/report/ranking                  → PDF
// ─────────────────────────────────────────────────────────────────────────────

import type {
  CommentDto,
  CommentFilters,
  CommentHighlights,
  DateRange,
  DropdownOptionDto,
  GameDto,
  GameStats,
  HistogramResultDto,
  ModelsServiceStatus,
  PagedResult,
  RankedGame,
  SyncStatus,
} from "../types";

/** URL base definida en .env como VITE_API_URL (p. ej. http://localhost:5181/api) */
const BASE_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "");

function buildUrl(path: string, params: Record<string, string | number | undefined> = {}): string {
  if (!BASE_URL) {
    throw new Error("Falta configurar VITE_API_URL en el archivo .env");
  }
  const url = new URL(`${BASE_URL}/${path}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }
  return url.toString();
}

async function request(url: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).replace(/^"|"$/g, "");
    throw new Error(detail || `Error ${res.status} al llamar a la API`);
  }
  return res;
}

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  return (await request(url, init)).json() as Promise<T>;
}

const range = (r?: DateRange) => ({ startDate: r?.startDate, endDate: r?.endDate });

// ── Juegos ───────────────────────────────────────────────────────────────────

export async function searchGames(query: string): Promise<DropdownOptionDto[]> {
  if (!query.trim()) return [];
  return apiFetch(buildUrl("game/list", { search: query.trim() }));
}

export async function fetchGame(gameId: string): Promise<GameDto> {
  return apiFetch(buildUrl("game", { gameId }));
}

// ── Comentarios y sincronización ─────────────────────────────────────────────

export async function getComments(
  gameId: string,
  filters: CommentFilters,
  dates: DateRange,
  pageSize = 10,
): Promise<PagedResult<CommentDto>> {
  return apiFetch(
    buildUrl("comment/list", {
      gameId,
      page: filters.page,
      pageSize,
      sentiment: filters.sentiment,
      search: filters.search,
      sort: filters.sort,
      ...range(dates),
    }),
  );
}

export async function getHighlights(gameId: string, dates: DateRange, limit = 3): Promise<CommentHighlights> {
  return apiFetch(buildUrl("comment/highlights", { gameId, limit, ...range(dates) }));
}

export async function startSync(gameId: string): Promise<SyncStatus> {
  return apiFetch(buildUrl("comment/sync", { gameId }), { method: "POST" });
}

/** Pausa la extracción en curso. Lo descargado se conserva; startSync la reanuda. */
export async function pauseSync(gameId: string): Promise<SyncStatus> {
  return apiFetch(buildUrl("comment/sync/pause", { gameId }), { method: "POST" });
}

export async function getSyncStatus(gameId: string): Promise<SyncStatus> {
  return apiFetch(buildUrl("comment/sync-status", { gameId }));
}

// ── Estadísticas ─────────────────────────────────────────────────────────────

export async function getGameStats(gameId: string, dates: DateRange): Promise<GameStats> {
  return apiFetch(buildUrl("sentiment/stats", { gameId, ...range(dates) }));
}

export async function getHoursHistogram(gameId: string, dates: DateRange): Promise<HistogramResultDto> {
  return apiFetch(buildUrl("sentiment/histogram", { gameId, ...range(dates) }));
}

export async function getRankedGames(): Promise<RankedGame[]> {
  return apiFetch(buildUrl("sentiment/ranked"));
}

/** Estado del servicio con los tres modelos del cuaderno (nunca falla: indica si no responde). */
export async function getModelsStatus(): Promise<ModelsServiceStatus> {
  return apiFetch(buildUrl("models/status"));
}

// ── Reportes PDF ─────────────────────────────────────────────────────────────

async function downloadPdf(url: string, fallbackName: string): Promise<void> {
  const res = await request(url);
  const blob = await res.blob();
  const disposition = res.headers.get("Content-Disposition") ?? "";
  const name = /filename="?([^";]+)"?/i.exec(disposition)?.[1] ?? fallbackName;

  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = href;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(href);
}

export function downloadGameReport(gameId: string, dates: DateRange): Promise<void> {
  return downloadPdf(buildUrl("report/game", { gameId, ...range(dates) }), `informe-${gameId}.pdf`);
}

export function downloadRankingReport(): Promise<void> {
  return downloadPdf(buildUrl("report/ranking"), "ranking-sentimiento.pdf");
}
