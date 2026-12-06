// ─────────────────────────────────────────────────────────────────────────────
// DTOs — reflejan exactamente las respuestas de la API .NET
// ─────────────────────────────────────────────────────────────────────────────

export type DropdownOptionDto = {
  id: string;
  name: string;
};

export type GameDto = {
  id: string;
  title: string;
  description: string;
  date: string;
  developer: string;
  category: string;
  imageUrl: string;
};

export type SentimentLabel = "Positive" | "Neutral" | "Negative" | "Irrelevant";

export type CommentDto = {
  id: string;
  comment: string;
  date: string;
  hoursGameplay: number;
  /** 1 = positivo, -1 = negativo, 0 = neutral / no clasificable */
  sentiment: number;
  sentimentLabel: SentimentLabel;
  /** Puntuación continua en [-1, 1] */
  sentimentScore: number;
  confidence: number;
  isRelevant: boolean;
  relevanceReason: string;
  toneConflict: boolean;
  sarcasmSuspected: boolean;
  votedUp: boolean;
  votesUp: number;
  votesFunny: number;
  language: string;
  /** Resultado de los tres modelos del cuaderno (null si aún no se analizó) */
  models: CommentModels | null;
};

export type ModelLabel = "Positive" | "Neutral" | "Negative";

export type CommentModelPrediction = {
  label: ModelLabel;
  positiveScore: number;
  confidence: number;
};

export type CommentModels = {
  lexicon: CommentModelPrediction | null;
  tfIdf: CommentModelPrediction | null;
  transformer: CommentModelPrediction | null;
};

export type PagedResult<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type CommentHighlights = {
  positive: CommentDto[];
  negative: CommentDto[];
  neutral: CommentDto[];
};

export type HistogramSummaryDto = {
  mean: number;
  median: number;
  standardDeviation: number;
};

export type HistogramBinDto = {
  lowerLimit: number;
  upperLimit: number;
  binLabel: string;
  frequency: number;
  relativeFrequency: number;
};

export type HistogramResultDto = {
  title: string;
  totalCount: number;
  summary: HistogramSummaryDto | null;
  bins: HistogramBinDto[];
};

export type DescriptiveStats = {
  count: number;
  mean: number;
  median: number;
  standardDeviation: number;
  min: number;
  max: number;
  q1: number;
  q3: number;
  coefficientOfVariation: number;
};

export type TimelinePoint = {
  periodStart: string;
  label: string;
  shortLabel: string;
  positive: number;
  neutral: number;
  negative: number;
  irrelevant: number;
  total: number;
  positivePct: number;
  averageScore: number;
};

export type SentimentBucket = {
  label: string;
  minHours: number;
  maxHours: number | null;
  positive: number;
  neutral: number;
  negative: number;
  total: number;
  positivePct: number;
};

export type LabelCount = {
  key: string;
  label: string;
  count: number;
  pct: number;
};

export type GameStats = {
  gameId: string;
  gameTitle: string;
  imageUrl: string;
  developer: string;
  category: string;
  language: string;
  analysisEngine: string;
  startDate: string | null;
  endDate: string | null;
  firstReviewDate: string | null;
  lastReviewDate: string | null;

  totalStored: number;
  steamTotalReviews: number;
  steamTotalPositive: number;
  steamTotalNegative: number;
  steamReviewScoreDesc: string;
  pendingReviews: number;
  coveragePct: number;
  lastSyncAt: string | null;

  totalInRange: number;
  relevant: number;
  irrelevant: number;
  positive: number;
  neutral: number;
  negative: number;
  positivePct: number;
  neutralPct: number;
  negativePct: number;
  irrelevantPct: number;
  wilsonPositiveLowerBound: number;
  steamRecommended: number;
  steamRecommendedPct: number;
  modelVoteAgreementPct: number;
  toneConflicts: number;
  sarcasmSuspected: number;
  averageConfidence: number;

  score: DescriptiveStats;
  hours: DescriptiveStats;
  polarizationIndex: number;
  hoursScoreCorrelation: number;

  timelineGranularity: "day" | "week" | "month";
  timeline: TimelinePoint[];
  playtimeBuckets: SentimentBucket[];
  scoreHistogram: HistogramBinDto[];
  irrelevanceReasons: LabelCount[];
  languages: LabelCount[];

  summary: string;
  insights: string[];
  models: ModelComparison;
};

// ── Comparativa de los tres modelos del cuaderno ─────────────────────────────
export type ModelKey = "lexicon" | "tfidf" | "transformer";

export type ModelDistribution = {
  total: number;
  positive: number;
  neutral: number;
  negative: number;
  other: number;
  positivePct: number;
  neutralPct: number;
  negativePct: number;
  otherPct: number;
};

export type ModelEvaluation = {
  n: number;
  accuracy: number;
  polarAccuracy: number;
  precisionPositive: number;
  recallPositive: number;
  f1Positive: number;
  precisionNegative: number;
  recallNegative: number;
  f1Negative: number;
  macroF1: number;
  neutralPct: number;
};

export type ModelStats = {
  key: ModelKey;
  name: string;
  level: string;
  technique: string;
  library: string;
  description: string;
  hasNeutral: boolean;
  distribution: ModelDistribution;
  averageConfidence: number;
  evaluation: ModelEvaluation | null;
};

export type ModelAgreement = { a: ModelKey; b: ModelKey; n: number; pct: number };

export type ClassReportRow = { label: string; precision: number; recall: number; f1: number; support: number };

export type TfIdfTraining = {
  trainedAt: string;
  trainSize: number;
  testSize: number;
  accuracy: number;
  report: ClassReportRow[];
  error: string | null;
};

export type ModelComparison = {
  totalWithText: number;
  pendingAnalysis: number;
  evaluationScope: "test" | "all" | "none";
  evaluationSize: number;
  models: ModelStats[];
  steamReference: ModelDistribution;
  combinedAnalysis: ModelDistribution;
  agreement: ModelAgreement[];
  unanimousCount: number;
  unanimousBase: number;
  unanimousPct: number;
  bestModelKey: ModelKey | null;
  tfIdfTraining: TfIdfTraining | null;
};

export type ModelsServiceStatus = {
  available: boolean;
  enabled: boolean;
  models: Record<string, string>;
  error: string | null;
};

export type RankedGame = GameDto & {
  rank: number;
  totalReviews: number;
  relevant: number;
  positive: number;
  neutral: number;
  negative: number;
  positivePct: number;
  negativePct: number;
  wilsonScore: number;
  averageScore: number;
  averageHours: number;
  steamTotalReviews: number;
  lastSyncAt: string | null;
};

export type SyncStatusValue = "Idle" | "Queued" | "Running" | "Paused" | "Completed" | "Failed";

export type SyncStatus = {
  gameId: string;
  gameTitle: string;
  status: SyncStatusValue;
  phase: string;
  isActive: boolean;
  /** Se pidió pausar y la extracción se está deteniendo */
  pauseRequested: boolean;
  pagesFetched: number;
  reviewsFetched: number;
  inserted: number;
  updated: number;
  unchanged: number;
  reanalyzed: number;
  retries: number;
  /** Reseñas analizadas con los tres modelos en esta sincronización */
  modelsAnalyzed: number;
  modelsWarning: string | null;
  totalAvailable: number | null;
  storedTotal: number;
  pending: number | null;
  historyCompleted: boolean;
  limitReached: boolean;
  startedAt: string | null;
  finishedAt: string | null;
  lastSyncAt: string | null;
  error: string | null;
};

export type CommentFilters = {
  sentiment: SentimentLabel | "";
  search: string;
  sort: "recent" | "helpful" | "hours";
  page: number;
};

export type DateRange = {
  startDate: string;
  endDate: string;
};
