import { useState } from "react";
import type { DateRange } from "../types";
import { toInputDate } from "../utils/format";

type Props = {
  value: DateRange;
  onChange: (r: DateRange) => void;
};

const PRESETS = [
  { key: "all", label: "Todo", days: null },
  { key: "30", label: "Últimos 30 días", days: 30 },
  { key: "90", label: "Últimos 90 días", days: 90 },
  { key: "365", label: "Último año", days: 365 },
] as const;

type PresetKey = (typeof PRESETS)[number]["key"];

/** Rango que termina hoy y empieza hace days días (en formato de <input type="date">). */
function lastDays(days: number): DateRange {
  const from = new Date();
  from.setDate(from.getDate() - days);
  return { startDate: toInputDate(from), endDate: toInputDate(new Date()) };
}

/** Filtro temporal único que afecta a todos los gráficos, tablas y al reporte PDF. */
export default function DateFilterBar({ value, onChange }: Props) {
  const [today] = useState(() => toInputDate(new Date()));
  const [preset, setPreset] = useState<PresetKey | null>(!value.startDate && !value.endDate ? "all" : null);

  const applyPreset = (key: PresetKey, days: number | null) => {
    setPreset(key);
    if (days === null) return onChange({ startDate: "", endDate: "" });
    onChange(lastDays(days));
  };

  const setField = (field: keyof DateRange, v: string) => {
    setPreset(null);
    onChange({ ...value, [field]: v });
  };

  return (
    <div className="filter-bar card" role="group" aria-label="Periodo de análisis">
      <span className="filter-title">Periodo</span>
      <div className="segmented-control">
        {PRESETS.map((p) => (
          <button
            key={p.key}
            type="button"
            className={preset === p.key ? "active" : ""}
            aria-pressed={preset === p.key}
            onClick={() => applyPreset(p.key, p.days)}
          >
            {p.label}
          </button>
        ))}
      </div>
      <label className="date-field">
        Desde
        <input
          type="date"
          className="input"
          value={value.startDate}
          max={value.endDate || today}
          onChange={(e) => setField("startDate", e.target.value)}
        />
      </label>
      <label className="date-field">
        Hasta
        <input
          type="date"
          className="input"
          value={value.endDate}
          min={value.startDate || undefined}
          max={today}
          onChange={(e) => setField("endDate", e.target.value)}
        />
      </label>
    </div>
  );
}
