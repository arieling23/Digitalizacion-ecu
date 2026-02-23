import { BlockMath, InlineMath } from "react-katex";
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

const ACC_BY_YEAR = {
  2020: { label: "2020", IH: 53.2, UI: 70.7, CA: 62.9, SP: 51.5, AD: 10.2 },
  // Estimación propia por interpolación lineal (INEC no midió TIC en 2021 por pandemia)
  2021: { label: "Est. 2021", IH: 56.8, UI: 70.2, CA: 60.9, SP: 51.9, AD: 9.2 },
  2022: { label: "jul-22", IH: 60.4, UI: 69.7, CA: 58.8, SP: 52.2, AD: 8.2 },
  2023: { label: "jul-23", IH: 62.2, UI: 72.7, CA: 59.6, SP: 55.6, AD: 7.6 },
  2024: { label: "jul-24", IH: 66.0, UI: 77.2, CA: 61.3, SP: 57.7, AD: 5.4 },
  2025: { label: "jul-25", IH: 71.3, UI: 80.1, CA: 61.9, SP: 59.3, AD: 2.1 },
};

const years = [2020, 2021, 2022, 2023, 2024, 2025];

const dec3 = (x) => Number((x / 100).toFixed(3));
const r3 = (x) => Number(x.toFixed(3));

/** ✅ XLSX único (en public/dataAcc/) */
const ACC_XLSX_FILE = "/dataAcc/IndicadoresdeTIyComunicacion.xlsx";

/** helpers */
const norm = (v) => String(v ?? "").trim();

function findBestHeaderRow(data, scanRows = 120) {
  let bestIdx = 0;
  let bestScore = -1;

  const limit = Math.min(data.length, scanRows);
  for (let i = 0; i < limit; i++) {
    const row = Array.isArray(data[i]) ? data[i] : [];
    const score = row.reduce((acc, cell) => acc + (norm(cell) ? 1 : 0), 0);

    const rowText = row.map(norm).join(" ").toLowerCase();
    const hasHint =
      rowText.includes("indic") ||
      rowText.includes("año") ||
      rowText.includes("nacional") ||
      rowText.includes("urbana") ||
      rowText.includes("rural") ||
      rowText.includes("total") ||
      rowText.includes("encuesta");

    const finalScore = score + (hasHint ? 2 : 0);

    if (finalScore > bestScore) {
      bestScore = finalScore;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function buildTableFromSheet(ws, maxRows = 120) {
  const data = XLSX.utils.sheet_to_json(ws, { header: 1, blankrows: false });

  if (!data || data.length === 0) {
    return { headers: [], rows: [], headerRowIndex: 0 };
  }

  const headerRowIndex = findBestHeaderRow(data, 150);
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

  return { headers, rows, headerRowIndex };
}

export default function AccPanel() {
  const [year, setYear] = useState(2022);
  const isEstimated = year === 2021; // año sin medición oficial (estimado por interpolación)

  // Archivo de datos — siempre el de 2020 (fuente oficial INEC)
  const pdfFile = "/dataAcc/datos_acc_2020.pdf";
  const [showCalc, setShowCalc] = useState(true);

  // ✅ Panel XLSX
  const [openData, setOpenData] = useState(false);
  // ✅ Panel PDF
  const [openPdf, setOpenPdf] = useState(false);
  const [loadingXlsx, setLoadingXlsx] = useState(false);
  const [xlsxError, setXlsxError] = useState("");

  // ✅ Multi-hojas
  const [wb, setWb] = useState(null);
  const [sheets, setSheets] = useState([]);
  const [activeSheet, setActiveSheet] = useState("");

  // ✅ Tabla preview
  const [table, setTable] = useState({ headers: [], rows: [] });

  const d = ACC_BY_YEAR[year];

  const colors = ["#1d4ed8", "#0ea5e9", "#22c55e", "#6366f1", "#f59e0b"];

  const chartData = [
    { name: "IH", value: d.IH },
    { name: "UI", value: d.UI },
    { name: "CA", value: d.CA },
    { name: "SP", value: d.SP },
    { name: "AD", value: d.AD },
  ];

  const calc = useMemo(() => {
    const IH = dec3(d.IH);
    const UI = dec3(d.UI);
    const CA = dec3(d.CA);
    const SP = dec3(d.SP);
    const AI = r3(1 - d.AD / 100);

    const sum = r3(IH + UI + CA + SP + AI);
    const ACC = r3(sum / 5);

    return { IH, UI, CA, SP, AI, sum, ACC };
  }, [d]);

  const loadXlsxPreview = async () => {
    setLoadingXlsx(true);
    setXlsxError("");

    try {
      const res = await fetch(ACC_XLSX_FILE);
      if (!res.ok) throw new Error(`No se pudo cargar ${ACC_XLSX_FILE}. HTTP ${res.status}`);

      const arrayBuffer = await res.arrayBuffer();
      const wbLocal = XLSX.read(arrayBuffer, { type: "array" });

      const sheetNames = wbLocal.SheetNames || [];
      if (sheetNames.length === 0) throw new Error("El XLSX no tiene hojas.");

      setWb(wbLocal);
      setSheets(sheetNames);

      // preferimos abrir “3. Series” si existe
      const preferred = sheetNames.includes("3. Series") ? "3. Series" : sheetNames[0];
      const chosen = activeSheet && sheetNames.includes(activeSheet) ? activeSheet : preferred;

      setActiveSheet(chosen);

      const ws = wbLocal.Sheets[chosen];
      const { headers, rows } = buildTableFromSheet(ws, 140);

      setTable({ headers, rows });
    } catch (e) {
      setXlsxError(e?.message || "Error al leer el XLSX.");
      setWb(null);
      setSheets([]);
      setActiveSheet("");
      setTable({ headers: [], rows: [] });
    } finally {
      setLoadingXlsx(false);
    }
  };

  const changeSheet = (name) => {
    if (!wb) return;
    setActiveSheet(name);

    const ws = wb.Sheets[name];
    const { headers, rows } = buildTableFromSheet(ws, 140);
    setTable({ headers, rows });
  };

  const openXlsxPanel = async () => {
    setOpenData(true);
    if (table.headers.length === 0 && !loadingXlsx) {
      await loadXlsxPreview();
    }
  };

  return (
    <div className="rounded-2xl bg-white/70 border border-slate-200 p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-bold text-slate-900">ACC — Conectividad</h2>
          <p className="text-sm text-slate-700 mt-1">
            Selecciona el año para ver la tabla, la gráfica y el cálculo.
          </p>
        </div>

        <span className="text-xs font-semibold px-3 py-1 rounded-full border bg-white/70 text-slate-700 border-slate-200">
          {d.label}
        </span>
      </div>

      {/* ══ Sección conceptual: ¿Qué es ACC y por qué esa fórmula? ══ */}
      <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50/60 overflow-hidden">
        {/* Qué es ACC */}
        <div className="px-5 py-4">
          <div className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-1">¿Qué es ACC?</div>
          <p className="text-sm text-slate-800 leading-relaxed">
            <strong>ACC (Acceso Ciudadano a la Conectividad)</strong> es el subíndice que mide
            el nivel de acceso, uso y habilidades digitales de la población ecuatoriana.
            Representa el <strong>50% del Índice de Digitalización Nacional (ID)</strong>,
            el mayor peso de las tres dimensiones, porque sin ciudadanos conectados ningún
            servicio digital —gubernamental, financiero o comercial— puede alcanzarlos.
            Sus datos provienen de la <strong>Encuesta Multipropósito del INEC</strong>.
          </p>
        </div>

        {/* 5 componentes */}
        <div className="border-t border-blue-100 px-5 py-4">
          <div className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-3">5 componentes del índice ACC</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {[
              {
                clave: "IH", color: "border-blue-200 bg-blue-100/60 text-blue-900", dot: "bg-blue-600",
                nombre: "Hogares con acceso a internet",
                que: "% de hogares con conexión a internet (fija o móvil).",
                por: "Es la condición física más básica de la conectividad. Sin red en el hogar, ningún otro indicador digital puede materializarse."
              },
              {
                clave: "UI", color: "border-sky-200 bg-sky-100/60 text-sky-900", dot: "bg-sky-500",
                nombre: "Personas que usan internet",
                que: "% de personas (≥5 años) que usaron internet en los últimos 12 meses.",
                por: "Mide el uso real, no el mero acceso técnico. Una persona puede tener red disponible y no usarla por falta de habilidades o contenido relevante."
              },
              {
                clave: "CA", color: "border-violet-200 bg-violet-100/60 text-violet-900", dot: "bg-violet-500",
                nombre: "Personas con celular activado",
                que: "% de personas con teléfono celular activo.",
                por: "El celular es el dispositivo de acceso dominante en Ecuador. Proxy de cobertura de dispositivos en regiones sin conexión fija."
              },
              {
                clave: "SP", color: "border-indigo-200 bg-indigo-100/60 text-indigo-900", dot: "bg-indigo-500",
                nombre: "Personas con smartphone",
                que: "% de personas con teléfono inteligente (sobre población ≥5 años).",
                por: "El smartphone habilita apps, pagos digitales, trámites y educación en línea. Diferencia el acceso básico del acceso de calidad."
              },
              {
                clave: "AI", color: "border-emerald-200 bg-emerald-100/60 text-emerald-900", dot: "bg-emerald-500",
                nombre: "Alfabetismo digital (1 − AD%)",
                que: "Inverso del analfabetismo digital: AI = 1 − (AD ÷ 100).",
                por: "El analfabetismo digital es la principal barrera del lado de la demanda. Se invierte para que mayor valor = mejor conectividad, coherente con los otros cuatro indicadores."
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
        <div className="border-t border-blue-100 px-5 py-4">
          <div className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-3">¿Por qué se usa esa fórmula?</div>
          <div className="rounded-xl border border-blue-200 bg-white/70 px-4 py-3 font-mono text-sm text-slate-800 mb-4 text-center">
            ACC = ( IH + UI + CA + SP + AI ) ÷ 5
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            La fórmula suma los cinco indicadores de la <strong>Encuesta Multipropósito del INEC</strong> —cada uno convertido a escala 0–1 dividiendo entre 100 (o aplicando <em>AI = 1 − AD/100</em> para invertir el analfabetismo digital)— y los promedia en partes iguales. El promedio simple con igual peso para cada componente se justifica porque los cinco aspectos son <strong>complementarios e igualmente necesarios</strong>: infraestructura de hogar (IH), uso real (UI), dispositivo básico (CA), dispositivo de calidad (SP) y habilidad digital (AI) cubren juntos las tres dimensiones del acceso digital según la ITU —infraestructura, uso y habilidades— sin que exista evidencia empírica para Ecuador que justifique priorizar uno sobre otro (OCDE/JRC, 2008).
          </p>
        </div>
      </div>

      {/* Años */}

      <div className="mt-4 flex gap-2 flex-wrap">
        {years.map((y) => {
          const active = y === year;
          const isMissing = y === 2021;
          return (
            <button
              key={y}
              onClick={() => setYear(y)}
              title={isMissing ? "Sin datos oficiales — pandemia" : undefined}
              className={[
                "text-xs font-semibold px-3 py-1 rounded-full border transition",
                active && isMissing
                  ? "bg-amber-500 text-white border-transparent"
                  : active
                    ? "bg-primary text-white border-transparent"
                    : isMissing
                      ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
                      : "bg-white/70 text-slate-700 border-slate-200 hover:bg-white",
              ].join(" ")}
            >
              {y}
              {isMissing && (
                <span className="ml-1 opacity-70">⚠</span>
              )}
            </button>
          );
        })}
      </div>

      {/* ══ Año 2021: banners de contexto (estimación) ══ */}
      {isEstimated && (
        <div className="mt-6 space-y-3">
          {/* Banner amber — contexto pandemia */}
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="shrink-0 mt-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 border border-amber-200">
                <svg className="h-5 w-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm font-bold text-amber-800 mb-1">
                  Datos de 2021 — Estimación por interpolación lineal
                </p>
                <p className="text-sm text-amber-900 leading-relaxed">
                  Al revisar estos datos, notarás que falta la información oficial del 2021. Esto no es un error
                  de la página. Durante ese año, debido a la pandemia, el INEC tuvo que ajustar sus
                  encuestas y se enfocó exclusivamente en medir temas de empleo, dejando en pausa
                  las preguntas sobre internet y tecnología. Las mediciones oficiales de las TIC se
                  retomaron con normalidad a mediados de 2022.
                </p>
              </div>
            </div>
          </div>

          {/* Banner azul — metodología */}
          <div className="flex items-start gap-2.5 rounded-xl border border-blue-100 bg-blue-50 p-3.5">
            <div className="shrink-0 mt-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 border border-blue-200">
              <svg className="h-4 w-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
                />
              </svg>
            </div>
            <div>
              <p className="text-xs font-bold text-blue-800 mb-0.5">Nota metodológica</p>
              <p className="text-xs text-blue-900 leading-relaxed">
                Para cubrir el vacío de información de este periodo, estimamos los porcentajes
                asumiendo un crecimiento constante entre los años adyacentes. Los valores del
                año 2021 corresponden a una{" "}
                <strong className="font-semibold">estimación propia</strong>{" "}
                calculada mediante{" "}
                <strong className="font-semibold">interpolación lineal</strong>,
                utilizando los datos oficiales del INEC de 2020 y 2022.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ══ Gráfico — siempre visible ══ */}
      <div className="mt-6 rounded-2xl bg-white/70 border border-slate-200 p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <div className="text-sm font-semibold text-slate-900">Indicadores TIC {year}</div>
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
            <YAxis domain={[0, 100]} stroke="#475569" />
            <Tooltip />
            <Bar dataKey="value" radius={[10, 10, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${entry.name}`} fill={colors[index]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-700">
          {chartData.map((e, index) => (
            <div key={`legend-${e.name}`} className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: colors[index] }} />
              <span className="font-semibold">{e.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ══ Tabla de indicadores — siempre visible ══ */}
      <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white/70">
        <div className="grid grid-cols-[1fr,110px]">
          <div className="px-4 py-3 text-sm font-semibold text-slate-800 bg-slate-50 border-b border-slate-200">
            Indicadores de TIC 2020–2025 (Nacional)
          </div>
          <div className="px-4 py-3 text-sm font-semibold text-slate-800 bg-slate-50 border-b border-slate-200 border-l text-center">
            {d.label}
          </div>

          {[
            ["IH (Hogares con Acceso a internet (%))", d.IH],
            ["UI (Personas que utilizan internet (%))", d.UI],
            ["CA (Personas que tienen celular activado (%))", d.CA],
            ["SP (Personas que tienen teléfono inteligente (%))", d.SP],
            ["AD (Analfabetismo digital (%))", d.AD],
          ].map(([name, val], i) => (
            <div key={name} className="contents">
              <div className={[
                "px-4 py-3 text-sm text-slate-800 border-b border-slate-200",
                i % 2 === 1 ? "bg-slate-50/60" : "bg-white/60",
              ].join(" ")}>
                {name}
              </div>
              <div className={[
                "px-4 py-3 text-sm text-slate-900 border-b border-slate-200 border-l text-right tabular-nums",
                i % 2 === 1 ? "bg-slate-50/60" : "bg-white/60",
              ].join(" ")}>
                {String(val).replace(".", ",")}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ══ Cálculo Estimado de ACC — solo para 2021 ══ */}
      {isEstimated && (
        <div className="mt-5 rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          {/* Título */}
          <div className="flex items-center gap-2 px-4 py-3 bg-slate-50 border-b border-slate-200">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-white text-xs font-bold">
              ∑
            </span>
            <span className="text-sm font-semibold text-slate-800">Cálculo Estimado de ACC</span>
          </div>
          {/* Imagen */}
          <div className="p-4">
            <img
              src="/calcAcc2021/acc_general.png"
              alt="Cálculo general estimado ACC 2021"
              className="max-w-lg w-full h-auto mx-auto rounded-lg object-contain"
              loading="lazy"
            />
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
          {isEstimated ? (
            /* ══ Cálculo especial año 2021 ══ */
            <div className="flex flex-col gap-6">
              {[
                { titulo: "Hogares con Acceso a internet (%)", img: "/calcAcc2021/ih.png" },
                { titulo: "Personas que utilizan internet (%)", img: "/calcAcc2021/ui.png" },
                { titulo: "Personas que tienen celular activado (%)", img: "/calcAcc2021/sp.png" },
                {
                  titulo: "Personas que tienen teléfono inteligente (%)",
                  img: "/calcAcc2021/pi.png",
                  nota: {
                    texto: [
                      "En 2020, el INEC reportó que el 81,8\u00a0% de las personas que tenían celular poseían un teléfono inteligente. ",
                      "Para igualar la base de medición de 2022 (que se calcula sobre toda la población mayor a 5 años), ",
                      "primero multiplicamos la tenencia de celular (62,9\u00a0%) por ese 81,8\u00a0% (",
                      null, // placeholder para la fórmula
                      ").",
                    ],
                    formula: "0{,}629 \\times 0{,}818 = 0{,}5145",
                  },
                },
                { titulo: "Analfabetismo digital (%)", img: "/calcAcc2021/ad.png" },
              ].map(({ titulo, img, nota }, i) => (
                <div key={i} className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                  {/* Título del indicador */}
                  <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 border-b border-slate-200">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-white text-xs font-bold">
                      {i + 1}
                    </span>
                    <span className="text-sm font-semibold text-slate-800">{titulo}</span>
                  </div>
                  {/* Nota metodológica (solo si existe) */}
                  {nota && (
                    <div className="mx-4 mb-3 rounded-lg border border-violet-200 bg-violet-50 overflow-hidden">
                      {/* Cabecera */}
                      <div className="flex items-center gap-2 px-3.5 py-2 bg-violet-100 border-b border-violet-200">
                        <svg className="h-4 w-4 shrink-0 text-violet-600" fill="none" viewBox="0 0 24 24"
                          stroke="currentColor" strokeWidth="1.8">
                          <path strokeLinecap="round" strokeLinejoin="round"
                            d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
                          />
                        </svg>
                        <span className="text-xs font-bold text-violet-800">Nota metodológica</span>
                      </div>

                      {/* Cuerpo */}
                      <div className="px-4 py-3 space-y-2 text-xs text-violet-900 leading-relaxed">
                        <p>
                          Al comparar el año 2020 con el 2022, el INEC cambió la forma de calcular
                          el porcentaje de teléfonos inteligentes:
                        </p>

                        <ul className="space-y-1 pl-3">
                          <li className="flex items-start gap-1.5">
                            <span className="mt-1 shrink-0 h-1.5 w-1.5 rounded-full bg-violet-400" />
                            <span>
                              <strong className="font-semibold">En 2022:</strong>{" "}
                              Lo calcularon sobre toda la población mayor de 5 años.
                            </span>
                          </li>
                          <li className="flex items-start gap-1.5">
                            <span className="mt-1 shrink-0 h-1.5 w-1.5 rounded-full bg-violet-400" />
                            <span>
                              <strong className="font-semibold">En 2020:</strong>{" "}
                              Lo calcularon solo sobre el grupo de personas que ya tenían un celular
                              (reportando un 81,8%).
                            </span>
                          </li>
                        </ul>

                        <p>
                          Para poder comparar ambos años de forma justa (sobre toda la población mayor
                          a 5 años), realizamos un ajuste matemático:
                        </p>

                        <ul className="space-y-1 pl-3">
                          <li className="flex items-start gap-1.5">
                            <span className="mt-1 shrink-0 h-1.5 w-1.5 rounded-full bg-violet-400" />
                            <span>
                              Primero, tomamos el indicador general de{" "}
                              <em>"Personas que tienen celular activado"</em>{" "}
                              del propio reporte del INEC de 2020, que fue del{" "}
                              <strong className="font-semibold">62,9%</strong> de la población total.
                            </span>
                          </li>
                          <li className="flex items-start gap-1.5">
                            <span className="mt-1 shrink-0 h-1.5 w-1.5 rounded-full bg-violet-400" />
                            <span>
                              Luego, calculamos a cuánto equivale ese{" "}
                              <strong className="font-semibold">81,8%</strong> dentro de ese grupo
                              con celular.
                            </span>
                          </li>
                        </ul>

                        <p>
                          Al multiplicar ambas cifras (<InlineMath math={nota.formula} />),
                          obtenemos que en 2020 el{" "}
                          <strong className="font-semibold">51,45%</strong> de la población total
                          poseía un teléfono inteligente. Este es el valor real que usamos como base
                          para nuestras estimaciones.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Imagen del cálculo */}
                  <div className="p-4">
                    <img
                      src={img}
                      alt={`Cálculo interpolación lineal — ${titulo}`}
                      className="max-w-lg w-full h-auto mx-auto rounded-lg object-contain"
                      loading="lazy"
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* ══ Cálculo normal (otros años) ══ */
            <div className="flex flex-col items-center gap-4">
              <BlockMath math={"ACC = \\frac{IH + UI + CA + SP + (1 - AI)}{5}"} />

              <div className="w-full max-w-2xl">
                <ul className="list-disc pl-6 text-slate-800">
                  <li>IH = {d.IH}% = <b>{calc.IH}</b></li>
                  <li>UI = {d.UI}% = <b>{calc.UI}</b></li>
                  <li>CA = {d.CA}% = <b>{calc.CA}</b></li>
                  <li>SP = {d.SP}% = <b>{calc.SP}</b></li>
                  <li>
                    AI = 1 − {Number((d.AD / 100).toFixed(3))} = <b>{calc.AI}</b>
                  </li>
                </ul>
              </div>

              <BlockMath
                math={`ACC = \\frac{(${calc.IH} + ${calc.UI} + ${calc.CA} + ${calc.SP} + ${calc.AI})}{5}`}
              />
              <BlockMath math={`ACC = \\frac{${calc.sum}}{5} = ${calc.ACC}`} />

              {/* Botones de datos — todos los años */}
              <div className="w-full max-w-2xl mt-4 flex flex-wrap justify-center gap-3">
                {/* XLSX */}
                <button
                  onClick={openXlsxPanel}
                  className="flex items-center gap-2 text-sm font-bold px-6 py-3 rounded-xl
                             bg-primary text-white shadow-md
                             hover:scale-105 hover:shadow-lg transition duration-200"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                  </svg>
                  Ver Datos (XLSX)
                </button>

                {/* PDF */}
                <button
                  onClick={() => setOpenPdf((p) => !p)}
                  className="flex items-center gap-2 text-sm font-bold px-6 py-3 rounded-xl
                             bg-rose-600 text-white shadow-md
                             hover:scale-105 hover:bg-rose-700 hover:shadow-lg transition duration-200"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                  {openPdf ? "Cerrar PDF" : "Ver Datos (PDF)"}
                </button>
              </div>
            </div>
          )}

          {/* ✅ Panel PDF */}
          {openPdf && (
            <div className="w-full mt-4 rounded-2xl border border-rose-200 bg-white/80 shadow-sm overflow-hidden">
              <div className="px-6 py-4 bg-rose-50 border-b border-rose-200 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <svg className="h-5 w-5 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                  <span className="text-rose-900 font-bold text-sm">Datos ACC — PDF</span>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={pdfFile}
                    download
                    className="text-xs font-semibold px-3 py-1 rounded-full border
                               bg-rose-100 text-rose-700 border-rose-200 hover:bg-rose-200 transition"
                  >
                    Descargar PDF
                  </a>
                  <button
                    onClick={() => setOpenPdf(false)}
                    className="text-xs font-semibold px-3 py-1 rounded-full border bg-slate-900 text-white/90 border-slate-800 hover:bg-slate-800 transition"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
              <iframe
                src={pdfFile}
                title="Datos ACC — PDF (INEC 2020)"
                className="w-full"
                style={{ height: "680px", border: "none" }}
              />
            </div>
          )}

          {/* ✅ Panel XLSX */}
          {openData && (
            <div className="w-full mt-4 rounded-2xl border border-slate-200 bg-white/80 shadow-sm overflow-hidden">
              <div className="px-6 py-4 bg-white/70 border-b border-slate-200 flex items-start justify-between gap-4">
                <div>
                  <div className="text-slate-900 font-bold">Datos ACC — XLSX</div>
                  <div className="text-slate-600 text-sm mt-1">
                    Archivo: <b>{ACC_XLSX_FILE}</b>
                    {activeSheet ? (
                      <>
                        {" "}
                        · Hoja: <b>{activeSheet}</b>
                      </>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={ACC_XLSX_FILE}
                    download
                    className="text-xs font-semibold px-3 py-1 rounded-full border
                                 bg-[color:var(--primary)]/10 text-[color:var(--primary)]
                                 border-[color:var(--primary)]/30 hover:bg-[color:var(--primary)]/20 transition"
                  >
                    Descargar XLSX
                  </a>
                  <button
                    onClick={() => setOpenData(false)}
                    className="text-xs font-semibold px-3 py-1 rounded-full border bg-slate-900 text-white/90 border-slate-800 hover:bg-slate-800 transition"
                  >
                    Cerrar
                  </button>
                </div>
              </div>

              <div className="p-4 bg-white">
                {/* controles */}
                <div className="mb-3 flex items-center gap-3 flex-wrap">
                  <button
                    onClick={loadXlsxPreview}
                    className="text-xs font-semibold px-3 py-1 rounded-full border bg-white/70 text-slate-700 border-slate-200 hover:bg-white transition"
                    disabled={loadingXlsx}
                  >
                    {loadingXlsx ? "Cargando..." : "Recargar XLSX"}
                  </button>

                  {sheets.length > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-600">Hoja:</span>
                      <select
                        value={activeSheet}
                        onChange={(e) => changeSheet(e.target.value)}
                        className="text-xs px-3 py-1 rounded-full border bg-white/80 text-slate-700 border-slate-200"
                      >
                        {sheets.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <span className="text-xs text-slate-600">(Vista previa: primeras 140 filas)</span>
                </div>

                {xlsxError ? (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {xlsxError}
                    <div className="mt-2 text-xs text-red-700">
                      Verifica que el archivo exista en <b>public/dataAcc/</b> y que el nombre coincida.
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-200 overflow-auto max-h-[560px]">
                    <table className="min-w-full text-sm">
                      <thead className="sticky top-0 bg-slate-50 border-b border-slate-200">
                        <tr>
                          {table.headers.map((h, idx) => (
                            <th
                              key={`h-${idx}`}
                              className="text-left px-3 py-2 font-semibold text-slate-800 whitespace-nowrap"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody>
                        {table.rows.map((r, i) => (
                          <tr key={`r-${i}`} className={i % 2 ? "bg-slate-50/40" : "bg-white"}>
                            {table.headers.map((_, j) => (
                              <td
                                key={`c-${i}-${j}`}
                                className="px-3 py-2 text-slate-800 whitespace-nowrap"
                              >
                                {r?.[j] !== undefined && r?.[j] !== null ? String(r[j]) : ""}
                              </td>
                            ))}
                          </tr>
                        ))}

                        {table.rows.length === 0 && !loadingXlsx && (
                          <tr>
                            <td className="px-3 py-4 text-slate-600" colSpan={Math.max(1, table.headers.length)}>
                              No hay filas para mostrar en la vista previa.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}