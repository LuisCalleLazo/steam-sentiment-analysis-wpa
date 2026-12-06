export type SectionKey = "summary" | "models" | "reviews";

type Props = {
  value: SectionKey;
  onChange: (key: SectionKey) => void;
  pendingModels: number;
  reviewCount: number;
};

/** Pestañas que ordenan el panel del juego: resumen general, modelos y reseñas. */
export default function SectionTabs({ value, onChange, pendingModels, reviewCount }: Props) {
  const tabs: Array<{ key: SectionKey; label: string; badge?: string }> = [
    { key: "summary", label: "Resumen general" },
    { key: "models", label: "Modelos de análisis", badge: pendingModels > 0 ? `${pendingModels} pendientes` : "3" },
    { key: "reviews", label: "Reseñas", badge: reviewCount.toLocaleString("es-ES") },
  ];

  return (
    <nav className="section-tabs" role="tablist" aria-label="Secciones del análisis">
      {tabs.map((t) => (
        <button
          key={t.key}
          type="button"
          role="tab"
          aria-selected={value === t.key}
          className={value === t.key ? "active" : ""}
          onClick={() => onChange(t.key)}
        >
          {t.label}
          {t.badge && <span className="tab-badge">{t.badge}</span>}
        </button>
      ))}
    </nav>
  );
}
