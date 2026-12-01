import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { GameStats } from "../types";
import { CHART, SENTIMENT_COLORS, SENTIMENT_NAMES, fmtPct } from "../utils/format";
import ChartTooltip from "./charts/ChartTooltip";

type Props = { stats: GameStats };

const UNIT = { day: "día", week: "semana", month: "mes" } as const;

/**
 * Evolución temporal: volumen de reseñas por periodo apilado por sentimiento y, en un
 * gráfico aparte (nunca doble eje), el porcentaje de reseñas positivas de cada periodo.
 */
export default function SentimentTimeline({ stats }: Props) {
  const data = stats.timeline.map((t) => ({
    ...t,
    // Los periodos sin reseñas relevantes no tienen porcentaje: la línea se interrumpe.
    positivePctOrNull: t.positive + t.neutral + t.negative > 0 ? t.positivePct : null,
  }));
  const unit = UNIT[stats.timelineGranularity];

  if (data.length === 0) {
    return (
      <section className="card timeline-card">
        <div className="section-head">
          <div>
            <p className="eyebrow small">Evolución temporal</p>
            <h3>Reseñas a lo largo del tiempo</h3>
          </div>
        </div>
        <p className="empty-inline">No hay reseñas en el rango seleccionado.</p>
      </section>
    );
  }

  const keys = ["Positive", "Neutral", "Negative", "Irrelevant"] as const;

  return (
    <section className="card timeline-card">
      <div className="section-head">
        <div>
          <p className="eyebrow small">Evolución temporal</p>
          <h3>Reseñas publicadas por {unit}</h3>
        </div>
        <span className="chip">
          {data[0].label} → {data[data.length - 1].label}
        </span>
      </div>

      <div className="chart-box" style={{ height: 260 }}>
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -8 }} barCategoryGap="18%">
            <CartesianGrid vertical={false} stroke={CHART.grid} />
            <XAxis dataKey="shortLabel" tick={{ fill: CHART.tick, fontSize: 11 }} stroke={CHART.axis} tickLine={false} minTickGap={16} />
            <YAxis tick={{ fill: CHART.tick, fontSize: 11 }} stroke={CHART.axis} tickLine={false} axisLine={false} allowDecimals={false} />
            <Tooltip
              cursor={{ fill: "rgba(255,255,255,0.04)" }}
              content={(p) => <ChartTooltip {...p} label={p.payload?.[0]?.payload?.label} showTotal />}
            />
            <Legend iconType="square" iconSize={9} itemSorter={null} wrapperStyle={{ fontSize: 12, color: CHART.tick }} />
            {keys.map((k, i) => (
              <Bar
                key={k}
                dataKey={k.toLowerCase()}
                name={SENTIMENT_NAMES[k]}
                stackId="s"
                fill={SENTIMENT_COLORS[k]}
                stroke={CHART.surface}
                strokeWidth={1}
                radius={i === keys.length - 1 ? [3, 3, 0, 0] : 0}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      <h4 className="chart-subtitle">Porcentaje de reseñas positivas por {unit}</h4>
      <div className="chart-box" style={{ height: 190 }}>
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 12, right: 16, bottom: 0, left: -8 }}>
            <CartesianGrid vertical={false} stroke={CHART.grid} />
            <XAxis dataKey="shortLabel" tick={{ fill: CHART.tick, fontSize: 11 }} stroke={CHART.axis} tickLine={false} minTickGap={16} />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tickFormatter={(v: number) => `${v} %`}
              tick={{ fill: CHART.tick, fontSize: 11 }}
              stroke={CHART.axis}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              content={(p) => (
                <ChartTooltip {...p} label={p.payload?.[0]?.payload?.label} formatValue={(v) => fmtPct(v)} />
              )}
            />
            <Line
              type="monotone"
              dataKey="positivePctOrNull"
              name="% positivas"
              stroke={SENTIMENT_COLORS.Positive}
              strokeWidth={2}
              dot={data.length <= 40 ? { r: 3, strokeWidth: 2, stroke: CHART.surface } : false}
              activeDot={{ r: 5, stroke: CHART.surface, strokeWidth: 2 }}
              connectNulls={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
