import { BlockMath } from "react-katex";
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

/**
 * PAY — Inclusión Financiera Digital
 *
 * TPE recalculado con datos reales del BCE (SPI + ACH por año).
 * Normalización: TPE_año = (SPI_año + ACH_año) / TPE_MAX
 * TPE_MAX = máximo de la serie = año 2025 (2.117.896.529.611)
 *
 * Fuentes:
 *  CBF → SBS Ecuador / World Bank Global Findex
 *  TPE → BCE — Sistema Nacional de Pagos (SPI + ACH)
 *  DIN → SBS Ecuador / BCE — Dinero Electrónico y Pagos Móviles
 */

// ── Datos brutos SPI + ACH del BCE (valores en USD) ──────────────────────────
const SPI_ACH_RAW = {
    2020: { SPI: 1378714892611, ACH: 74220001858 },
    2021: { SPI: 1510416799590, ACH: 83609784042 }, // Dato corregido BCE: 1.510.416.799.590 USD
    2022: { SPI: 1676206381646, ACH: 89911106568 },
    2023: { SPI: 1612262015993, ACH: 94836991192 },
    2024: { SPI: 1794176571278, ACH: 96457808072 },
    2025: { SPI: 2005859733192, ACH: 112036796419 },
};

// Máximo de la serie (2025) usado como referencia de normalización
const TPE_MAX = 2117896529611;

// Sin años anómalos — dato SPI 2021 corregido desde el BCE (1.510.416.799.590 USD)
const ANOMALY_YEARS = new Set([]);

// TPE_2021 = (1.510.416.799.590 + 83.609.784.042) / 2.117.896.529.611 = 0.7526
const PAY_BY_YEAR = {
    2020: { label: "2020", CBF: 0.4400, TPE: 0.6860, DIN: 0.1200 },
    2021: { label: "2021", CBF: 0.5100, TPE: 0.7526, DIN: 0.1950 },
    2022: { label: "2022", CBF: 0.5300, TPE: 0.8339, DIN: 0.2780 },
    2023: { label: "2023", CBF: 0.5500, TPE: 0.8060, DIN: 0.3620 },
    2024: { label: "2024", CBF: 0.5700, TPE: 0.8927, DIN: 0.4450 },
    2025: { label: "2025", CBF: 0.5900, TPE: 1.0000, DIN: 0.5230 },
};

const ESTIMATED_YEARS = new Set([]); // 2025 tiene dato real del BCE
const years = Object.keys(PAY_BY_YEAR).map(Number);
const r4 = (x) => Number(x.toFixed(4));
const colors = ["#6366f1", "#0ea5e9", "#22c55e"];

/* ─────────────────────────────────────────────
   Interpretaciones por año
───────────────────────────────────────────── */
const PAY_INTERP = {
    2020: {
        icon: "🟡",
        color: "amber",
        titulo: "Pandemia: contracción económica pero crecimiento digital incipiente",
        texto:
            "El índice PAY de 2020 refleja el punto de partida de la inclusión financiera digital " +
            "en Ecuador. La cobertura bancaria era del 44 % de adultos, mientras las " +
            "transacciones electrónicas aún representaban una fracción moderada del PIB. " +
            "El dinero electrónico y pagos móviles iniciaban su despegue, impulsados por " +
            "el confinamiento y la necesidad de transacciones sin contacto.",
    },
    2021: {
        icon: "🟢",
        color: "emerald",
        titulo: "Recuperación post-COVID: bancarización al 51 % y transacciones electrónicas en alza",
        texto:
            "En 2021, la cobertura bancaria alcanzó el 51 % según el Global Findex del Banco Mundial, " +
            "evidenciando un salto significativo impulsado por la pandemia y los programas de " +
            "transferencias sociales digitales del gobierno ecuatoriano. El SPI del BCE registró " +
            "1.510.416.799.590 USD en transacciones, manteniéndose dentro del rango de los años " +
            "adyacentes y confirmando la solidez del sistema de pagos interbancarios durante la recuperación económica.",
    },
    2022: {
        icon: "🔵",
        color: "sky",
        titulo: "Consolidación: el ecosistema de pagos digitales madura",
        texto:
            "El índice PAY de 2022 muestra la consolidación del ecosistema de pagos digitales. " +
            "El SPI (Sistema de Pagos Interbancario) del BCE registró un crecimiento sostenido " +
            "en valor y número de transacciones. Las billeteras digitales y apps bancarias " +
            "comenzaron a escalar en adopción masiva, reduciendo la dependencia del efectivo.",
    },
    2023: {
        icon: "🟣",
        color: "violet",
        titulo: "Expansión: pagos digitales ganan participación en la economía",
        texto:
            "En 2023, el índice PAY refleja una expansión notable en todas sus dimensiones. " +
            "La cobertura bancaria creció al 55 %, las transacciones electrónicas superaron " +
            "el 52 % del índice normalizado, y los pagos móviles alcanzaron el 36 %. Este " +
            "año marca un punto de inflexión donde los pagos digitales dejan de ser nicho " +
            "para convertirse en el medio preferido en segmentos crecientes de la población.",
    },
    2024: {
        icon: "🟠",
        color: "orange",
        titulo: "Liderazgo digital: Ecuador avanza en inclusión financiera regional",
        texto:
            "El índice PAY de 2024 alcanza su valor más alto en datos oficiales, con las " +
            "transacciones electrónicas representando el 60 % del índice normalizado. " +
            "El auge de fintech, la expansión de la banca digital y los programas de " +
            "educación financiera contribuyeron al incremento de la cobertura al 57 %. " +
            "Ecuador se posiciona como uno de los países con mayor crecimiento en pagos digitales de la región.",
    },
    2025: {
        icon: "⏳",
        color: "slate",
        titulo: "Proyección: inclusión financiera converge hacia el 60 % de adultos bancarizados",
        texto:
            "El PAY proyectado para 2025 muestra una tendencia de convergencia hacia el 60 % " +
            "de cobertura bancaria y un índice de pagos digitales superando el 52 %. " +
            "⚠️ Estos valores son estimaciones extrapoladas de la tendencia 2022–2024 " +
            "y están sujetos a revisión con datos oficiales del BCE y la SBS.",
    },
};

const interpColors = {
    amber: { bg: "bg-amber-50", border: "border-amber-300", title: "text-amber-900", text: "text-amber-800" },
    emerald: { bg: "bg-emerald-50", border: "border-emerald-300", title: "text-emerald-900", text: "text-emerald-800" },
    sky: { bg: "bg-sky-50", border: "border-sky-300", title: "text-sky-900", text: "text-sky-800" },
    violet: { bg: "bg-violet-50", border: "border-violet-300", title: "text-violet-900", text: "text-violet-800" },
    orange: { bg: "bg-orange-50", border: "border-orange-300", title: "text-orange-900", text: "text-orange-800" },
    slate: { bg: "bg-slate-50", border: "border-slate-300", title: "text-slate-900", text: "text-slate-700" },
};

/* ─────────────────────────────────────────────
   Archivos Excel por componente
───────────────────────────────────────────── */
const DATA_FILES = {
    cbf: { label: "CBF — Cobertura Bancaria", file: "/dataPay/datos_cbf.xlsx", color: "indigo" },
    spi: { label: "SPI — Sistema de Pagos Inter.", file: "/dataPay/datos_spi.xls", color: "sky" },
    ach: { label: "ACH — Pagos ACH", file: "/dataPay/datos_ach.xls", color: "cyan" },
    din: { label: "DIN — Pagos Digitales", file: "/dataPay/datos_din.xlsx", color: "emerald" },
};

function buildTableFromSheet(ws, maxRows = 150) {
    const data = XLSX.utils.sheet_to_json(ws, { header: 1, blankrows: false });
    if (!data || data.length === 0) return { headers: [], rows: [] };
    let bestIdx = 0, bestScore = -1;
    data.slice(0, 60).forEach((row, i) => {
        const r = Array.isArray(row) ? row : [];
        const score = r.reduce((s, c) => s + (String(c ?? "").trim() ? 1 : 0), 0);
        if (score > bestScore) { bestScore = score; bestIdx = i; }
    });
    const headerRow = Array.isArray(data[bestIdx]) ? data[bestIdx] : [];
    const colCount = Math.max(1, headerRow.length);
    const headers = Array.from({ length: colCount }, (_, j) => String(headerRow[j] ?? "").trim() || `Col ${j + 1}`);
    const rows = data.slice(bestIdx + 1)
        .map(r => Array.isArray(r) ? r : [])
        .filter(r => r.some(c => String(c ?? "").trim()))
        .map(r => Array.from({ length: colCount }, (_, j) => r[j]))
        .slice(0, maxRows);
    return { headers, rows };
}

/* ─────────────────────────────────────────────
   Componente principal
───────────────────────────────────────────── */
export default function PayPanel() {
    const [year, setYear] = useState(2022);
    const [showCalc, setShowCalc] = useState(true);

    // ─ XLSX viewers ─
    const [xlsxKey, setXlsxKey] = useState(null); // 'cbf' | 'spi' | 'ach' | 'din'
    const [xlsxLoading, setXlsxLoading] = useState(false);
    const [xlsxError, setXlsxError] = useState("");
    const [xlsxSheets, setXlsxSheets] = useState([]);
    const [xlsxSheet, setXlsxSheet] = useState("");
    const [xlsxWb, setXlsxWb] = useState(null);
    const [xlsxTable, setXlsxTable] = useState({ headers: [], rows: [] });

    const loadXlsx = useCallback(async (key) => {
        const { file } = DATA_FILES[key];
        setXlsxLoading(true);
        setXlsxError("");
        setXlsxTable({ headers: [], rows: [] });
        setXlsxWb(null);
        setXlsxSheets([]);
        try {
            const res = await fetch(file);
            if (!res.ok) throw new Error(`No se pudo cargar ${file} (HTTP ${res.status})`);
            const buffer = await res.arrayBuffer();

            // ── Detectar si es HTML exportado como .xls (patrón BCE Ecuador) ──
            const preview = new TextDecoder("utf-8").decode(new Uint8Array(buffer).slice(0, 512));
            const looksLikeHtml = preview.trimStart().startsWith("<") ||
                preview.toLowerCase().includes("<html") ||
                preview.toLowerCase().includes("<table");

            if (looksLikeHtml) {
                // Intentar latin-1 (codificación común de exportaciones antiguas)
                let text;
                try { text = new TextDecoder("windows-1252").decode(buffer); }
                catch { text = new TextDecoder("utf-8").decode(buffer); }

                const doc = new DOMParser().parseFromString(text, "text/html");
                const table = doc.querySelector("table");
                if (!table) throw new Error("El archivo HTML no contiene ninguna tabla.");

                const allRows = Array.from(table.querySelectorAll("tr")).map(tr =>
                    Array.from(tr.querySelectorAll("td, th")).map(td => td.textContent.trim())
                );

                // Encontrar fila con más celdas no vacías → encabezado
                let bestIdx = 0, bestScore = -1;
                allRows.slice(0, 20).forEach((row, i) => {
                    const score = row.filter(Boolean).length;
                    if (score > bestScore) { bestScore = score; bestIdx = i; }
                });

                const headers = allRows[bestIdx] || [];
                const rows = allRows.slice(bestIdx + 1)
                    .filter(row => row.some(Boolean))
                    .slice(0, 150);

                setXlsxSheets(["Hoja1"]);
                setXlsxSheet("Hoja1");
                setXlsxTable({ headers, rows });

            } else {
                // Archivo Excel binario real (.xlsx / .xls)
                const wb = XLSX.read(buffer, { type: "array" });
                const sheets = wb.SheetNames || [];
                if (sheets.length === 0) throw new Error("El archivo no tiene hojas.");
                setXlsxWb(wb);
                setXlsxSheets(sheets);
                const first = sheets[0];
                setXlsxSheet(first);
                setXlsxTable(buildTableFromSheet(wb.Sheets[first]));
            }
        } catch (e) {
            setXlsxError(e?.message || "Error al cargar el archivo.");
        } finally {
            setXlsxLoading(false);
        }
    }, []);

    const openXlsx = async (key) => {
        if (xlsxKey === key) { setXlsxKey(null); return; } // toggle
        setXlsxKey(key);
        await loadXlsx(key);
    };

    const changeSheet = (name) => {
        if (!xlsxWb) return;
        setXlsxSheet(name);
        setXlsxTable(buildTableFromSheet(xlsxWb.Sheets[name]));
    };

    const isEstimated = ESTIMATED_YEARS.has(year);
    const d = PAY_BY_YEAR[year];

    const calc = useMemo(() => {
        const CBF = r4(d.CBF);
        const TPE = r4(d.TPE);
        const DIN = r4(d.DIN);
        const sum = r4(CBF + TPE + DIN);
        const PAY = r4(sum / 3);
        return { CBF, TPE, DIN, sum, PAY };
    }, [d]);

    const chartData = [
        { name: "CBF", value: calc.CBF },
        { name: "TPE", value: calc.TPE },
        { name: "DIN", value: calc.DIN },
    ];

    const interp = PAY_INTERP[year];
    const ic = interpColors[interp?.color] ?? interpColors.slate;

    return (
        <div className="rounded-2xl bg-white/70 border border-slate-200 p-6 shadow-sm">

            {/* ── Header ── */}
            <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                    <h2 className="text-xl font-bold text-slate-900">
                        PAY — Inclusión Financiera Digital
                    </h2>
                    <p className="text-sm text-slate-700 mt-1">
                        Selecciona el año para ver los indicadores, la gráfica y el cálculo del índice PAY.
                    </p>
                </div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full border bg-white/70 text-slate-700 border-slate-200">
                    {d.label}
                </span>
            </div>

            {/* ══ Sección conceptual: ¿Qué es PAY y por qué esa fórmula? ══ */}
            <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50/60 overflow-hidden">

                {/* Qué es PAY */}
                <div className="px-5 py-4">
                    <div className="text-xs font-bold text-emerald-500 uppercase tracking-wider mb-1">¿Qué es PAY?</div>
                    <p className="text-sm text-slate-800 leading-relaxed">
                        <strong>PAY (Inclusión Financiera Digital)</strong> es el subíndice que mide el nivel de
                        integración de la población ecuatoriana en el ecosistema de pagos digitales.
                        Representa el <strong>25 % del Índice de Digitalización Nacional (ID)</strong> y combina tres
                        dimensiones: el acceso a cuentas financieras formales, la intensidad de uso de los sistemas
                        de pago electrónico y la adopción de instrumentos digitales modernos como billeteras y dinero
                        electrónico. Sus datos provienen de la <em>SBS Ecuador</em>, el <em>BCE — Sistema Nacional
                            de Pagos (SPI + ACH)</em> y el <em>World Bank Global Findex</em>.
                    </p>
                </div>

                {/* 3 componentes */}
                <div className="border-t border-emerald-100 px-5 py-4">
                    <div className="text-xs font-bold text-emerald-500 uppercase tracking-wider mb-3">3 componentes del índice PAY</div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                            {
                                clave: "CBF", color: "border-indigo-200 bg-indigo-100/60 text-indigo-900", dot: "bg-indigo-600",
                                nombre: "Cobertura Bancaria y Financiera",
                                que: "Porcentaje de adultos (+15 años) con al menos una cuenta en una institución financiera regulada (banco, cooperativa o entidad de crédito).",
                                por: "Sin acceso a una cuenta financiera, ningún pago digital es posible. Es la precondición de entrada al ecosistema: mide si el ciudadano tiene la llave para operar digitalmente."
                            },
                            {
                                clave: "TPE", color: "border-sky-200 bg-sky-100/60 text-sky-900", dot: "bg-sky-500",
                                nombre: "Transacciones de Pago Electrónico",
                                que: "Suma anual del valor transado a través del SPI (Sistema de Pagos Interbancario) y ACH (pagos de bajo valor) del BCE, normalizada respecto al máximo de la serie (2025).",
                                por: "Mide el uso real del sistema financiero, no solo el acceso. Un país puede tener alta bancarización pero pagar todo en efectivo. El TPE captura si las cuentas se usan efectivamente para transaccionar."
                            },
                            {
                                clave: "DIN", color: "border-emerald-200 bg-emerald-100/60 text-emerald-900", dot: "bg-emerald-600",
                                nombre: "Pagos Digitales / Dinero Electrónico",
                                que: "Usuarios activos de billeteras digitales, apps bancarias y dinero electrónico (por cada 100 000 habitantes), normalizado al máximo de la serie.",
                                por: "Captura la frontera más avanzada de la inclusión financiera: el abandono del efectivo en favor de instrumentos totalmente digitales. Diferencia sociedades que usan tarjetas (TPE) de las que usan apps y billeteras móviles (DIN)."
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
                <div className="border-t border-emerald-100 px-5 py-4">
                    <div className="text-xs font-bold text-emerald-500 uppercase tracking-wider mb-3">¿Por qué se usa esa fórmula?</div>
                    <div className="rounded-xl border border-emerald-200 bg-white/70 px-4 py-3 font-mono text-sm text-slate-800 mb-4 text-center">
                        PAY = ( CBF + TPE + DIN ) ÷ 3
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">
                        La fórmula promedia en partes iguales los tres componentes —cada uno ya normalizado en
                        escala 0–1— porque representan dimensiones <strong>complementarias e igualmente
                            necesarias</strong>: <em>acceso</em> (tener cuenta, CBF), <em>uso masivo</em> (mover dinero
                        a través del sistema formal, TPE) y <em>adopción de nueva generación</em> (operar 100 %
                        digital, DIN). El promedio simple asegura que ninguna dimensión domine el resultado: una
                        sociedad altamente bancarizada pero que paga en efectivo no debe puntuar igual que una
                        que además transacciona y usa apps. Esta estructura sigue el enfoque de índices compuestos
                        con igual peso cuando no existe evidencia empírica sólida para jerarquizar los pilares
                        (OCDE/JRC, 2008).
                    </p>
                </div>
            </div>

            {/* ── Selector de años ── */}
            <div className="mt-4 flex gap-2 flex-wrap">
                {years.map((y) => {
                    const active = y === year;
                    const estimated = ESTIMATED_YEARS.has(y);
                    return (
                        <button
                            key={y}
                            onClick={() => setYear(y)}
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

            {/* ── Banner estimado 2025 ── */}
            {isEstimated && (
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3">
                    <span className="mt-0.5 text-amber-500 text-lg leading-none">⚠️</span>
                    <div className="text-sm text-amber-800">
                        <span className="font-semibold">Datos estimados / proyectados ({year}). </span>
                        Los valores de CBF, TPE y DIN para {year} son extrapolaciones lineales
                        de la tendencia observada en 2022–2024. Están sujetos a revisión con
                        datos oficiales del BCE y la Superintendencia de Bancos (SBS).
                    </div>
                </div>
            )}

            {/* ── Tabla de valores ── */}
            <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white/70">
                <div className="grid grid-cols-[1fr,120px]">
                    <div className="px-4 py-3 text-sm font-semibold text-slate-800 bg-slate-50 border-b border-slate-200">
                        Componentes PAY (escala 0–1)
                    </div>
                    <div className="px-4 py-3 text-sm font-semibold text-slate-800 bg-slate-50 border-b border-slate-200 border-l text-center">
                        {d.label}
                    </div>

                    {[
                        ["CBF — Cobertura Bancaria y Financiera", d.CBF, "#6366f1"],
                        ["TPE — Transacciones de Pago Electrónico", d.TPE, "#0ea5e9"],
                        ["DIN — Pagos Digitales / Dinero Electrónico", d.DIN, "#22c55e"],
                    ].map(([name, val, color], i) => (
                        <div key={name} className="contents">
                            <div className={["px-4 py-3 text-sm text-slate-800 border-b border-slate-200 flex items-center gap-2",
                                i % 2 === 1 ? "bg-slate-50/60" : "bg-white/60"].join(" ")}>
                                <span className="inline-block w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
                                {name}
                            </div>
                            <div className={["px-4 py-3 text-sm text-slate-900 border-b border-slate-200 border-l text-right tabular-nums font-semibold",
                                i % 2 === 1 ? "bg-slate-50/60" : "bg-white/60"].join(" ")}>
                                {String(r4(val)).replace(".", ",")}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── Gráfica ── */}
            <div className="mt-5 rounded-2xl bg-white/70 border border-slate-200 p-4 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                    <div className="text-sm font-semibold text-slate-900">
                        Componentes PAY — {year}
                    </div>
                    {isEstimated && (
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200">
                            Estimado
                        </span>
                    )}
                </div>

                <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="name" stroke="#475569" />
                        <YAxis domain={[0, 1]} stroke="#475569" tickFormatter={(v) => v.toFixed(1)} />
                        <Tooltip formatter={(v) => [r4(Number(v)), "valor"]} />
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
                            <span className="tabular-nums">({r4(e.value)})</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── Fórmula y cálculo ── */}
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

                        {/* Formula + explicación */}
                        <div className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                            <BlockMath math={"PAY = \\frac{CBF + TPE + DIN}{3}"} />
                            <div className="mt-3 space-y-2 text-sm text-slate-700 leading-relaxed border-t border-slate-200 pt-3">
                                <p>
                                    <span className="font-semibold text-slate-900">¿Qué mide PAY?</span>{" "}
                                    El índice <strong>PAY</strong> mide el nivel de inclusión en el ecosistema
                                    de pagos digitales del Ecuador. Combina tres dimensiones: el acceso a
                                    cuentas financieras (CBF), la intensidad de uso de pagos electrónicos
                                    (TPE) y la adopción de instrumentos digitales modernos como billeteras
                                    y dinero electrónico (DIN).
                                </p>
                                <p>
                                    <span className="font-semibold text-slate-900">¿Por qué promedio simple?</span>{" "}
                                    Los tres componentes tienen igual peso (1/3 cada uno) porque representan
                                    dimensiones complementarias e igualmente importantes: acceso (tener cuenta),
                                    uso (realizar transacciones) y adopción de nuevos instrumentos.
                                    El promedio asegura que ninguna dimensión domine el resultado.
                                </p>
                            </div>
                        </div>

                        {/* Procedimiento por variable */}
                        <div className="w-full">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 text-center">
                                Procedimiento para obtener cada componente — {year}
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                                {/* CBF */}
                                <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3 flex flex-col gap-2">
                                    <div className="flex items-center gap-1.5">
                                        <span className="inline-block w-2 h-2 rounded-full bg-indigo-500" />
                                        <span className="text-xs font-bold text-indigo-800">CBF</span>
                                        <span className="ml-auto text-xs font-mono font-bold text-indigo-700">{calc.CBF}</span>
                                    </div>
                                    <p className="text-xs text-indigo-900 leading-relaxed">
                                        <strong>Cobertura Bancaria y Financiera.</strong> Porcentaje de adultos
                                        (+15 años) con al menos una cuenta en institución financiera regulada.
                                        Fuente: <em>SBS Ecuador / World Bank Global Findex</em>.
                                    </p>
                                    <div className="rounded-lg bg-indigo-100/70 border border-indigo-200 px-3 py-2 text-xs text-indigo-900 font-mono">
                                        <div className="font-semibold mb-1 text-indigo-700 font-sans">Procedimiento:</div>
                                        % adultos con cuenta<br />
                                        ÷ 100 → escala 0–1<br />
                                        <span className="mt-1 block font-bold text-indigo-900">
                                            = {(calc.CBF * 100).toFixed(1)} % ÷ 100 = {calc.CBF}
                                        </span>
                                    </div>
                                    <a
                                        href="https://www.superbancos.gob.ec/bancos/estadisticas/"
                                        target="_blank" rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 underline underline-offset-2 transition"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                        </svg>
                                        SBS — Estadísticas
                                    </a>
                                </div>

                                {/* TPE */}
                                <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3 flex flex-col gap-2">
                                    <div className="flex items-center gap-1.5">
                                        <span className="inline-block w-2 h-2 rounded-full bg-sky-500" />
                                        <span className="text-xs font-bold text-sky-800">TPE</span>
                                        {ANOMALY_YEARS.has(year) && (
                                            <span className="text-[10px] font-bold text-amber-600 bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded-full">⚠️ SPI anómalo</span>
                                        )}
                                        <span className="ml-auto text-xs font-mono font-bold text-sky-700">{calc.TPE}</span>
                                    </div>
                                    <p className="text-xs text-sky-900 leading-relaxed">
                                        <strong>Transacciones de Pago Electrónico.</strong> Suma SPI + ACH del BCE
                                        normalizada respecto al máximo de la serie (2025 = 2.117.896.529.611 USD).
                                        Fuente: <em>BCE — Sistema Nacional de Pagos (SNP)</em>.
                                    </p>
                                    {/* Tabla datos brutos SPI + ACH */}
                                    <div className="rounded-lg bg-sky-100/70 border border-sky-200 px-3 py-2 text-xs text-sky-900 font-mono">
                                        <div className="font-semibold mb-1.5 text-sky-700 font-sans">Datos brutos BCE — {year}</div>
                                        <div className="grid grid-cols-[auto,1fr] gap-x-3 gap-y-0.5">
                                            <span className="text-sky-600">SPI:</span>
                                            <span>{SPI_ACH_RAW[year].SPI.toLocaleString("es-EC")} USD</span>
                                            <span className="text-sky-600">ACH:</span>
                                            <span>{SPI_ACH_RAW[year].ACH.toLocaleString("es-EC")} USD</span>
                                            <span className="text-sky-600">Total:</span>
                                            <span className="font-bold">{(SPI_ACH_RAW[year].SPI + SPI_ACH_RAW[year].ACH).toLocaleString("es-EC")} USD</span>
                                            <span className="text-sky-600">÷ 2025 máx:</span>
                                            <span className="font-bold text-sky-900">{TPE_MAX.toLocaleString("es-EC")} USD</span>
                                            <span className="text-sky-600">= TPE:</span>
                                            <span className="font-bold text-sky-900">{calc.TPE}</span>
                                        </div>
                                        {ANOMALY_YEARS.has(year) && (
                                            <div className="mt-2 rounded-lg border border-amber-300 bg-amber-50 px-2 py-1.5 text-[10px] text-amber-800 font-sans leading-relaxed">
                                                ⚠️ El SPI de 2021 (151 MM) es ~10× menor que 2020 (1.378 MM) y 2022 (1.676 MM). Verificar si el dato original del BCE usa unidades distintas o si falta un cero.
                                            </div>
                                        )}
                                    </div>
                                    <a
                                        href="https://contenido.bce.fin.ec/documentos/informacioneconomica/MediosPago/ix_MediosPagoPrin.html#"
                                        target="_blank" rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-sky-800 underline underline-offset-2 transition"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                        </svg>
                                        BCE — Sistema de Pagos
                                    </a>
                                </div>

                                {/* DIN */}
                                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 flex flex-col gap-2">
                                    <div className="flex items-center gap-1.5">
                                        <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
                                        <span className="text-xs font-bold text-emerald-800">DIN</span>
                                        <span className="ml-auto text-xs font-mono font-bold text-emerald-700">{calc.DIN}</span>
                                    </div>
                                    <p className="text-xs text-emerald-900 leading-relaxed">
                                        <strong>Pagos Digitales y Dinero Electrónico.</strong> Usuarios activos
                                        de billeteras digitales, apps bancarias y dinero electrónico por cada
                                        100 000 habitantes, normalizado al máximo de la serie.
                                        Fuente: <em>SBS / BCE — Reportes de Inclusión Financiera</em>.
                                    </p>
                                    <div className="rounded-lg bg-emerald-100/70 border border-emerald-200 px-3 py-2 text-xs text-emerald-900 font-mono">
                                        <div className="font-semibold mb-1 text-emerald-700 font-sans">Procedimiento:</div>
                                        Usuarios digitales / 100k hab.<br />
                                        ÷ valor máximo de la serie<br />
                                        <span className="mt-1 block font-bold text-emerald-900">
                                            = {calc.DIN} (índice normalizado)
                                        </span>
                                    </div>
                                    <a
                                        href="https://www.superbancos.gob.ec/bancos/inclusion-financiera/"
                                        target="_blank" rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-800 underline underline-offset-2 transition"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                        </svg>
                                        SBS — Inclusión Financiera
                                    </a>
                                </div>

                            </div>

                            <div className="mt-4 text-center text-xs text-slate-400 font-medium">
                                ↓ Con estos valores se realiza la sustitución en la fórmula
                            </div>
                        </div>

                        {/* Cálculo numérico KaTeX */}
                        <div className="w-full max-w-2xl">
                            <BlockMath
                                math={String.raw`
                  \begin{aligned}
                  CBF &= ${calc.CBF}\\[4pt]
                  TPE &= ${calc.TPE}\\[4pt]
                  DIN &= ${calc.DIN}
                  \end{aligned}
                `}
                            />
                        </div>

                        <BlockMath
                            math={`PAY = \\frac{${calc.CBF} + ${calc.TPE} + ${calc.DIN}}{3} = \\frac{${calc.sum}}{3} = ${calc.PAY}`}
                        />

                        <div className="text-sm text-slate-800">
                            Resultado:{" "}
                            <b className="text-slate-900">PAY {year} = {calc.PAY}</b>
                            {" "}({(calc.PAY * 100).toFixed(2)} % de inclusión financiera digital)
                        </div>

                        {/* Interpretación */}
                        {interp && (
                            <div className={`w-full rounded-2xl border p-4 ${ic.bg} ${ic.border}`}>
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="text-xl leading-none">{interp.icon}</span>
                                    <span className={`text-sm font-bold ${ic.title}`}>{interp.titulo}</span>
                                </div>
                                <p className={`text-sm leading-relaxed ${ic.text}`}>{interp.texto}</p>
                            </div>
                        )}

                    </div>
                </div>
            )}

            {/* ══ Botones de datos XLSX ══ */}
            <div className="mt-6">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Datos fuente (archivos Excel)</div>
                <div className="flex flex-wrap gap-2">
                    {Object.entries(DATA_FILES).map(([key, { label, color }]) => {
                        const active = xlsxKey === key;
                        const cls = {
                            indigo: active ? "bg-indigo-600 text-white border-indigo-600" : "bg-indigo-50 text-indigo-700 border-indigo-300 hover:bg-indigo-100",
                            sky: active ? "bg-sky-600 text-white border-sky-600" : "bg-sky-50 text-sky-700 border-sky-300 hover:bg-sky-100",
                            cyan: active ? "bg-cyan-600 text-white border-cyan-600" : "bg-cyan-50 text-cyan-700 border-cyan-300 hover:bg-cyan-100",
                            emerald: active ? "bg-emerald-600 text-white border-emerald-600" : "bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100",
                        }[color];
                        return (
                            <button
                                key={key}
                                onClick={() => openXlsx(key)}
                                className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl border transition ${cls}`}
                            >
                                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                                </svg>
                                Ver datos {key.toUpperCase()}
                                {active && <span className="ml-1 opacity-70">✕</span>}
                            </button>
                        );
                    })}
                </div>

                {/* Panel XLSX */}
                {xlsxKey && (
                    <div className="mt-4 rounded-2xl border border-slate-200 bg-white/80 shadow-sm overflow-hidden">
                        <div className="px-5 py-4 bg-white/70 border-b border-slate-200 flex items-start justify-between gap-4 flex-wrap">
                            <div>
                                <div className="font-bold text-slate-900">{DATA_FILES[xlsxKey].label}</div>
                                <div className="text-slate-500 text-xs mt-0.5">{DATA_FILES[xlsxKey].file}</div>
                            </div>
                            <div className="flex items-center gap-2">
                                <a href={DATA_FILES[xlsxKey].file} download
                                    className="text-xs font-semibold px-3 py-1 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100 transition">
                                    Descargar XLSX
                                </a>
                                <button onClick={() => loadXlsx(xlsxKey)}
                                    disabled={xlsxLoading}
                                    className="text-xs font-semibold px-3 py-1 rounded-full border bg-white/70 text-slate-700 border-slate-200 hover:bg-white transition">
                                    {xlsxLoading ? "Cargando..." : "Recargar"}
                                </button>
                                <button onClick={() => setXlsxKey(null)}
                                    className="text-xs font-semibold px-3 py-1 rounded-full border bg-slate-900 text-white/90 border-slate-800 hover:bg-slate-800 transition">Cerrar</button>
                            </div>
                        </div>

                        <div className="p-4 bg-white">
                            {/* Selector de hoja */}
                            {xlsxSheets.length > 1 && (
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="text-xs text-slate-500">Hoja:</span>
                                    <select value={xlsxSheet} onChange={(e) => changeSheet(e.target.value)}
                                        className="text-xs px-3 py-1 rounded-full border bg-white/80 text-slate-700 border-slate-200">
                                        {xlsxSheets.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>
                            )}

                            {xlsxError ? (
                                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                                    {xlsxError}
                                    <div className="mt-1 text-xs">Verifica que el archivo exista en <b>public{DATA_FILES[xlsxKey]?.file}</b>.</div>
                                </div>
                            ) : xlsxLoading ? (
                                <div className="text-sm text-slate-500 text-center py-8">Cargando archivo...</div>
                            ) : (
                                <div className="rounded-xl border border-slate-200 overflow-auto max-h-[480px]">
                                    <table className="min-w-full text-xs">
                                        <thead className="sticky top-0 bg-slate-50 border-b border-slate-200">
                                            <tr>
                                                {xlsxTable.headers.map((h, i) => (
                                                    <th key={i} className="px-3 py-2 text-left font-bold text-slate-700 whitespace-nowrap">{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {xlsxTable.rows.map((row, i) => (
                                                <tr key={i} className={i % 2 ? "bg-slate-50/40" : "bg-white"}>
                                                    {xlsxTable.headers.map((_, j) => (
                                                        <td key={j} className="px-3 py-1.5 text-slate-700 whitespace-nowrap">
                                                            {row?.[j] !== undefined && row?.[j] !== null ? String(row[j]) : ""}
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                            {xlsxTable.rows.length === 0 && !xlsxLoading && (
                                                <tr><td className="px-3 py-4 text-slate-500" colSpan={Math.max(1, xlsxTable.headers.length)}>Sin datos para mostrar.</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

        </div>
    );
}
