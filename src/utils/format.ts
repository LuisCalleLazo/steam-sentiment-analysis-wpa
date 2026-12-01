import type { SentimentLabel } from "../types";

const LOCALE = "es-ES";

export const fmtInt = (n: number) => new Intl.NumberFormat(LOCALE).format(Math.round(n));

export const fmtDec = (n: number, digits = 2) =>
  new Intl.NumberFormat(LOCALE, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);

/** Recibe un porcentaje ya expresado en 0–100. */
export const fmtPct = (pct: number, digits = 1) => `${fmtDec(pct, digits)} %`;

export const fmtDate = (value: string | null | undefined) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime()) || d.getFullYear() < 1970) return "—";
  return new Intl.DateTimeFormat(LOCALE, { day: "2-digit", month: "short", year: "numeric" }).format(d);
};

export const fmtDateTime = (value: string | null | undefined) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat(LOCALE, { dateStyle: "medium", timeStyle: "short" }).format(d);
};

/** Fecha local en formato yyyy-mm-dd para los <input type="date">. */
export const toInputDate = (d: Date) => {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// ── Sentimiento: colores y etiquetas (validados para modo oscuro) ───────────
// Polaridad → azul (positivo) ↔ rojo (negativo) con gris neutro; los no
// clasificables usan un gris pizarra apagado. Siempre van acompañados de
// etiqueta o leyenda con valores (nunca solo color).
export const SENTIMENT_COLORS: Record<SentimentLabel, string> = {
  Positive: "#3987e5",
  Neutral: "#9a988f",
  Negative: "#e66767",
  Irrelevant: "#4b5866",
};

export const SENTIMENT_NAMES: Record<SentimentLabel, string> = {
  Positive: "Positivo",
  Neutral: "Neutral",
  Negative: "Negativo",
  Irrelevant: "No clasificable",
};

export const RELEVANCE_NAMES: Record<string, string> = {
  Relevant: "Relevante",
  Empty: "Sin texto",
  Spam: "Spam / arte ASCII",
  OffTopic: "Fuera de tema",
  ReplyToUsers: "Dirigido a otros usuarios",
  InsufficientContext: "Contexto insuficiente",
};

export const CHART = {
  grid: "#22313f",
  axis: "#33475a",
  tick: "#8ba3b8",
  surface: "#13202d",
};
