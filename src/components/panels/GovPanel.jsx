import { BlockMath, InlineMath } from "react-katex";
import { useMemo, useState, useCallback } from "react";
import * as XLSX from "xlsx";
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

const GOV_BY_YEAR = {
  2020: { label: "2020", OSI: 0.8118, TII: 0.5133, HCI: 0.7793 },
  // Estimación por interpolación lineal (ONU publica el índice cada 2 años)
  2021: { label: "Est. 2021", OSI: 0.7885, TII: 0.5201, HCI: 0.7771 },
  2022: { label: "2022", OSI: 0.7651, TII: 0.5269, HCI: 0.7748 },
  // Estimación por interpolación lineal
  2023: { label: "Est. 2023", OSI: 0.8251, TII: 0.6051, HCI: 0.7732 },
  2024: { label: "2024", OSI: 0.8851, TII: 0.6833, HCI: 0.7715 },
  // Estimación por extrapolación (tendencia 2022→2024)
  2025: { label: "Est. 2025", OSI: 0.9451, TII: 0.7615, HCI: 0.7699 },
};

const ESTIMATED_YEARS = new Set([2021, 2023, 2025]);

/**
 * Contexto de cálculo para cada año estimado:
 * yearA y yearB son los años oficiales adyacentes usados.
 * type: 'interp' = interpolación lineal, 'extrap' = extrapolación
 */
const ESTIMATION_DETAIL = {
  2021: {
    type: "interp",
    yearA: 2020, yearB: 2022,
    OSI: { a: 0.8118, b: 0.7651, result: 0.7885 },
    TII: { a: 0.5133, b: 0.5269, result: 0.5201 },
    HCI: { a: 0.7793, b: 0.7748, result: 0.7771 },
  },
  2023: {
    type: "interp",
    yearA: 2022, yearB: 2024,
    OSI: { a: 0.7651, b: 0.8851, result: 0.8251 },
    TII: { a: 0.5269, b: 0.6833, result: 0.6051 },
    HCI: { a: 0.7748, b: 0.7715, result: 0.7732 },
  },
  2025: {
    type: "extrap",
    yearA: 2022, yearB: 2024,
    OSI: { a: 0.7651, b: 0.8851, result: 0.9451 },
    TII: { a: 0.5269, b: 0.6833, result: 0.7615 },
    HCI: { a: 0.7748, b: 0.7715, result: 0.7699 },
  },
};

const years = Object.keys(GOV_BY_YEAR).map(Number);
const r4 = (x) => Number(x.toFixed(4));

/** PDFs por año — los estimados apuntan al reporte del año oficial más próximo */
const GOV_PDF_BY_YEAR = {
  2020: { file: "public//dataGov/EGovernmentSurvey2020.pdf", page: 298 },
  2021: { file: "public//dataGov/EGovernmentSurvey2022.pdf", page: 245 }, // usa reporte 2022
  2022: { file: "public//dataGov/EGovernmentSurvey2022.pdf", page: 245 },
  2023: { file: "public//dataGov/EGovernmentSurvey2024.pdf", page: 30 },  // usa reporte 2024
  2024: { file: "public//dataGov/EGovernmentSurvey2024.pdf", page: 30 },
  2025: { file: "public//dataGov/EGovernmentSurvey2024.pdf", page: 30 },  // usa reporte 2024
};

/** Archivo Excel de GOV (en public/dataGov/) */
const GOV_XLSX_FILE = "/dataGov/datos_gov.xlsx";

/** Helpers para parsear el XLSX */
const normCell = (v) => String(v ?? "").trim();

function buildGovTable(ws, maxRows = 120) {
  const data = XLSX.utils.sheet_to_json(ws, { header: 1, blankrows: false });
  if (!data || data.length === 0) return { headers: [], rows: [] };
  // Encuentra la fila con más celdas no vacías
  let bestIdx = 0, bestScore = -1;
  data.slice(0, 60).forEach((row, i) => {
    const score = (Array.isArray(row) ? row : []).reduce((s, c) => s + (normCell(c) ? 1 : 0), 0);
    if (score > bestScore) { bestScore = score; bestIdx = i; }
  });
  const headerRow = Array.isArray(data[bestIdx]) ? data[bestIdx] : [];
  const colCount = Math.max(1, headerRow.length);
  const headers = Array.from({ length: colCount }, (_, j) => normCell(headerRow[j]) || `Col ${j + 1}`);
  const rows = data
    .slice(bestIdx + 1)
    .map(r => Array.isArray(r) ? r : [])
    .filter(r => r.some(c => normCell(c)))
    .map(r => Array.from({ length: colCount }, (_, j) => r[j]))
    .slice(0, maxRows);
  return { headers, rows };
}

export default function GovPanel() {
  const [year, setYear] = useState(2022);
  const isEstimated = ESTIMATED_YEARS.has(year);
  const [showCalc, setShowCalc] = useState(true);

  // Panel PDF
  const [openData, setOpenData] = useState(false);
  const [pdfPage, setPdfPage] = useState(1);

  // Panel Excel
  const [openExcel, setOpenExcel] = useState(false);
  const [loadingXlsx, setLoadingXlsx] = useState(false);
  const [xlsxError, setXlsxError] = useState("");
  const [xlsxTable, setXlsxTable] = useState({ headers: [], rows: [] });
  const [sheets, setSheets] = useState([]);
  const [activeSheet, setActiveSheet] = useState("");

  const loadExcel = useCallback(async (sheetName) => {
    setLoadingXlsx(true);
    setXlsxError("");
    try {
      const res = await fetch(GOV_XLSX_FILE);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = await res.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const names = wb.SheetNames;
      setSheets(names);
      const target = sheetName || names[0] || "";
      setActiveSheet(target);
      const ws = wb.Sheets[target];
      setXlsxTable(ws ? buildGovTable(ws) : { headers: [], rows: [] });
    } catch (e) {
      setXlsxError(`No se pudo cargar el archivo: ${e.message}. Verifica que exista en public/dataGov/.`);
    } finally {
      setLoadingXlsx(false);
    }
  }, []);

  const openExcelPanel = () => {
    setOpenExcel(true);
    if (xlsxTable.headers.length === 0) loadExcel();
  };

  const changeSheet = (name) => {
    setActiveSheet(name);
    loadExcel(name);
  };

  // URL de fuente externa (editable por el usuario)
  const [sourceUrl, setSourceUrl] = useState("https://publicadministration.un.org/egovkb/en-us/Data/Country-Information/id/52-Ecuador/dataYear/2024");

  const d = GOV_BY_YEAR[year];
  const meta = GOV_PDF_BY_YEAR[year]; // ✅ SIEMPRE según year activo

  const colors = ["#1d4ed8", "#0ea5e9", "#22c55e"];

  const chartData = [
    { name: "OSI", value: d.OSI },
    { name: "TII", value: d.TII },
    { name: "HCI", value: d.HCI },
  ];

  const calc = useMemo(() => {
    const OSI = r4(d.OSI);
    const TII = r4(d.TII);
    const HCI = r4(d.HCI);
    const sum = r4(OSI + TII + HCI);
    const EGDI = r4(sum / 3);
    return { OSI, TII, HCI, sum, EGDI };
  }, [d]);

  /**
   * ✅ URL del PDF (iframe normal, como MethodPanel)
   * Truco: agregar "&v=" para forzar recarga si el navegador se queda con cache
   */
  const pdfUrl = meta
    ? `${meta.file}#page=${pdfPage}&v=${year}-${pdfPage}`
    : "";

  const openCurrentYearPdf = () => {
    if (!meta) return;
    setPdfPage(meta.page ?? 1);
    setOpenData(true);
  };

  // Si cambias el año arriba, cerramos el panel PDF para evitar confusión
  const onChangeYear = (y) => {
    setYear(y);
    setOpenData(false);
    setPdfPage(1);
  };

  return (
    <div className="rounded-2xl bg-white/70 border border-slate-200 p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-slate-900">GOV — Gobierno digital</h2>
          <p className="text-sm text-slate-700 mt-1">
            Selecciona el año para ver la tabla, la gráfica y el cálculo del EGDI (OSI, TII, HCI).
          </p>
        </div>

        <span className="text-xs font-semibold px-3 py-1 rounded-full border bg-white/70 text-slate-700 border-slate-200">
          {d.label}
        </span>
      </div>

      {/* ══ Sección conceptual: ¿Qué es GOV y por qué esa fórmula? ══ */}
      <div className="mt-4 rounded-2xl border border-violet-100 bg-violet-50/60 overflow-hidden">

        {/* Qué es GOV */}
        <div className="px-5 py-4">
          <div className="text-xs font-bold text-violet-400 uppercase tracking-wider mb-1">¿Qué es GOV?</div>
          <p className="text-sm text-slate-800 leading-relaxed">
            <strong>GOV (Gobierno Digital)</strong> es el subíndice que mide la capacidad del Estado
            ecuatoriano para ofrecer servicios públicos digitales, sostener la infraestructura de
            telecomunicaciones y contar con el capital humano necesario para la transformación digital.
            Representa el <strong>25% del Índice de Digitalización Nacional (ID)</strong> y se calcula
            a partir del <strong>Índice de Desarrollo de Gobierno Electrónico (EGDI)</strong> de la
            ONU, publicado bienalmente en el <em>E-Government Survey</em>.
          </p>
        </div>

        {/* 3 componentes */}
        <div className="border-t border-violet-100 px-5 py-4">
          <div className="text-xs font-bold text-violet-400 uppercase tracking-wider mb-3">3 componentes del EGDI</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                clave: "OSI", color: "border-violet-200 bg-violet-100/60 text-violet-900", dot: "bg-violet-600",
                nombre: "Online Service Index",
                que: "Mide la disponibilidad y madurez de los servicios gubernamentales en línea: presencia web, transaccionalidad, datos abiertos y participación electrónica.",
                por: "Es el indicador de resultado más directo del gobierno digital: ¿cuántos y qué tan buenos son los servicios que el Estado ofrece en línea a sus ciudadanos?"
              },
              {
                clave: "TII", color: "border-indigo-200 bg-indigo-100/60 text-indigo-900", dot: "bg-indigo-500",
                nombre: "Telecommunication Infrastructure Index",
                que: "Mide la infraestructura de telecomunicaciones: usuarios de internet, suscripciones móviles, banda ancha fija y acceso a computadoras.",
                por: "Sin infraestructura, ni el Estado puede operar digitalmente ni el ciudadano puede acceder a los servicios en línea. Es la dimensión de oferta técnica del ecosistema gubernamental."
              },
              {
                clave: "HCI", color: "border-purple-200 bg-purple-100/60 text-purple-900", dot: "bg-purple-500",
                nombre: "Human Capital Index",
                que: "Mide el capital humano del país: nivel de educación, tasa de alfabetización y años de escolaridad.",
                por: "Un Estado puede tener plataformas excelentes, pero si los ciudadanos carecen de educación básica el uso digital será marginal. Captura la dimensión de demanda del gobierno digital."
              },
            ].map(({ clave, color, dot, nombre, que, por }) => (
              <div key={clave} className={`rounded-xl border p-3 flex flex-col gap-1.5 ${color}`}>
                <div className="flex items-center gap-1.5">
                  <span className={`inline-block w-2 h-2 rounded-full shrink-0 ${dot}`} />
                  <span className="text-xs font-extrabold">{clave}</span>
                  <span className="text-xs font-semibold">— {nombre}</span>
                </div>
                <p className="text-xs leading-relaxed"><span className="font-semibold">📌 Qué mide:</span> {que}</p>
                <p className="text-xs leading-relaxed"><span className="font-semibold">💡 Por qué:</span> {por}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Por qué esa fórmula */}
        <div className="border-t border-violet-100 px-5 py-4">
          <div className="text-xs font-bold text-violet-400 uppercase tracking-wider mb-3">¿Por qué se usa esa fórmula?</div>
          <div className="rounded-xl border border-violet-200 bg-white/70 px-4 py-3 font-mono text-sm text-slate-800 mb-4 text-center">
            GOV = EGDI = ( OSI + TII + HCI ) ÷ 3
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            La fórmula es la definida oficialmente por la <strong>ONU en su E-Government Survey</strong>:
            promedio simple de los tres subíndices OSI, TII y HCI, cada uno ya normalizado en escala
            0–1 por la propia metodología de la ONU. El peso igualitario (1/3 cada uno) refleja que
            los tres son <strong>co-esenciales e interdependientes</strong>: los servicios en línea
            (OSI) no funcionan sin infraestructura (TII); la infraestructura sin ciudadanos educados
            (HCI) no genera adopción; y el capital humano sin servicios digitales no tiene dónde
            aplicarse. Esta interdependencia simétrica hace que ningún componente pueda jerarquizarse
            sobre los otros sin evidencia específica del contexto nacional.
          </p>
        </div>
      </div>

      {/* Botones años */}

      <div className="mt-4 flex gap-2 flex-wrap">
        {years.map((y) => {
          const active = y === year;
          const estimated = ESTIMATED_YEARS.has(y);
          return (
            <button
              key={y}
              onClick={() => onChangeYear(y)}
              className={[
                "text-xs font-semibold px-3 py-1 rounded-full border transition",
                active
                  ? estimated
                    ? "bg-amber-500 text-white border-transparent"
                    : "bg-[color:var(--primary)] text-white border-transparent"
                  : estimated
                    ? "bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-100"
                    : "bg-white/70 text-slate-700 border-slate-200 hover:bg-white",
              ].join(" ")}
            >
              {y}{estimated ? " *" : ""}
            </button>
          );
        })}
        <span className="self-center text-[10px] text-amber-600 font-medium">* estimado</span>
      </div>

      {/* Banner estimación + cálculos — solo para años interpolados */}
      {isEstimated && (() => {
        const det = ESTIMATION_DETAIL[year];
        const isExtrap = det.type === "extrap";
        const formula = isExtrap
          ? `X_{${year}} = X_{${det.yearB}} + \\frac{X_{${det.yearB}} - X_{${det.yearA}}}{2}`
          : `X_{${year}} = \\frac{X_{${det.yearA}} + X_{${det.yearB}}}{2}`;

        const indicators = [
          { key: "OSI", label: "OSI (Online Service Index)", color: "#1d4ed8", ...det.OSI },
          { key: "TII", label: "TII (Telecommunication Infrastructure Index)", color: "#0ea5e9", ...det.TII },
          { key: "HCI", label: "HCI (Human Capital Index)", color: "#22c55e", ...det.HCI },
        ];

        return (
          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 overflow-hidden shadow-sm">
            {/* Cabecera */}
            <div className="flex items-start gap-3 p-4 border-b border-amber-200">
              <div className="shrink-0 mt-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 border border-amber-200">
                <svg className="h-4 w-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-bold text-amber-800 mb-1">
                  Datos de {year} — {isExtrap ? "Extrapolación" : "Interpolación lineal"}
                </p>
                <p className="text-xs text-amber-900 leading-relaxed">
                  El E-Government Survey de la ONU se publica cada dos años (años pares).
                  Los valores para <strong>{year}</strong> son una{" "}
                  <strong>estimación propia</strong> calculada mediante{" "}
                  <strong>{isExtrap ? "extrapolación lineal" : "interpolación lineal"}</strong>{" "}
                  {isExtrap
                    ? `a partir de la tendencia entre ${det.yearA} y ${det.yearB}.`
                    : `entre los reportes oficiales de ${det.yearA} y ${det.yearB}.`}
                </p>
              </div>
            </div>

            {/* Fórmula general */}
            <div className="px-4 py-3 bg-white/60 border-b border-amber-100">
              <p className="text-xs font-semibold text-slate-600 mb-1">Fórmula aplicada:</p>
              <BlockMath math={formula} />
            </div>

            {/* Tarjetas por indicador */}
            <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {indicators.map(({ key, label, color, a, b, result }) => {
                const calcLatex = isExtrap
                  ? `${key}_{${year}} = ${b} + \\frac{${b} - ${a}}{2} = ${result}`
                  : `${key}_{${year}} = \\frac{${a} + ${b}}{2} = ${result}`;
                return (
                  <div key={key} className="rounded-xl border border-amber-200 bg-white overflow-hidden">
                    {/* Título */}
                    <div className="flex items-center gap-2 px-3 py-2 border-b border-amber-100" style={{ background: color + "18" }}>
                      <span className="inline-block h-2.5 w-2.5 rounded-full shrink-0" style={{ background: color }} />
                      <span className="text-xs font-bold text-slate-800">{label}</span>
                    </div>
                    {/* Valores fuente */}
                    <div className="px-3 pt-2 pb-1 text-xs text-slate-600 space-y-0.5">
                      <div className="flex justify-between">
                        <span>{det.yearA}:</span>
                        <span className="font-semibold tabular-nums">{a}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{det.yearB}:</span>
                        <span className="font-semibold tabular-nums">{b}</span>
                      </div>
                    </div>
                    {/* Cálculo */}
                    <div className="px-2 pb-2 overflow-x-auto">
                      <InlineMath math={calcLatex} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* Gráfico */}
      <div className="mt-6 rounded-2xl bg-white/70 border border-slate-200 p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <div className="text-sm font-semibold text-slate-900">
            Componentes EGDI {year} (OSI, TII, HCI)
          </div>
          {isEstimated && (
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200">
              Estimado
            </span>
          )}
        </div>

        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" stroke="#475569" />
            <YAxis domain={[0, 1]} stroke="#475569" />
            <Tooltip
              formatter={(val) => [r4(Number(val)), "valor"]}
              labelFormatter={(label) => `${label}`}
            />
            <Bar dataKey="value" radius={[10, 10, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${entry.name}`} fill={colors[index]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        {/* Leyenda */}
        <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-700">
          {chartData.map((e, index) => (
            <div key={`legend-${e.name}`} className="flex items-center gap-2">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ background: colors[index] }}
              />
              <span className="font-semibold">{e.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tabla */}
      <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white/70">
        <div className="grid grid-cols-[1fr,110px]">
          <div className="px-4 py-3 text-sm font-semibold text-slate-800 bg-slate-50 border-b border-slate-200">
            Indicadores EGDI (Ecuador)
          </div>
          <div className="px-4 py-3 text-sm font-semibold text-slate-800 bg-slate-50 border-b border-slate-200 border-l text-center">
            {d.label}
          </div>

          {[
            ["OSI (Online Service Index)", d.OSI],
            ["TII (Telecommunication Infrastructure Index)", d.TII],
            ["HCI (Human Capital Index)", d.HCI],
          ].map(([name, val], i) => (
            <div key={name} className="contents">
              <div
                className={[
                  "px-4 py-3 text-sm text-slate-800 border-b border-slate-200",
                  i % 2 === 1 ? "bg-slate-50/60" : "bg-white/60",
                ].join(" ")}
              >
                {name}
              </div>
              <div
                className={[
                  "px-4 py-3 text-sm text-slate-900 border-b border-slate-200 border-l text-right tabular-nums",
                  i % 2 === 1 ? "bg-slate-50/60" : "bg-white/60",
                ].join(" ")}
              >
                {String(r4(val)).replace(".", ",")}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Fórmula + Cálculo */}
      <div className="mt-5 flex items-center justify-between">
        <div className="text-sm font-semibold text-slate-900">Fórmula y cálculo</div>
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
            <BlockMath math={"EGDI = \\frac{OSI + TII + HCI}{3}"} />

            <div className="w-full max-w-2xl">
              <ul className="list-disc pl-6 text-slate-800">
                <li>OSI = <b>{calc.OSI}</b></li>
                <li>TII = <b>{calc.TII}</b></li>
                <li>HCI = <b>{calc.HCI}</b></li>
              </ul>
            </div>

            <BlockMath math={`EGDI = \\frac{(${calc.OSI} + ${calc.TII} + ${calc.HCI})}{3}`} />
            <BlockMath math={`EGDI = \\frac{${calc.sum}}{3} = ${calc.EGDI}`} />

            {/* Botones de datos */}
            <div className="w-full max-w-2xl mt-2 flex flex-wrap justify-center gap-3">
              {/* PDF */}
              <button
                onClick={openCurrentYearPdf}
                className="flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-full border
                           bg-[color:var(--primary)]/10 text-[color:var(--primary)]
                           border-[color:var(--primary)]/30 hover:bg-[color:var(--primary)]/20 transition"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
                Ver Datos {year}
              </button>

              {/* Excel */}
              <button
                onClick={openExcelPanel}
                className="flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-full border
                           bg-emerald-50 text-emerald-700 border-emerald-300
                           hover:bg-emerald-100 transition"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                Ver Datos (Excel)
              </button>
            </div>

            {/* Panel PDF — aparece justo debajo de los botones */}
            {openData && meta && (
              <div className="w-full mt-4 rounded-2xl border border-slate-200 bg-white/80 shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-white/70 border-b border-slate-200 flex items-start justify-between gap-4">
                  <div>
                    <div className="text-slate-900 font-bold">Datos GOV — {year}</div>
                    <div className="text-slate-600 text-sm mt-1">
                      Fuente en PDF (carpeta <b>public/dataGov</b>).
                    </div>
                  </div>
                  <button
                    onClick={() => setOpenData(false)}
                    className="text-xs font-semibold px-3 py-1 rounded-full border bg-slate-900 text-white/90 border-slate-800 hover:bg-slate-800 transition"
                  >
                    Cerrar
                  </button>
                </div>
                <div className="p-4 bg-white">
                  <div className="mb-3 flex items-center gap-2">
                    <button
                      onClick={() => setPdfPage((p) => Math.max(1, p - 1))}
                      className="text-xs font-semibold px-3 py-1 rounded-full border bg-white/70 text-slate-700 border-slate-200 hover:bg-white transition"
                    >
                      − Página
                    </button>
                    <span className="text-xs text-slate-700">Página: <b>{pdfPage}</b></span>
                    <button
                      onClick={() => setPdfPage((p) => p + 1)}
                      className="text-xs font-semibold px-3 py-1 rounded-full border bg-white/70 text-slate-700 border-slate-200 hover:bg-white transition"
                    >
                      + Página
                    </button>
                    <button
                      onClick={() => window.open(`${meta.file}#page=${pdfPage || meta.page || 1}`, "_blank")}
                      className="ml-auto text-xs font-semibold px-3 py-1 rounded-full border
                                 bg-[color:var(--primary)]/10 text-[color:var(--primary)]
                                 border-[color:var(--primary)]/30 hover:bg-[color:var(--primary)]/20 transition"
                    >
                      Abrir en pestaña
                    </button>
                  </div>
                  <div className="rounded-xl border border-slate-200 overflow-hidden">
                    <iframe
                      key={`${year}-${pdfPage}`}
                      title={`gov-pdf-${year}`}
                      src={pdfUrl}
                      className="w-full h-[560px]"
                    />
                  </div>
                </div>
              </div>
            )}

            {openData && !meta && (
              <div className="w-full mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                No se encontró un PDF configurado para el año {year}. Revisa <b>GOV_PDF_BY_YEAR</b>.
              </div>
            )}

            {/* Panel Excel — aparece justo debajo de los botones */}
            {openExcel && (
              <div className="w-full mt-4 rounded-2xl border border-emerald-200 bg-white/80 shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-emerald-50 border-b border-emerald-200 flex items-start justify-between gap-4">
                  <div>
                    <div className="text-emerald-900 font-bold flex items-center gap-2">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round"
                          d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                      </svg>
                      Datos GOV — Excel
                    </div>
                    <div className="text-emerald-700 text-sm mt-1">
                      Archivo: <b>{GOV_XLSX_FILE}</b>
                      {activeSheet && <> · Hoja: <b>{activeSheet}</b></>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a href={GOV_XLSX_FILE} download
                      className="text-xs font-semibold px-3 py-1 rounded-full border
                                 bg-emerald-100 text-emerald-700 border-emerald-300 hover:bg-emerald-200 transition">
                      Descargar
                    </a>
                    <button onClick={() => setOpenExcel(false)}
                      className="text-xs font-semibold px-3 py-1 rounded-full border bg-slate-900 text-white/90 border-slate-800 hover:bg-slate-800 transition">
                      Cerrar
                    </button>
                  </div>
                </div>
                <div className="p-4 bg-white">
                  <div className="mb-3 flex items-center gap-3 flex-wrap">
                    <button onClick={() => loadExcel(activeSheet)} disabled={loadingXlsx}
                      className="text-xs font-semibold px-3 py-1 rounded-full border bg-white/70 text-slate-700 border-slate-200 hover:bg-white transition">
                      {loadingXlsx ? "Cargando..." : "Recargar"}
                    </button>
                    {sheets.length > 0 && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-600">Hoja:</span>
                        <select value={activeSheet} onChange={(e) => changeSheet(e.target.value)}
                          className="text-xs px-3 py-1 rounded-full border bg-white/80 text-slate-700 border-slate-200">
                          {sheets.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                    )}
                    <span className="text-xs text-slate-500">(Vista previa: primeras 120 filas)</span>
                  </div>
                  {xlsxError ? (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{xlsxError}</div>
                  ) : (
                    <div className="rounded-xl border border-slate-200 overflow-auto max-h-[520px]">
                      <table className="min-w-full text-sm">
                        <thead className="sticky top-0 bg-slate-50 border-b border-slate-200">
                          <tr>
                            {xlsxTable.headers.map((h, idx) => (
                              <th key={idx} className="text-left px-3 py-2 font-semibold text-slate-800 whitespace-nowrap">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {xlsxTable.rows.map((r, i) => (
                            <tr key={i} className={i % 2 ? "bg-slate-50/40" : "bg-white"}>
                              {xlsxTable.headers.map((_, j) => (
                                <td key={j} className="px-3 py-2 text-slate-800 whitespace-nowrap">
                                  {r?.[j] !== undefined && r?.[j] !== null ? String(r[j]) : ""}
                                </td>
                              ))}
                            </tr>
                          ))}
                          {xlsxTable.rows.length === 0 && !loadingXlsx && (
                            <tr><td className="px-3 py-4 text-slate-500" colSpan={Math.max(1, xlsxTable.headers.length)}>
                              No hay filas. Verifica que el archivo exista en <b>public/dataGov/</b>.
                            </td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}


            {!isEstimated && <div className="w-full mt-6 rounded-2xl border border-slate-200 bg-white overflow-hidden">
              {/* Cabecera */}
              <div className="px-5 py-3 bg-slate-50 border-b border-slate-200">
                <h3 className="text-sm font-bold text-slate-800">
                  Metodología de Evaluación de las Naciones Unidas (EGDI)
                </h3>
              </div>

              {/* Descripción general */}
              <div className="px-5 pt-4 pb-2 text-xs text-slate-700 leading-relaxed">
                <p>
                  Los puntajes presentados en esta sección reflejan métricas compuestas y
                  normalizadas bajo los estándares de la ONU. La calificación final de cada
                  pilar se obtiene de la siguiente manera:
                </p>
              </div>

              {/* Tarjetas por indicador */}
              <div className="px-5 pb-5 grid grid-cols-1 gap-5 mt-3">

                {/* OSI */}
                <div className="rounded-xl border border-blue-100 bg-blue-50 overflow-hidden">
                  <div className="flex items-center gap-2 px-3 py-2 bg-blue-100 border-b border-blue-200">
                    <span className="inline-block h-2.5 w-2.5 rounded-full bg-blue-600 shrink-0" />
                    <span className="text-xs font-bold text-blue-900">Índice de Servicios en Línea (OSI)</span>
                  </div>
                  <p className="px-3 py-2.5 text-xs text-blue-900 leading-relaxed border-b border-blue-100">
                    Se calcula mediante una matriz de evaluación exhaustiva. No es un promedio
                    de sus secciones, sino la <strong>suma ponderada</strong> de todas las
                    funcionalidades, trámites y características técnicas implementadas con
                    éxito en los portales del Estado.
                  </p>
                  <div className="p-3">
                    <img
                      src={`/dataGov/metodologia/${year}/osi.png`}
                      alt={`Datos OSI ${year}`}
                      className="w-full h-auto rounded-lg object-contain"
                      style={{ minHeight: "200px", maxHeight: "520px" }}
                      loading="lazy"
                    />
                  </div>
                </div>

                {/* TII */}
                <div className="rounded-xl border border-sky-100 bg-sky-50 overflow-hidden">
                  <div className="flex items-center gap-2 px-3 py-2 bg-sky-100 border-b border-sky-200">
                    <span className="inline-block h-2.5 w-2.5 rounded-full bg-sky-500 shrink-0" />
                    <span className="text-xs font-bold text-sky-900">Índice de Infraestructura de Telecomunicaciones (TII)</span>
                  </div>
                  <p className="px-3 py-2.5 text-xs text-sky-900 leading-relaxed border-b border-sky-100">
                    Se calcula utilizando el método de puntuación estándar{" "}
                    (<strong>Z-score</strong>) para normalizar los macrodatos globales de
                    conectividad proporcionados por la{" "}
                    <strong>Unión Internacional de Telecomunicaciones (UIT)</strong>.
                  </p>
                  <div className="p-3">
                    <img
                      src={`/dataGov/metodologia/${year}/tii.png`}
                      alt={`Datos TII ${year}`}
                      className="w-full h-auto rounded-lg object-contain"
                      style={{ minHeight: "200px", maxHeight: "520px" }}
                      loading="lazy"
                    />
                  </div>
                </div>

                {/* HCI */}
                <div className="rounded-xl border border-emerald-100 bg-emerald-50 overflow-hidden">
                  <div className="flex items-center gap-2 px-3 py-2 bg-emerald-100 border-b border-emerald-200">
                    <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-600 shrink-0" />
                    <span className="text-xs font-bold text-emerald-900">Índice de Capital Humano (HCI)</span>
                  </div>
                  <p className="px-3 py-2.5 text-xs text-emerald-900 leading-relaxed border-b border-emerald-100">
                    Evalúa la capacidad de la población para aprovechar las herramientas del
                    gobierno electrónico. Se estandarizan datos de la <strong>UNESCO</strong>,
                    combinando cuatro indicadores: tasa de alfabetización de adultos, tasa
                    bruta de matriculación, años esperados de escolaridad y promedio de años
                    de escolaridad.
                  </p>
                  <div className="p-3">
                    <img
                      src={`/dataGov/metodologia/${year}/hci.png`}
                      alt={`Datos HCI ${year}`}
                      className="w-full h-auto rounded-lg object-contain"
                      style={{ minHeight: "200px", maxHeight: "520px" }}
                      loading="lazy"
                    />
                  </div>
                </div>

              </div>

              {/* Enlace a la fuente */}
              <div className="px-5 pb-5">
                <p className="text-xs font-semibold text-slate-600 mb-2">Fuente de los datos oficiales:</p>
                <div className="flex gap-2 items-center">
                  <input
                    type="url"
                    value={sourceUrl}
                    onChange={(e) => setSourceUrl(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 text-xs px-3 py-2 rounded-full border border-slate-300 bg-white
                               text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/30
                               focus:border-primary transition"
                  />
                  <a
                    href={sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 flex items-center gap-1.5 text-xs font-semibold px-4 py-2
                               rounded-full bg-primary text-white shadow-sm
                               hover:scale-105 hover:shadow-md transition duration-200"
                  >
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round"
                        d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                    </svg>
                    Ir a la fuente
                  </a>
                </div>
              </div>
            </div>}

          </div>
        </div>
      )}
    </div>
  );
}