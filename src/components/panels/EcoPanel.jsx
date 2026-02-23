import { BlockMath } from "react-katex";
import { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";
import * as XLSX from "xlsx";

/**
 * Datos (MM) anuales
 * - EXP_TI_MM: Exportaciones de TI
 * - IDE_TI_MM: Inversión Extranjera Directa TI
 * - VAB_MM:    Valor Agregado Bruto TI
 * - PIB_MM:    PIB nominal
 */
const ECO_BY_YEAR = {
  2020: { label: "2020", EXP_TI_MM: 82.49, IDE_TI_MM: 3.57, VAB_MM: 2310.19, PIB_MM: 95865.5 },  // PIB BCE real 2020
  2021: { label: "2021", EXP_TI_MM: 73.23, IDE_TI_MM: 45.21, VAB_MM: 2310.11, PIB_MM: 107179.1 },  // PIB BCE real 2021
  2022: { label: "2022", EXP_TI_MM: 72.94, IDE_TI_MM: 18.03, VAB_MM: 2483.29, PIB_MM: 116133.1 },
  2023: { label: "2023", EXP_TI_MM: 96.83, IDE_TI_MM: 37.96, VAB_MM: 2469.6, PIB_MM: 121147.1 },
  2024: { label: "2024", EXP_TI_MM: 94.85, IDE_TI_MM: 103.69, VAB_MM: 2979.27, PIB_MM: 124676.1 },
  2025: { label: "2025", EXP_TI_MM: 125.79, IDE_TI_MM: 26.62, VAB_MM: 3079.27, PIB_MM: 135582.4 },
};

const years = Object.keys(ECO_BY_YEAR).map(Number);

/** helpers */
const r6 = (x) => Number(x.toFixed(6));
const r3 = (x) => Number(x.toFixed(3));
const pct3 = (x) => Number((x * 100).toFixed(3));
const fmtMM = (x) => String(Number(x).toFixed(2)).replace(".", ",");

/** Mapa de archivos XLSX — uno por variable */
const ECO_XLSX_FILES = {
  exp_ti: { label: "EXP TI — Total anual", path: "/dataEco/exp_ti.xlsx" },
  ide_ti: { label: "IDE TI — Total anual", path: "/dataEco/ide_ti.xlsx" },
  vab: { label: "VAB (MM)", path: "/dataEco/vab.xlsx" },
  pib: { label: "PIB Nominal (MM)", path: "/dataEco/pib.xls" },
};

/** helpers XLSX */
const norm = (v) => String(v ?? "").trim();

function findBestHeaderRow(data, scanRows = 120) {
  const limit = Math.min(data.length, scanRows);

  // ── Helper: cuenta celdas numéricas en una fila ──
  const countNums = (row) =>
    (Array.isArray(row) ? row : []).reduce((acc, cell) => {
      const v = norm(cell);
      return acc + (v !== "" && !isNaN(Number(v.replace(",", "."))) ? 1 : 0);
    }, 0);

  // ── Calcula cuántas filas con números siguen a candidate ──
  const numericRowsAfter = (idx, check = 5) => {
    let count = 0;
    for (let k = idx + 1; k < Math.min(data.length, idx + 1 + check); k++) {
      if (countNums(data[k]) >= 2) count++;
    }
    return count;
  };

  let bestIdx = 0;
  let bestScore = -1;

  for (let i = 0; i < limit; i++) {
    const row = Array.isArray(data[i]) ? data[i] : [];
    const rowText = row.map(norm).join(" ").toLowerCase();

    // Celdas no vacías
    const filled = row.reduce((acc, cell) => acc + (norm(cell) ? 1 : 0), 0);

    // Palabras clave de encabezado de tabla
    const hasKeyword =
      rowText.includes("total") || rowText.includes("pib") ||
      rowText.includes("vab") || rowText.includes("ide") ||
      rowText.includes("export") || rowText.includes("año") ||
      rowText.includes("sector") || rowText.includes("actividad") ||
      rowText.includes("trimestre") || rowText.includes("semestre") ||
      rowText.includes("millones");

    // ✅ Señal fuerte: la fila contiene al menos un año 2015-2029
    const hasYear = /\b(201[5-9]|202[0-9])\b/.test(rowText);

    // ✅ Señal fuerte: tiene etiquetas de trimestre (I, II, III, IV como celdas)
    const hasTrimLabel = row.some((c) => /^(I{1,3}V?|IV)\s*(trim|t)/i.test(norm(c)));

    // Penalización fuerte: filas de notas al pie (empiezan con paréntesis o "fuente:")
    const isFootnote =
      /^\s*(\([\d*]\)|fuente|nota|source|\*)/i.test(rowText) ||
      row.filter((c) => norm(c)).length <= 1; // fila con 1 sola celda = probable nota

    if (isFootnote) continue;

    // Puntaje base
    let score = filled;
    if (hasKeyword) score += 3;
    if (hasYear) score += 8;   // candidato muy probable de encabezado
    if (hasTrimLabel) score += 6;

    // Bonus: si las filas siguientes tienen datos numéricos, es muy probable que sea el header
    const numBonus = numericRowsAfter(i) * 4;
    score += numBonus;

    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }

  return bestIdx;
}


function buildTableFromSheet(ws, maxRows = 160) {
  const data = XLSX.utils.sheet_to_json(ws, { header: 1, blankrows: false });
  if (!data || data.length === 0) return { headers: [], rows: [] };

  const headerRowIndex = findBestHeaderRow(data, 160);
  const headerRow = Array.isArray(data[headerRowIndex]) ? data[headerRowIndex] : [];
  const colCount = Math.max(1, headerRow.length);

  const headers = Array.from({ length: colCount }, (_, j) => {
    const h = norm(headerRow[j]);
    return h ? h : `Col ${j + 1}`;
  });

  const rows = data
    .slice(headerRowIndex + 1)
    .map((r) => (Array.isArray(r) ? r : []))
    .filter((r) => r.some((c) => norm(c)))
    .map((r) => Array.from({ length: colCount }, (_, j) => r[j]))
    .slice(0, maxRows);

  return { headers, rows };
}

/* ─────────────────────────────────────────────
   Componente reutilizable: panel XLSX integrado
───────────────────────────────────────────── */
function XlsxPanel({ fileKey, loadingXlsx, xlsxError, sheets, activeSheet, table, onReload, onChangeSheet, onClose }) {
  const fileInfo = ECO_XLSX_FILES[fileKey] ?? {};
  return (
    <div className="mt-4 rounded-2xl border border-slate-200 bg-white/90 shadow-sm overflow-hidden">
      {/* cabecera */}
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3 flex-wrap">
        <div>
          <span className="text-slate-900 font-bold text-sm">{fileInfo.label} — Datos XLSX</span>
          {activeSheet && (
            <span className="ml-2 text-xs text-slate-500">· Hoja: <b>{activeSheet}</b></span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <a
            href={fileInfo.path}
            download
            className="text-xs font-semibold px-3 py-1 rounded-full border
                       bg-[color:var(--primary)]/10 text-[color:var(--primary)]
                       border-[color:var(--primary)]/30 hover:bg-[color:var(--primary)]/20 transition"
          >
            Descargar XLSX
          </a>
          <button
            onClick={onReload}
            disabled={loadingXlsx}
            className="text-xs font-semibold px-3 py-1 rounded-full border bg-white text-slate-700 border-slate-200 hover:bg-slate-50 transition"
          >
            {loadingXlsx ? "Cargando…" : "Recargar"}
          </button>
          <button
            onClick={onClose}
            className="text-xs font-semibold px-3 py-1 rounded-full border bg-slate-900 text-white border-slate-800 hover:bg-slate-800 transition"
          >
            Cerrar
          </button>
        </div>
      </div>

      <div className="p-4 bg-white">
        {/* selector de hoja — siempre visible si hay hojas */}
        {sheets.length > 0 && (
          <div className="mb-3 flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-slate-600">📋 Hoja:</span>
            <select
              value={activeSheet}
              onChange={(e) => onChangeSheet(e.target.value)}
              className="text-xs px-3 py-1 rounded-lg border bg-white text-slate-700 border-slate-300 shadow-sm max-w-xs"
            >
              {sheets.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <span className="text-xs text-slate-400">
              ({sheets.length} {sheets.length === 1 ? "hoja" : "hojas"} · primeras 180 filas)
            </span>
          </div>
        )}

        {/* error */}
        {xlsxError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {xlsxError}
            <div className="mt-1 text-xs text-red-600">
              Verifica que el archivo exista en <b>public/dataEco/</b> con el nombre exacto.
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 overflow-auto max-h-[500px]">
            <table className="min-w-full text-sm">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200">
                <tr>
                  {table.headers.map((h, idx) => (
                    <th key={`h-${idx}`} className="text-left px-3 py-2 font-semibold text-slate-800 whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((r, i) => (
                  <tr key={`r-${i}`} className={i % 2 ? "bg-slate-50/40" : "bg-white"}>
                    {table.headers.map((_, j) => (
                      <td key={`c-${i}-${j}`} className="px-3 py-2 text-slate-800 whitespace-nowrap">
                        {r?.[j] !== undefined && r?.[j] !== null ? String(r[j]) : ""}
                      </td>
                    ))}
                  </tr>
                ))}
                {table.rows.length === 0 && !loadingXlsx && (
                  <tr>
                    <td className="px-3 py-4 text-slate-500" colSpan={Math.max(1, table.headers.length)}>
                      No hay filas para mostrar.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Panel principal ECO
───────────────────────────────────────────── */
export default function EcoPanel() {
  const [year, setYear] = useState(2020);
  const [showCalc, setShowCalc] = useState(true);

  // XLSX — estado compartido; openKey indica qué variable está abierta
  const [openKey, setOpenKey] = useState(null);
  const [loadedKey, setLoadedKey] = useState(null);
  const [loadingXlsx, setLoadingXlsx] = useState(false);
  const [xlsxError, setXlsxError] = useState("");
  const [wb, setWb] = useState(null);
  const [sheets, setSheets] = useState([]);
  const [activeSheet, setActiveSheet] = useState("");
  const [table, setTable] = useState({ headers: [], rows: [] });

  const d = ECO_BY_YEAR[year];
  const colors = ["#0ea5e9", "#22c55e", "#6366f1", "#f59e0b"];

  const calc = useMemo(() => {
    const IDE = r6(d.IDE_TI_MM / d.PIB_MM);
    const VAB = r6(d.VAB_MM / d.PIB_MM);
    const EXP = r6(d.EXP_TI_MM / d.PIB_MM);
    const ECO = r6(IDE + VAB + EXP);
    const ECO_PCT = r3(ECO * 100);
    return { IDE, VAB, EXP, ECO, IDE_PCT: pct3(IDE), VAB_PCT: pct3(VAB), EXP_PCT: pct3(EXP), ECO_PCT };
  }, [d]);

  const chartPct = [
    { name: "IDE/PIB", value: calc.IDE_PCT },
    { name: "VAB/PIB", value: calc.VAB_PCT },
    { name: "EXP/PIB", value: calc.EXP_PCT },
    { name: "ECO Total", value: calc.ECO_PCT },
  ];

  /* ── Selección inteligente de hoja según variable ── */
  const pickPreferredSheet = (sheetNames, key) => {
    const lower = (s) => s.toLowerCase();

    // Palabras clave por variable
    const hints = {
      vab: ["vab", "valor agre", "sector", "actividad", "ciiu", "produccion", "producción"],
      ide: ["ide", "inversion", "inversión", "ied", "rama", "sector"],
      ide_ti: ["ide", "inversion", "inversión", "ied", "rama", "sector"],
      exp_ti: ["export", "servicio", "balanza", "cuenta"],
      pib: ["pib", "producto", "cuentas", "nominal", "corriente"],
    };
    const keywords = hints[key] ?? [];

    // 1. Buscar hoja cuyo nombre contenga una de las palabras clave
    for (const kw of keywords) {
      const match = sheetNames.find((s) => lower(s).includes(kw));
      if (match) return match;
    }
    // 2. Fallback clásico
    if (sheetNames.includes("Series")) return "Series";
    if (sheetNames.includes("3. Series")) return "3. Series";
    // 3. Primera hoja
    return sheetNames[0];
  };

  /* ── Carga el XLSX de la variable indicada ── */
  const loadXlsxForKey = async (key) => {
    const filePath = ECO_XLSX_FILES[key]?.path;
    if (!filePath) return;

    setLoadingXlsx(true);
    setXlsxError("");
    setWb(null); setSheets([]); setActiveSheet(""); setTable({ headers: [], rows: [] });

    try {
      const res = await fetch(filePath);
      if (!res.ok) throw new Error(`No se pudo cargar ${filePath}. HTTP ${res.status}`);

      const wbLocal = XLSX.read(await res.arrayBuffer(), { type: "array" });
      const sheetNames = wbLocal.SheetNames || [];
      if (sheetNames.length === 0) throw new Error("El XLSX no tiene hojas.");

      setWb(wbLocal);
      setSheets(sheetNames);

      const preferred = pickPreferredSheet(sheetNames, key);
      setActiveSheet(preferred);
      const { headers, rows } = buildTableFromSheet(wbLocal.Sheets[preferred], 180);
      setTable({ headers, rows });
      setLoadedKey(key);
    } catch (e) {
      setXlsxError(e?.message || "Error al leer el XLSX.");
      setLoadedKey(null);
    } finally {
      setLoadingXlsx(false);
    }
  };

  const changeSheet = (name) => {
    if (!wb) return;
    setActiveSheet(name);
    const { headers, rows } = buildTableFromSheet(wb.Sheets[name], 180);
    setTable({ headers, rows });
  };

  const handleOpenXlsx = async (key) => {
    if (openKey === key) { setOpenKey(null); return; }
    setOpenKey(key);
    if (loadedKey !== key) await loadXlsxForKey(key);
  };

  /* ── Propiedades comunes del XlsxPanel ── */
  const xlsxPanelProps = { loadingXlsx, xlsxError, sheets, activeSheet, table, onChangeSheet: changeSheet, onClose: () => setOpenKey(null) };

  /* ── Interpretaciones del índice ECO por año ── */
  const ECO_INTERP = {
    2020: {
      icon: "🟡",
      color: "amber",
      titulo: "Impacto COVID-19: economía se contrae pero el sector TIC se mantiene",
      texto: `El índice ECO de ${calc.ECO_PCT} % para 2020 refleja el contexto de la pandemia: el PIB nominal ecuat oriano cayó a USD 95 865,5 MM (mínimo decenal), mientras los componentes TIC mostraron resiliencia. ` +
        `La IDE TI fue mínima (USD 3,57 MM) por la contracción global de inversiones, pero el VAB TIC ` +
        `se mantuvo en USD 2 310,2 MM y las exportaciones TIC alcanzaron USD 82,5 MM, impulsadas por la ` +
        `acelerada digitalización de servicios durante el confinamiento. El peso relativo del sector TIC ` +
        `dentro de la economía fue el más alto del período justamente porque el PIB total se redujo.`,
    },
    2021: {
      icon: "🟢",
      color: "emerald",
      titulo: "Recuperación económica: el PIB crece más rápido que el sector TIC",
      texto: `Con un ECO de ${calc.ECO_PCT} %, el año 2021 muestra la recuperación económica post-COVID: el PIB ` +
        `nominal subió a USD 107 179,1 MM (+11,8 % respecto a 2020). La IDE TI saltó a USD 45,21 MM ` +
        `(+1 167 %), reflejando el retorno de la inversión extranjera al sector TIC. Sin embargo, la ` +
        `caída del índice ECO respecto a 2020 indica que la economía general creció más rápido que el ` +
        `sector digital, reduciendo su peso relativo.`,
    },
    2022: {
      icon: "🔵",
      color: "sky",
      titulo: "Consolidación: el sector TIC crece pero pierde peso relativo",
      texto: `El ECO de ${calc.ECO_PCT} % en 2022 evidencia que si bien el VAB TIC creció a USD 2 483,3 MM ` +
        `(+7,5 % vs 2021), el PIB nominal también se expandió a USD 116 133,1 MM (+8,4 %). La IDE TI ` +
        `descendió a USD 18,03 MM y las exportaciones TIC cayeron levemente a USD 72,9 MM. El índice ` +
        `continua su tendencia decreciente, señalando que la digitalización avanza, pero no ` +
        `suficientemente rápido para ganar participación en la economía total.`,
    },
    2023: {
      icon: "🟣",
      color: "violet",
      titulo: "Mínimo del período: mayor PIB pero VAB TIC decrece",
      texto: `El ECO de ${calc.ECO_PCT} % es el valor más bajo del período analizado. El VAB TIC cayó a ` +
        `USD 2 469,6 MM (−0,6 % vs 2022), posiblemente por reclasificaciones en las Cuentas Nacionales. ` +
        `A pesar de que las exportaciones TIC se recuperaron a USD 96,8 MM (+32,8 %) y la IDE TI ` +
        `repuntó a USD 37,96 MM, el crecimiento del PIB a USD 121 147,1 MM dominan el resultado. ` +
        `Este año revela la necesidad de políticas que aceleren el crecimiento del VAB TIC.`,
    },
    2024: {
      icon: "🟠",
      color: "orange",
      titulo: "Máximo del período: boom de inversión y VAB TIC estimado",
      texto: `Con un ECO de ${calc.ECO_PCT} % (el más alto del período), 2024 se destaca por la IDE TI de ` +
        `USD 103,69 MM, la mayor registrada, lo que refleja un fuerte interés inversor en el sector TIC ` +
        `ecuatoriano. El VAB TIC estimado alcanza USD 2 979,3 MM (+20,6 %). ⚠️ Nota: los datos de VAB e IDE ` +
        `son preliminares o estimados y están sujetos a revisión oficial del BCE.`,
    },
    2025: {
      icon: "⏳",
      color: "slate",
      titulo: "Proyección: exportaciones TIC alcanzan su máximo histórico",
      texto: `El ECO proyectado de ${calc.ECO_PCT} % para 2025 muestra una leve caída respecto a 2024, explicada ` +
        `por la reducción de la IDE TI a USD 26,62 MM. Sin embargo, las exportaciones TIC alcanzan ` +
        `su máximo histórico: USD 125,79 MM (+32,7 %), y el VAB TIC proyectado sube a USD 3 079,3 MM. ` +
        `⚠️ Todos los valores de 2025 son proyecciones y están sujetos a revisión oficial.`,
    },
  };

  const interp = ECO_INTERP[year];
  const interpColors = {
    amber: { bg: "bg-amber-50", border: "border-amber-300", title: "text-amber-900", text: "text-amber-800" },
    emerald: { bg: "bg-emerald-50", border: "border-emerald-300", title: "text-emerald-900", text: "text-emerald-800" },
    sky: { bg: "bg-sky-50", border: "border-sky-300", title: "text-sky-900", text: "text-sky-800" },
    violet: { bg: "bg-violet-50", border: "border-violet-300", title: "text-violet-900", text: "text-violet-800" },
    orange: { bg: "bg-orange-50", border: "border-orange-300", title: "text-orange-900", text: "text-orange-800" },
    slate: { bg: "bg-slate-50", border: "border-slate-300", title: "text-slate-900", text: "text-slate-700" },
  };
  const ic = interpColors[interp?.color] ?? interpColors.slate;

  return (
    <div className="rounded-2xl bg-white/70 border border-slate-200 p-6 shadow-sm">

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-slate-900">ECO — Economía Digital (IDE, VAB, EXP)</h2>
          <p className="text-sm text-slate-700 mt-1">
            Selecciona el año para ver la tabla, el cálculo y el porcentaje resultante.
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full border bg-white/70 text-slate-700 border-slate-200">
          {d.label}
        </span>
      </div>

      {/* Selector de años */}
      <div className="mt-4 flex gap-2 flex-wrap">
        {years.map((y) => {
          const active = y === year;
          return (
            <button
              key={y}
              onClick={() => setYear(y)}
              className={[
                "text-xs font-semibold px-3 py-1 rounded-full border transition",
                active
                  ? "bg-[color:var(--primary)] text-white border-transparent"
                  : "bg-white/70 text-slate-700 border-slate-200 hover:bg-white",
              ].join(" ")}
            >
              {y}
            </button>
          );
        })}
      </div>

      {/* Tabla valores base */}
      <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white/70">
        <div className="grid grid-cols-[1fr,160px]">
          <div className="px-4 py-3 text-sm font-semibold text-slate-800 bg-slate-50 border-b border-slate-200">
            Variables base (MM)
          </div>
          <div className="px-4 py-3 text-sm font-semibold text-slate-800 bg-slate-50 border-b border-slate-200 border-l text-center">
            {d.label}
          </div>

          {[
            ["EXP TI (MM) — Total anual", d.EXP_TI_MM],
            ["IDE TI (MM) — Total anual", d.IDE_TI_MM],
            ["VAB (MM)", d.VAB_MM],
            ["PIB Nominal (MM)", d.PIB_MM],
          ].map(([name, val], i) => (
            <div key={name} className="contents">
              <div className={["px-4 py-3 text-sm text-slate-800 border-b border-slate-200", i % 2 === 1 ? "bg-slate-50/60" : "bg-white/60"].join(" ")}>
                {name}
              </div>
              <div className={["px-4 py-3 text-sm text-slate-900 border-b border-slate-200 border-l text-right tabular-nums", i % 2 === 1 ? "bg-slate-50/60" : "bg-white/60"].join(" ")}>
                {fmtMM(val)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ⚠️ Banner proyección 2024 / 2025 */}
      {(year === 2024 || year === 2025) && (
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3">
          <span className="mt-0.5 text-amber-500 text-lg leading-none">⚠️</span>
          <div className="text-sm text-amber-800">
            <span className="font-semibold">Datos estimados / proyectados ({year}). </span>
            El VAB de TI registra un incremento significativo respecto a años anteriores
            {year === 2024
              ? " (de 2 469,6 MM en 2023 a 2 979,3 MM en 2024, +20,7 %)"
              : " (de 2 979,3 MM en 2024 a 3 079,3 MM en 2025, +3,4 %)"}
            . Los valores de <strong>VAB</strong> e <strong>IDE</strong> pueden corresponder a cifras
            preliminares o proyecciones del BCE / SUPERTEL y están sujetos a revisión oficial.
          </div>
        </div>
      )}

      {/* Cálculo */}
      <div className="mt-5 flex items-center justify-between">
        <div className="text-sm font-semibold text-slate-900">Cálculo</div>
        <button
          onClick={() => setShowCalc((s) => !s)}
          className="text-xs font-semibold px-3 py-1 rounded-full border bg-white/70 text-slate-700 border-slate-200 hover:bg-white transition"
        >
          {showCalc ? "Ocultar cálculo" : "Ver cálculo"}
        </button>
      </div>

      {showCalc && (
        <div className="mt-3 rounded-2xl border border-slate-200 bg-white/70 p-4">
          <div className="flex flex-col items-center gap-4">
            {/* Fórmula general + explicación */}
            <div className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
              <BlockMath math={"ECO = \\frac{IDE_{TI}}{PIB} + \\frac{VAB_{TIC}}{PIB} + \\frac{EXP_{TI}}{PIB}"} />

              {/* Explicación de la fórmula y del denominador PIB */}
              <div className="mt-3 space-y-2 text-sm text-slate-700 leading-relaxed border-t border-slate-200 pt-3">
                <p>
                  <span className="font-semibold text-slate-900">¿Qué mide la fórmula?</span>{" "}
                  El índice <strong>ECO</strong> cuantifica el peso relativo de la economía digital
                  dentro de la economía nacional. Se obtiene sumando tres ratios que relacionan
                  cada componente TIC con el tamaño total de la economía.
                </p>
                <p>
                  <span className="font-semibold text-slate-900">¿Por qué se divide por el PIB Nominal?</span>{" "}
                  El PIB Nominal es el denominador común porque representa el valor total de todos los
                  bienes y servicios producidos en el país en un año a precios corrientes. Dividir cada
                  variable TIC entre el PIB <em>normaliza</em> los valores y los hace comparables entre
                  distintos años (independientemente de la inflación o el crecimiento económico general)
                  y también entre países. Así, el índice ECO expresa qué fracción de la economía
                  corresponde a cada componente digital.
                </p>
              </div>
            </div>

            {/* ── Procedimiento por variable ── */}
            <div className="w-full">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 text-center">
                Procedimiento para obtener cada dato — {year}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                {/* ─ IDE TI ─ */}
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 flex flex-col gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-xs font-bold text-emerald-800">IDE TI</span>
                    <span className="ml-auto text-xs font-mono font-bold text-emerald-700">{fmtMM(d.IDE_TI_MM)} MM</span>
                  </div>
                  <p className="text-xs text-emerald-900 leading-relaxed">
                    Tabla <strong>IED por Rama de Actividad</strong> del BCE — fila{" "}
                    <em>"Transporte, almacenamiento y comunicaciones"</em>.
                    Los valores están en <strong>miles de USD</strong>.
                  </p>
                  {/* Procedimiento */}
                  <div className="rounded-lg bg-emerald-100/70 border border-emerald-200 px-3 py-2 text-xs text-emerald-900 font-mono leading-relaxed">
                    <div className="font-semibold mb-1 text-emerald-700 font-sans">Procedimiento:</div>
                    Valor anual de la tabla (miles USD)<br />
                    ÷ 1 000 = millones USD (MM)<br />
                    <span className="mt-1 block text-emerald-800 font-bold">
                      = {fmtMM(d.IDE_TI_MM * 1000)} miles USD ÷ 1 000<br />
                      = <span className="text-emerald-900">{fmtMM(d.IDE_TI_MM)} MM</span>
                    </span>
                  </div>
                </div>

                {/* ─ VAB TIC ─ */}
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3 flex flex-col gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-block w-2 h-2 rounded-full bg-indigo-500" />
                    <span className="text-xs font-bold text-indigo-800">VAB TIC</span>
                    <span className="ml-auto text-xs font-mono font-bold text-indigo-700">{fmtMM(d.VAB_MM)} MM</span>
                  </div>
                  <p className="text-xs text-indigo-900 leading-relaxed">
                    Tabla <strong>VAB por sector</strong> — Cuentas Nacionales Anuales del BCE.
                    Columna 27: <em>"Actividades postales, correo, comunicaciones e información"</em>{" "}
                    (CIIU Rev. 4, sección J).
                  </p>
                  {/* Procedimiento */}
                  <div className="rounded-lg bg-indigo-100/70 border border-indigo-200 px-3 py-2 text-xs text-indigo-900 font-mono leading-relaxed">
                    <div className="font-semibold mb-1 text-indigo-700 font-sans">Procedimiento:</div>
                    Lectura directa del valor anual<br />
                    de la columna 27, fila {year}{(year >= 2024) ? " (p)" : ""}.<br />
                    <span className="mt-1 block text-indigo-800 font-bold">
                      = <span className="text-indigo-900">{fmtMM(d.VAB_MM)} MM</span>
                    </span>
                  </div>
                </div>

                {/* ─ EXP TI ─ */}
                <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3 flex flex-col gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-block w-2 h-2 rounded-full bg-sky-500" />
                    <span className="text-xs font-bold text-sky-800">EXP TI</span>
                    <span className="ml-auto text-xs font-mono font-bold text-sky-700">{fmtMM(d.EXP_TI_MM)} MM</span>
                  </div>
                  <p className="text-xs text-sky-900 leading-relaxed">
                    Tabla <strong>Balanza de Pagos — Cuenta de Servicios</strong> del BCE.
                    Fila <em>"Servicios de Telecomunicaciones, Informática e Información"</em>,
                    columna <strong>Crédito</strong> (exportaciones).
                  </p>
                  {/* Procedimiento */}
                  <div className="rounded-lg bg-sky-100/70 border border-sky-200 px-3 py-2 text-xs text-sky-900 font-mono leading-relaxed">
                    <div className="font-semibold mb-1 text-sky-700 font-sans">Procedimiento:</div>
                    Suma de los 4 trimestres:<br />
                    Q1 + Q2 + Q3 + Q4<br />
                    (valores en millones USD)<br />
                    <span className="mt-1 block text-sky-800 font-bold">
                      = <span className="text-sky-900">{fmtMM(d.EXP_TI_MM)} MM</span>
                    </span>
                  </div>
                </div>

                {/* ─ PIB Nominal ─ */}
                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 flex flex-col gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-block w-2 h-2 rounded-full bg-amber-500" />
                    <span className="text-xs font-bold text-amber-800">PIB Nominal</span>
                    <span className="ml-auto text-xs font-mono font-bold text-amber-700">{fmtMM(d.PIB_MM)} MM</span>
                  </div>
                  <p className="text-xs text-amber-900 leading-relaxed">
                    <strong>Estadísticas del Sector Real</strong> del BCE —
                    Serie Histórica <em>PIB Nominal Anual</em> a precios corrientes.
                    Es el denominador común que normaliza todos los componentes.
                  </p>
                  {/* Procedimiento */}
                  <div className="rounded-lg bg-amber-100/70 border border-amber-200 px-3 py-2 text-xs text-amber-900 font-mono leading-relaxed">
                    <div className="font-semibold mb-1 text-amber-700 font-sans">Procedimiento:</div>
                    Lectura directa del PIB anual<br />
                    (precios corrientes, en MM USD)<br />
                    para el año <strong>{year}</strong>.<br />
                    <span className="mt-1 block text-amber-800 font-bold">
                      = <span className="text-amber-900">{fmtMM(d.PIB_MM)} MM</span>
                    </span>
                  </div>
                </div>

              </div>

              <div className="mt-4 text-center text-xs text-slate-400 font-medium">
                ↓ Con estos valores se realiza la sustitución en la fórmula
              </div>
            </div>

            <div className="w-full max-w-3xl">
              <BlockMath
                math={String.raw`
                \begin{aligned}
                \frac{IDE}{PIB} &= \frac{${fmtMM(d.IDE_TI_MM)}}{${fmtMM(d.PIB_MM)}} = ${calc.IDE}\; (${calc.IDE_PCT}\%)\\[4pt]
                \frac{VAB}{PIB} &= \frac{${fmtMM(d.VAB_MM)}}{${fmtMM(d.PIB_MM)}} = ${calc.VAB}\; (${calc.VAB_PCT}\%)\\[4pt]
                \frac{EXP}{PIB} &= \frac{${fmtMM(d.EXP_TI_MM)}}{${fmtMM(d.PIB_MM)}} = ${calc.EXP}\; (${calc.EXP_PCT}\%)
                \end{aligned}
              `}
              />
            </div>

            <BlockMath math={`ECO = ${calc.IDE} + ${calc.VAB} + ${calc.EXP} = ${calc.ECO}`} />
            <div className="text-sm text-slate-800">
              Resultado en porcentaje: <b className="text-slate-900">{calc.ECO_PCT}%</b>
            </div>

            {/* ── Interpretación del resultado por año ── */}
            {interp && (
              <div className={`w-full rounded-2xl border p-4 ${ic.bg} ${ic.border}`}>
                <div className={`flex items-center gap-2 mb-2`}>
                  <span className="text-xl leading-none">{interp.icon}</span>
                  <span className={`text-sm font-bold ${ic.title}`}>{interp.titulo}</span>
                </div>
                <p className={`text-sm leading-relaxed ${ic.text}`}>{interp.texto}</p>
              </div>
            )}

            {/* Gráfica */}
            <div className="w-full mt-4 rounded-2xl bg-white/70 border border-slate-200 p-4 shadow-sm">
              <div className="text-sm font-semibold text-slate-900 mb-3">
                Porcentajes del cálculo — {year}
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={chartPct} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#475569" />
                  <YAxis stroke="#475569" tickFormatter={(v) => `${v}%`} />
                  <Tooltip formatter={(v) => [`${v}%`, ""]} />
                  <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                    {chartPct.map((entry, index) => (
                      <Cell key={`cell-${entry.name}`} fill={colors[index]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-700">
                {chartPct.map((e, index) => (
                  <div key={`legend-${e.name}`} className="flex items-center gap-2">
                    <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: colors[index] }} />
                    <span className="font-semibold">{e.name}</span>
                    <span className="tabular-nums">({e.value}%)</span>
                  </div>
                ))}
              </div>
            </div>

            {/* ══════════════════════════════════════════════
                Descripción de variables + botones Ver Datos
                ══════════════════════════════════════════════ */}
            <div className="w-full mt-6">
              <h3 className="text-sm font-bold text-slate-900 mb-4 border-b border-slate-200 pb-2">
                📚 Descripción de variables y fuentes de datos
              </h3>

              <div className="flex flex-col gap-6">

                {/* ── EXP TI ── */}
                <div className="rounded-xl border border-slate-200 bg-white/80 p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-sky-500" />
                      <span className="text-sm font-bold text-slate-900">EXP TI (MM) — Total anual</span>
                    </div>
                    <button
                      onClick={() => handleOpenXlsx("exp_ti")}
                      className={[
                        "text-xs font-semibold px-3 py-1 rounded-full border transition duration-200",
                        openKey === "exp_ti"
                          ? "bg-sky-500 text-white border-sky-500"
                          : "bg-sky-50 text-sky-700 border-sky-300 hover:bg-sky-100",
                      ].join(" ")}
                    >
                      {openKey === "exp_ti" ? "Cerrar datos" : "Ver Datos EXP TI"}
                    </button>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed mb-3">
                    Corresponde al total anual de <strong>exportaciones de servicios de Tecnologías de la Información</strong>{" "}
                    expresado en millones de USD (MM). Incluye exportaciones de software, consultoría TI,
                    desarrollo de aplicaciones y otros servicios digitales prestados a no residentes.
                    Fuente: BCE (Balanza de Pagos — Cuenta de Servicios).
                  </p>
                  {/* 🔗 Link fuente */}
                  <a
                    href="https://contenido.bce.fin.ec/documentos/informacioneconomica/SectorExterno/ix_BalanzaPagos.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:text-sky-800 underline underline-offset-2 mb-4 transition"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    BCE — Balanza de Pagos (Exportaciones TIC)
                  </a>
                  <div className="w-full rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                    <img src="/dataEco/img/exp_ti.png" alt="EXP TI" className="w-full h-auto object-contain" />
                  </div>
                  {openKey === "exp_ti" && (
                    <XlsxPanel
                      fileKey="exp_ti"
                      {...xlsxPanelProps}
                      onReload={() => loadXlsxForKey("exp_ti")}
                    />
                  )}
                </div>

                {/* ── IDE TI ── */}
                <div className="rounded-xl border border-slate-200 bg-white/80 p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      <span className="text-sm font-bold text-slate-900">IDE TI (MM) — Total anual</span>
                    </div>
                    <button
                      onClick={() => handleOpenXlsx("ide_ti")}
                      className={[
                        "text-xs font-semibold px-3 py-1 rounded-full border transition duration-200",
                        openKey === "ide_ti"
                          ? "bg-emerald-500 text-white border-emerald-500"
                          : "bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100",
                      ].join(" ")}
                    >
                      {openKey === "ide_ti" ? "Cerrar datos" : "Ver Datos IDE TI"}
                    </button>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed mb-3">
                    <strong>Inversión Extranjera Directa</strong> dirigida al sector de Tecnologías de la Información,
                    expresada en millones de USD (MM). Refleja los flujos netos de capital extranjero destinados a empresas
                    ecuatorianas del sector TI, incluyendo adquisiciones, participaciones accionarias y préstamos
                    intrafirma. Fuente: BCE (Estadísticas de IED por sector económico).
                  </p>
                  {/* 🔗 Link fuente */}
                  <a
                    href="https://contenido.bce.fin.ec/documentos/informacioneconomica/SectorExterno/ix_InversionExtranjeraDirecta.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:text-emerald-800 underline underline-offset-2 mb-4 transition"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    BCE — Inversión Extranjera Directa (IED)
                  </a>
                  <div className="w-full rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                    <img src="/dataEco/img/ide_ti.png" alt="IDE TI" className="w-full h-auto object-contain" />
                  </div>
                  {openKey === "ide_ti" && (
                    <XlsxPanel
                      fileKey="ide_ti"
                      {...xlsxPanelProps}
                      onReload={() => loadXlsxForKey("ide_ti")}
                    />
                  )}
                </div>

                {/* ── VAB ── */}
                <div className="rounded-xl border border-slate-200 bg-white/80 p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-indigo-500" />
                      <span className="text-sm font-bold text-slate-900">VAB (MM) — Valor Agregado Bruto TI</span>
                    </div>
                    <button
                      onClick={() => handleOpenXlsx("vab")}
                      className={[
                        "text-xs font-semibold px-3 py-1 rounded-full border transition duration-200",
                        openKey === "vab"
                          ? "bg-indigo-500 text-white border-indigo-500"
                          : "bg-indigo-50 text-indigo-700 border-indigo-300 hover:bg-indigo-100",
                      ].join(" ")}
                    >
                      {openKey === "vab" ? "Cerrar datos" : "Ver Datos VAB"}
                    </button>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed mb-3">
                    <strong>Valor Agregado Bruto</strong> del sector de Tecnologías de la Información, expresado en
                    millones de USD (MM). Mide la contribución directa del sector TI a la producción nacional,
                    calculado como la diferencia entre el valor de la producción y el consumo intermedio.
                    Fuente: BCE (Cuentas Nacionales — CIIU Rev. 4, sección J, divisiones 58–63).
                  </p>
                  {/* 🔗 Link fuente */}
                  <a
                    href="https://contenido.bce.fin.ec/documentos/informacioneconomica/cuentasnacionales/ix_cuentasnacionalesanuales.html#"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 underline underline-offset-2 mb-4 transition"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    BCE — Cuentas Nacionales Anuales (VAB Sector TIC)
                  </a>
                  <div className="w-full rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                    <img src="/dataEco/img/vab.png" alt="VAB" className="w-full h-auto object-contain" />
                  </div>
                  {openKey === "vab" && (
                    <XlsxPanel
                      fileKey="vab"
                      {...xlsxPanelProps}
                      onReload={() => loadXlsxForKey("vab")}
                    />
                  )}
                </div>

                {/* ── PIB Nominal ── */}
                <div className="rounded-xl border border-slate-200 bg-white/80 p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-500" />
                      <span className="text-sm font-bold text-slate-900">PIB Nominal (MM)</span>
                    </div>
                    <button
                      onClick={() => handleOpenXlsx("pib")}
                      className={[
                        "text-xs font-semibold px-3 py-1 rounded-full border transition duration-200",
                        openKey === "pib"
                          ? "bg-amber-500 text-white border-amber-500"
                          : "bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-100",
                      ].join(" ")}
                    >
                      {openKey === "pib" ? "Cerrar datos" : "Ver Datos PIB Nominal"}
                    </button>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed mb-3">
                    <strong>Producto Interno Bruto nominal</strong> del Ecuador, expresado en millones de USD (MM).
                    Es el denominador común del índice ECO y permite relativizar las variables TI respecto al
                    tamaño total de la economía. Se utiliza el PIB a precios corrientes (nominal), no el PIB real.
                    Fuente: BCE (Cuentas Nacionales Anuales — Publicación No. 24).
                  </p>
                  {/* 🔗 Link fuente */}
                  <a
                    href="https://contenido.bce.fin.ec/documentos/informacioneconomica/SectorReal/ix_SectorRealPrin.html#"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 hover:text-amber-800 underline underline-offset-2 mb-4 transition"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    BCE — Sector Real / PIB Nominal
                  </a>
                  <div className="w-full rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                    <img src="/dataEco/img/pib.png" alt="PIB Nominal" className="w-full h-auto object-contain" />
                  </div>
                  {openKey === "pib" && (
                    <XlsxPanel
                      fileKey="pib"
                      {...xlsxPanelProps}
                      onReload={() => loadXlsxForKey("pib")}
                    />
                  )}
                </div>

              </div>
            </div>
            {/* ════════════════════════════════════════════════════ */}

          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          SECCIÓN ANALÍTICA: ¿Por qué la digitalización está estancada?
          ══════════════════════════════════════════════════════════ */}
      {(() => {
        const ANALISIS = {
          2020: {
            tesis: `El COVID-19 expuso la fragilidad estructural del modelo digital ecuatoriano: el ECO sube a ${calc.ECO_PCT}% no porque la economía digital crezca, sino porque el PIB total colapsa. Es un espejismo estadístico.`,
            barreras: [
              { icono: "🌐", titulo: "Infraestructura insuficiente", detalle: "Solo el 37% de hogares contaba con acceso a internet de banda ancha al inicio de la pandemia. Las plataformas digitales no podían escalar sobre una red precaria." },
              { icono: "🏚️", titulo: "Brecha digital urbano-rural crítica", detalle: "El 67% de las comunidades rurales carecía de conectividad básica. La digitalización de urgencia en educación y salud chocó contra esta realidad." },
              { icono: "💳", titulo: "Baja bancarización (44% adultos)", detalle: "Menos de la mitad de los adultos contaba con cuenta financiera, limitando el uso de pagos digitales durante el confinamiento." },
              { icono: "💧", titulo: "Economía dependiente del petróleo", detalle: "El sector TIC representó apenas 2.50% del PIB mientras el petróleo superó el 10%. La crisis económica afectó al país de forma estructural, no al digital." },
            ],
            accion: "El cuello de botella en 2020 era de infraestructura y acceso. Sin conectividad masiva, la digitalización es un privilegio urbano, no una transformación nacional.",
          },
          2021: {
            tesis: `La recuperación económica de 2021 fue liderada por sectores tradicionales, no por la economía digital. El ECO cae a ${calc.ECO_PCT}% mientras el PIB crece +11.8%, porque el VAB TIC permaneció prácticamente estático (2310.11 MM vs 2310.19 MM en 2020).`,
            barreras: [
              { icono: "📉", titulo: "VAB TIC congelado en términos reales", detalle: "El Valor Agregado Bruto del sector TIC creció cero en términos absolutos entre 2020 y 2021. El sector no generó más riqueza productiva, solo cambió su peso relativo." },
              { icono: "🎲", titulo: "IDE TI: capital volátil, no capacidades", detalle: "El IDE saltó de 3.57 MM a 45.21 MM (+1.167%), pero representa flujos financieros, no creación de empresas, empleo calificado ni infraestructura digital permanente." },
              { icono: "🗺️", titulo: "Ausencia de política industrial digital", detalle: "Sin una hoja de ruta que convierta la inversión extranjera en talento local, cadenas de proveedores TIC nacionales o centros de innovación, el dinero entra y sale sin dejar raíces." },
              { icono: "📍", titulo: "Concentración geográfica del ecosistema TIC", detalle: "La inversión y las empresas TIC se concentraron en Quito y Guayaquil, dejando fuera al 70% del territorio nacional del proceso de digitalización productiva." },
            ],
            accion: "El cuello de botella en 2021 era de política pública: sin estrategia de retención del capital digital y formación de talento, el boom inversor fue transitorio.",
          },
          2022: {
            tesis: `El ECO cae a ${calc.ECO_PCT}%, el más bajo hasta entonces. La caída de la IDE TI (de 45.21 MM a 18.03 MM) y el estancamiento de las exportaciones TIC revelan que sin política pública sostenida, los avances digitales son cíclicos, no estructurales.`,
            barreras: [
              { icono: "⚖️", titulo: "Marco regulatorio digital desactualizado", detalle: "La Ley de Comercio Electrónico de 2002 seguía vigente. La Ley de Economía Digital apenas en discusión, sin implementación efectiva. El vacío legal desincentivó nuevas inversiones." },
              { icono: "📊", titulo: "Exportaciones TIC sin competitividad", detalle: "Las exportaciones TIC cayeron de 73.23 MM a 72.94 MM. Ecuador no logró posicionarse como exportador de servicios digitales de alto valor en la región." },
              { icono: "💰", titulo: "Sin incentivos fiscales efectivos para TIC", detalle: "Ausencia de deducciones reales, zonas francas digitales o regímenes especiales para startups tecnológicas y empresas exportadoras de software." },
              { icono: "🧠", titulo: "Déficit de talento digital especializado", detalle: "Ecuador formaba menos de 5.000 ingenieros en sistemas anuales. La demanda del sector TIC superaba ampliamente la oferta de profesionales, elevando costos y reduciendo competitividad." },
            ],
            accion: "El cuello de botella en 2022 era regulatorio y de capital humano. Sin certeza jurídica ni talento suficiente, las empresas TIC no se instalan ni crecen.",
          },
          2023: {
            tesis: `Con ${calc.ECO_PCT}%, 2023 marca el mínimo histórico del período. El síntoma más claro: el VAB TIC cayó en términos absolutos de 2483.3 MM a 2469.6 MM. Por primera vez en la serie, la economía digital retrocedió mientras el PIB avanzaba.`,
            barreras: [
              { icono: "📉", titulo: "Contracción real del VAB TIC", detalle: "El sector TIC generó menos valor agregado en 2023 que en 2022. Esto podría reflejar reclasificaciones estadísticas del BCE, pero también señala una pérdida real de dinamismo productivo." },
              { icono: "🏛️", titulo: "Inestabilidad política e institucional", detalle: "La consulta popular de 2023 y los cambios de gobierno generaron incertidumbre regulatoria. Las empresas TIC difirieron inversiones ante el riesgo de cambios normativos abruptos." },
              { icono: "🎓", titulo: "Brecha severa de talento digital", detalle: "La demanda corporativa de perfiles en IA, ciberseguridad y desarrollo cloud superó en 3x la oferta local. Ecuador perdió proyectos frente a Colombia, Perú y México por esta razón." },
              { icono: "🖥️", titulo: "Dependencia de infraestructura digital extranjera", detalle: "La ausencia de centros de datos nacionales competitivos obligó a empresas a almacenar datos en AWS, Azure o Google Cloud, aumentando costos y reduciendo soberanía digital." },
            ],
            accion: "El cuello de botella en 2023 era estructural y multidimensional: sin estabilidad institucional, talento e infraestructura propia, el sector TIC pierde terreno.",
          },
          2024: {
            tesis: `El ECO de ${calc.ECO_PCT}% es el más alto de la serie, pero depende en gran medida de la IDE TI (103.69 MM), la más alta registrada. Sin ella, el índice caería al nivel de 2023. Es un pico frágil, no un cambio estructural.`,
            barreras: [
              { icono: "⚡", titulo: "ECO inflado por IDE puntual", detalle: "Sin el pico de inversión extranjera en telecomunicaciones y comunicaciones, el ECO 2024 sería similar al de 2023. La IDE no se tradujo aún en VAB permanente verificado." },
              { icono: "📋", titulo: "VAB TIC 2024 aún no verificado", detalle: "El salto de 2469.6 a 2979.3 MM (+20.6%) es una estimación preliminar sujeta a revisión del BCE. El dato oficial podría ser menor, alterando el índice." },
              { icono: "🏗️", titulo: "IDE concentrada en telecomunicaciones, no en innovación", detalle: "Los grandes flujos de IDE se dirigieron a infraestructura de redes (fibra, 5G), no a desarrollo de software, inteligencia artificial o exportación de servicios de alto valor." },
              { icono: "🤖", titulo: "Sin marco legal para IA y economía de datos", detalle: "Ecuador no contaba con regulación para inteligencia artificial, privacidad de datos (más allá de Habeas Data) ni comercio de datos. Esto frenó inversiones en sectores emergentes." },
            ],
            accion: "El cuello de botella en 2024 es de sostenibilidad: los picos de inversión no se transforman en crecimiento permanente del sector TIC sin marcos legales modernos y diversificación de la IDE.",
          },
          2025: {
            tesis: `Las proyecciones para 2025 muestran un ECO de ${calc.ECO_PCT}%, por debajo del máximo de 2024. La IDE TI colapsa de 103.69 MM a solo 26.62 MM. Sin reformas estructurales, la digitalización de Ecuador oscilará en torno al 2.3–2.5% del PIB indefinidamente.`,
            barreras: [
              { icono: "🔄", titulo: "Ciclo de inversión insostenible", detalle: "La caída de la IDE de 103.69 MM (2024) a 26.62 MM (2025) confirma que los picos de inversión son cíclicos y no corresponden a una transformación sistémica del ecosistema digital." },
              { icono: "📦", titulo: "Exportaciones TIC de bajo valor añadido", detalle: "Aunque las EXP TI crecen hasta 125.79 MM (+32.7%, máximo histórico), siguen siendo predominantemente servicios de procesamiento de datos y soporte, no software propietario o innovación tecnológica." },
              { icono: "📜", titulo: "Ausencia de Ley Marco de Economía Digital", detalle: "Sin una legislación integral que regule fintech, startups, comercio electrónico, IA y propiedad intelectual digital, el ecosistema opera en un vacío normativo que ahuyenta inversión de largo plazo." },
              { icono: "📡", titulo: "Brechas de conectividad 5G y fibra persistentes", detalle: "La cobertura de fibra óptica y redes 5G en Ecuador sigue siendo baja en comparación con Colombia, Perú y Chile, limitando la adopción de servicios digitales avanzados." },
            ],
            accion: "El cuello de botella estructural de Ecuador en 2025 es normativo y de visión: sin una agenda digital de largo plazo que trascienda gobiernos, la digitalización continuará siendo un indicador que fluctúa con la inversión extranjera, no un motor endógeno de crecimiento.",
          },
        };

        const a = ANALISIS[year];
        if (!a) return null;

        return (
          <div className="mt-8 rounded-2xl border border-slate-900/20 bg-gradient-to-br from-slate-900 to-slate-800 text-white overflow-hidden shadow-lg">
            {/* Header */}
            <div className="px-6 py-5 border-b border-white/10">
              <div className="text-xs font-bold tracking-widest text-white/40 uppercase mb-2">
                Análisis estructural — {year}
              </div>
              <h3 className="text-lg font-bold text-white leading-snug">
                ¿Por qué la digitalización en Ecuador está estancada?
              </h3>
              {/* Tesis */}
              <p className="mt-3 text-sm text-white/80 leading-relaxed border-l-2 border-[color:var(--primary)] pl-3">
                {a.tesis}
              </p>
            </div>

            {/* Barreras estructurales */}
            <div className="px-6 py-5">
              <div className="text-xs font-bold tracking-widest text-white/40 uppercase mb-4">
                Barreras estructurales identificadas
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {a.barreras.map((b, i) => (
                  <div key={i} className="rounded-xl bg-white/5 border border-white/10 p-4 flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg leading-none">{b.icono}</span>
                      <span className="text-sm font-bold text-white">{b.titulo}</span>
                    </div>
                    <p className="text-xs text-white/65 leading-relaxed">{b.detalle}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Conclusión / Acción */}
            <div className="px-6 py-4 bg-white/5 border-t border-white/10">
              <div className="flex items-start gap-3">
                <span className="text-lg mt-0.5 leading-none">💡</span>
                <p className="text-sm text-white/75 leading-relaxed">
                  <span className="font-bold text-white">Conclusión {year}: </span>
                  {a.accion}
                </p>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}
