import { useMemo, useState } from "react";

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function yearOf(iso) {
  return new Date(iso + "T00:00:00").getFullYear();
}

export default function TimelineModal({ open, onClose, events, onPickYear }) {
  const years = useMemo(() => {
    const ys = events
      .map((e) => yearOf(e.dateISO))
      .filter((y) => Number.isFinite(y));
    ys.sort((a, b) => a - b);
    return ys;
  }, [events]);

  const minYear = years.length ? years[0] : new Date().getFullYear();
  const maxYear = years.length ? years[years.length - 1] : minYear;

  const [year, setYear] = useState(minYear);

  // Cuando se abre, ajusta al rango
  const safeYear = clamp(year, minYear, maxYear);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* overlay */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />

      {/* modal */}
      <div className="absolute left-1/2 top-16 w-[min(980px,92vw)] -translate-x-1/2">
        <div className="glass rounded-2xl p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-lg font-extrabold text-slate-900">
                Proyección {minYear}–{maxYear} (Timeline)
              </div>
              <div className="text-sm text-slate-600 mt-1">
                Ajusta el año para filtrar eventos según tu dataset actual.
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className="text-xs font-semibold px-3 py-1 rounded-full"
                style={{
                  background: "rgba(20,184,166,0.12)",
                  color: "var(--accent)",
                  border: "1px solid rgba(20,184,166,0.18)",
                }}
              >
                YEAR: {safeYear}
              </span>

              <button
                onClick={onClose}
                className="text-sm font-semibold px-3 py-2 rounded-xl bg-white/70 border border-slate-200 hover:bg-white"
              >
                Cerrar
              </button>
            </div>
          </div>

          {/* slider */}
          <div className="mt-6">
            <input
              type="range"
              min={minYear}
              max={maxYear}
              value={safeYear}
              onChange={(e) => {
                const y = Number(e.target.value);
                setYear(y);
                onPickYear?.(y);
              }}
              className="w-full"
            />

            {/* ticks */}
            <div className="mt-2 flex justify-between text-xs text-slate-500">
              <span>{minYear}</span>
              <span>{Math.round((minYear + maxYear) / 2)}</span>
              <span>{maxYear}</span>
            </div>
          </div>

          {/* resumen */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="card p-4">
              <div className="text-xs text-slate-500">Eventos en {safeYear}</div>
              <div className="mt-1 text-2xl font-extrabold text-slate-900">
                {events.filter((e) => yearOf(e.dateISO) === safeYear).length}
              </div>
            </div>

            <div className="card p-4">
              <div className="text-xs text-slate-500">Total eventos</div>
              <div className="mt-1 text-2xl font-extrabold text-slate-900">
                {events.length}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
