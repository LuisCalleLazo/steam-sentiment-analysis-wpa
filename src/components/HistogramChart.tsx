import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { GameStats, HistogramResultDto } from "../types";
import { CHART, SENTIMENT_COLORS, fmtDec, fmtInt } from "../utils/format";
import ChartTooltip from "./charts/ChartTooltip";

type Props = {
  stats: GameStats;
  hours: HistogramResultDto | null;
};

/**
 * Dos distribuciones complementarias: la puntuación de sentimiento (−1 a +1, coloreada
 * por polaridad) y las horas jugadas al escribir la reseña (clases logarítmicas).
 */
export default function HistogramChart({ stats, hours }: Props) {
  const scoreData = stats.scoreHistogram.map((b) => ({
    label: b.binLabel.replace(" a ", " … "),
    frequency: b.frequency,
    color:
      b.upperLimit <= 0
        ? SENTIMENT_COLORS.Negative
        : b.lowerLimit >= 0
          ? SENTIMENT_COLORS.Positive
          : SENTIMENT_COLORS.Neutral,
  }));
  const hoursData = (hours?.bins ?? []).map((b) => ({ label: b.binLabel, frequency: b.frequency }));

  return (
    <section className="card histogram-card">
      <div className="section-head">
        <div>
          <p className="eyebrow small">Histogramas de frecuencias</p>
          <h3>Distribución de la puntuación y de las horas jugadas</h3>
        </div>
      </div>

      <div className="two-charts">
        <figure>
          <figcaption>Puntuación de sentimiento (reseñas relevantes)</figcaption>
          <div className="chart-box" style={{ height: 220 }}>
            <ResponsiveContainer>
              <BarChart data={scoreData} margin={{ top: 8, right: 4, bottom: 0, left: -12 }} barCategoryGap={2}>
                <CartesianGrid vertical={false} stroke={CHART.grid} />
                <XAxis dataKey="label" tick={{ fill: CHART.tick, fontSize: 10 }} stroke={CHART.axis} tickLine={false} interval={1} />
                <YAxis tick={{ fill: CHART.tick, fontSize: 11 }} stroke={CHART.axis} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip cursor={{ fill: "rgba(255,255,255,0.04)" }} content={(p) => <ChartTooltip {...p} />} />
                <Bar dataKey="frequency" name="Reseñas" radius={[3, 3, 0, 0]} isAnimationActive={false}>
                  {scoreData.map((d) => (
                    <Cell key={d.label} fill={d.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <dl className="mini-stats">
            <div><dt>Media</dt><dd>{fmtDec(stats.score.mean, 3)}</dd></div>
            <div><dt>Mediana</dt><dd>{fmtDec(stats.score.median, 3)}</dd></div>
            <div><dt>Desv. estándar</dt><dd>{fmtDec(stats.score.standardDeviation, 3)}</dd></div>
          </dl>
        </figure>

        <figure>
          <figcaption>Horas jugadas al reseñar (todas las reseñas)</figcaption>
          <div className="chart-box" style={{ height: 220 }}>
            <ResponsiveContainer>
              <BarChart data={hoursData} margin={{ top: 8, right: 4, bottom: 0, left: -12 }} barCategoryGap={2}>
                <CartesianGrid vertical={false} stroke={CHART.grid} />
                <XAxis dataKey="label" tick={{ fill: CHART.tick, fontSize: 10 }} stroke={CHART.axis} tickLine={false} interval={0} angle={-30} textAnchor="end" height={44} />
                <YAxis tick={{ fill: CHART.tick, fontSize: 11 }} stroke={CHART.axis} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip cursor={{ fill: "rgba(255,255,255,0.04)" }} content={(p) => <ChartTooltip {...p} />} />
                <Bar dataKey="frequency" name="Reseñas" fill="#5b8fbf" radius={[3, 3, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <dl className="mini-stats">
            <div><dt>Media</dt><dd>{fmtDec(hours?.summary?.mean ?? 0, 1)} h</dd></div>
            <div><dt>Mediana</dt><dd>{fmtDec(hours?.summary?.median ?? 0, 1)} h</dd></div>
            <div><dt>Reseñas</dt><dd>{fmtInt(hours?.totalCount ?? 0)}</dd></div>
          </dl>
        </figure>
      </div>
    </section>
  );
}
