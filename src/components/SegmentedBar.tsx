import { fmtInt, fmtPct } from "../utils/format";

export type Segment = { key: string; label: string; value: number; color: string };

type Props = {
  segments: Segment[];
  /** Etiqueta accesible del conjunto */
  ariaLabel: string;
  compact?: boolean;
};

/**
 * Barra segmentada al 100 % para mostrar partes de un todo (≤ 6 categorías).
 * Cada segmento lleva su porcentaje cuando cabe y la leyenda repite valor y porcentaje,
 * de modo que la identidad nunca depende solo del color.
 */
export default function SegmentedBar({ segments, ariaLabel, compact = false }: Props) {
  const total = segments.reduce((s, x) => s + x.value, 0);

  return (
    <div className={`segmented ${compact ? "compact" : ""}`}>
      <div className="segmented-bar" role="img" aria-label={ariaLabel}>
        {total === 0 ? (
          <div className="segmented-empty">Sin datos</div>
        ) : (
          segments
            .filter((s) => s.value > 0)
            .map((s) => {
              const pct = (s.value / total) * 100;
              return (
                <div
                  key={s.key}
                  className="segmented-part"
                  style={{ flexGrow: s.value, background: s.color }}
                  title={`${s.label}: ${fmtInt(s.value)} (${fmtPct(pct)})`}
                >
                  {pct >= 9 && <span>{fmtPct(pct, 0)}</span>}
                </div>
              );
            })
        )}
      </div>
      {!compact && (
        <ul className="segmented-legend">
          {segments.map((s) => (
            <li key={s.key}>
              <span className="legend-swatch" style={{ background: s.color }} />
              <span className="legend-label">{s.label}</span>
              <strong>{fmtInt(s.value)}</strong>
              <span className="legend-pct">{total > 0 ? fmtPct((s.value / total) * 100) : "—"}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
