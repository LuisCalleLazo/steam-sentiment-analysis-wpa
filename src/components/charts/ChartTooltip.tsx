import { fmtInt } from "../../utils/format";

type PayloadItem = {
  value?: unknown;
  name?: unknown;
  color?: string;
  dataKey?: unknown;
};

type Props = {
  active?: boolean;
  payload?: ReadonlyArray<PayloadItem>;
  label?: unknown;
  /** Formateador del valor de cada serie */
  formatValue?: (value: number, name: string) => string;
  /** Muestra el total de las series apiladas */
  showTotal?: boolean;
};

/** Tooltip con el estilo del dashboard: valores en tinta, color solo como marca. */
export default function ChartTooltip({ active, payload, label, formatValue, showTotal }: Props) {
  if (!active || !payload || payload.length === 0) return null;
  const items = payload.filter((p) => p.value !== undefined && p.value !== null);
  const total = items.reduce((sum, p) => sum + (Number(p.value) || 0), 0);

  return (
    <div className="chart-tooltip">
      {label !== undefined && label !== null && <div className="chart-tooltip-title">{String(label)}</div>}
      {items.map((p) => (
        <div key={String(p.dataKey ?? p.name)} className="chart-tooltip-row">
          <span className="chart-tooltip-swatch" style={{ background: p.color }} />
          <span className="chart-tooltip-name">{String(p.name)}</span>
          <strong>{formatValue ? formatValue(Number(p.value), String(p.name)) : fmtInt(Number(p.value))}</strong>
        </div>
      ))}
      {showTotal && items.length > 1 && (
        <div className="chart-tooltip-row total">
          <span className="chart-tooltip-name">Total</span>
          <strong>{fmtInt(total)}</strong>
        </div>
      )}
    </div>
  );
}
