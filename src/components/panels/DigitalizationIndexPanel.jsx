import { BlockMath } from "react-katex";
import { useMemo, useState } from "react";
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
    CartesianGrid, Cell, LineChart, Line, Legend, ReferenceLine,
} from "recharts";

/* ─────────────────────────────────────────────────────────────────
   DATOS BASE — replicados de AccPanel, GovPanel y PayPanel
   para calcular de forma autónoma sin importar cada componente
───────────────────────────────────────────────────────────────── */
const r3 = (x) => Number(x.toFixed(3));
const r4 = (x) => Number(x.toFixed(4));
const dec3 = (x) => Number((x / 100).toFixed(3));

// ACC base (INEC)
const ACC_RAW = {
    2020: { IH: 53.2, UI: 70.7, CA: 62.9, SP: 51.5, AD: 10.2 },
    2021: { IH: 56.8, UI: 70.2, CA: 60.9, SP: 51.9, AD: 9.2 },
    2022: { IH: 60.4, UI: 69.7, CA: 58.8, SP: 52.2, AD: 8.2 },
    2023: { IH: 62.2, UI: 72.7, CA: 59.6, SP: 55.6, AD: 7.6 },
    2024: { IH: 66.0, UI: 77.2, CA: 61.3, SP: 57.7, AD: 5.4 },
    2025: { IH: 71.3, UI: 80.1, CA: 61.9, SP: 59.3, AD: 2.1 },
};

// GOV base (ONU E-Government Survey)
const GOV_RAW = {
    2020: { OSI: 0.8118, TII: 0.5133, HCI: 0.7793 },
    2021: { OSI: 0.7885, TII: 0.5201, HCI: 0.7771 },
    2022: { OSI: 0.7651, TII: 0.5269, HCI: 0.7748 },
    2023: { OSI: 0.8251, TII: 0.6051, HCI: 0.7732 },
    2024: { OSI: 0.8851, TII: 0.6833, HCI: 0.7715 },
    2025: { OSI: 0.9451, TII: 0.7615, HCI: 0.7699 },
};

// PAY base (SBS / BCE) — TPE recalculado con datos reales SPI+ACH del BCE
// TPE_2021 corregido: SPI real = 1.510.416.799.590 USD (antes 151.041.679.959 — faltaba un cero)
const PAY_RAW = {
    2020: { CBF: 0.44, TPE: 0.6860, DIN: 0.12 },
    2021: { CBF: 0.51, TPE: 0.7526, DIN: 0.195 },
    2022: { CBF: 0.53, TPE: 0.8339, DIN: 0.278 },
    2023: { CBF: 0.55, TPE: 0.8060, DIN: 0.362 },
    2024: { CBF: 0.57, TPE: 0.8927, DIN: 0.445 },
    2025: { CBF: 0.59, TPE: 1.0000, DIN: 0.523 },
};

const ESTIMATED_YEARS = new Set([2023, 2025]); // 2021 usa dato real corregido del BCE
const years = [2020, 2021, 2022, 2023, 2024, 2025];

function calcACC(raw) {
    const IH = dec3(raw.IH);
    const UI = dec3(raw.UI);
    const CA = dec3(raw.CA);
    const SP = dec3(raw.SP);
    const AI = r3(1 - raw.AD / 100);
    return r3((IH + UI + CA + SP + AI) / 5);
}
function calcGOV(raw) {
    return r4((raw.OSI + raw.TII + raw.HCI) / 3);
}
function calcPAY(raw) {
    return r3((raw.CBF + raw.TPE + raw.DIN) / 3);
}
function calcID(acc, gov, pay) {
    return r3(acc * 0.50 + gov * 0.25 + pay * 0.25);
}

/* Precompute all years */
const SERIES = years.map((y) => {
    const acc = calcACC(ACC_RAW[y]);
    const gov = calcGOV(GOV_RAW[y]);
    const pay = calcPAY(PAY_RAW[y]);
    const id = calcID(acc, gov, pay);
    return { year: y, ACC: acc, GOV: gov, PAY: pay, ID: id, est: ESTIMATED_YEARS.has(y) };
});

/* ── Interpretaciones por año ── */
const INTERPRETACIONES = {
    2020: "Con un ID de {id}, Ecuador inicia el período en un nivel moderado de digitalización. La conectividad (ACC=0.656) es el componente más sólido, seguido por los pagos electrónicos (PAY=0.415, impulsado principalmente por el SPI del BCE). El COVID-19 reveló tanto el potencial como las limitaciones estructurales del ecosistema digital, acelerando la demanda de servicios digitales.",
    2021: "El ID asciende a {id}, impulsado por la recuperación post-pandemia. La bancarización salta al 51% y el SPI del BCE registra 1.510.416.799.590 USD en transacciones. La IDE TIC crece +1.167% y los pagos digitales (PAY=0.486) superan la barrera del 48%. Sin embargo, el VAB TIC permanece estático, evidenciando que el crecimiento digital es aún financiero, no productivo.",
    2022: "Con un ID de {id}, el índice muestra consolidación. El gobierno digital (GOV=0.689) se sostiene pero la IDE TIC cae a 18 MM tras el boom de 2021. Las exportaciones TIC se estancan, señalando la falta de competitividad internacional en servicios digitales.",
    2023: "El ID de {id} representa el máximo relativo hasta ese momento en la serie. La conectividad mejora (ACC=0.685), GOV repunta por el E-Government Survey 2024, pero el VAB TIC retrocede. La inestabilidad política y los apagones energéticos afectan la confianza inversora digital.",
    2024: "El ID de {id} es el más alto de la serie, con el componente de conectividad superando 0.71 y la IDE TIC en máximos históricos (103.69 MM). El despliegue de 5G y la maduración del ecosistema fintech son los principales impulsores. ⚠️ Datos de VAB preliminares.",
    2025: "El ID proyectado de {id} muestra una leve desaceleración respecto a 2024. Las exportaciones TIC alcanzan su máximo histórico (125.79 MM) y la conectividad sigue creciendo, pero la caída de la IDE TI y la ausencia de una Ley de Economía Digital frenan el potencial de crecimiento. ⚠️ Proyección sujeta a revisión.",
};

const COLORES = { ACC: "#1d4ed8", GOV: "#8b5cf6", PAY: "#22c55e", ID: "#f59e0b" };

/* ────────────────────────────────────────────────────────────── */
export default function DigitalizationIndexPanel() {
    const [year, setYear] = useState(2022);

    const row = useMemo(() => SERIES.find((s) => s.year === year), [year]);

    const accRaw = ACC_RAW[year];
    const govRaw = GOV_RAW[year];
    const payRaw = PAY_RAW[year];

    const accDetail = useMemo(() => {
        const IH = dec3(accRaw.IH);
        const UI = dec3(accRaw.UI);
        const CA = dec3(accRaw.CA);
        const SP = dec3(accRaw.SP);
        const AI = r3(1 - accRaw.AD / 100);
        const sum = r3(IH + UI + CA + SP + AI);
        return { IH, UI, CA, SP, AI, sum, ACC: r3(sum / 5) };
    }, [accRaw]);

    const govDetail = useMemo(() => {
        const { OSI, TII, HCI } = govRaw;
        const sum = r4(OSI + TII + HCI);
        return { OSI: r4(OSI), TII: r4(TII), HCI: r4(HCI), sum, GOV: r4(sum / 3) };
    }, [govRaw]);

    const payDetail = useMemo(() => {
        const { CBF, TPE, DIN } = payRaw;
        const sum = r3(CBF + TPE + DIN);
        return { CBF, TPE, DIN, sum, PAY: r3(sum / 3) };
    }, [payRaw]);

    const isEst = ESTIMATED_YEARS.has(year);
    const interp = (INTERPRETACIONES[year] || "").replace("{id}", row?.ID);

    /* Datos gráfica de barras del año seleccionado */
    const barData = [
        { name: "ACC", value: row?.ACC, peso: "×0.50", color: COLORES.ACC },
        { name: "GOV", value: row?.GOV, peso: "×0.25", color: COLORES.GOV },
        { name: "PAY", value: row?.PAY, peso: "×0.25", color: COLORES.PAY },
    ];

    /* Escala de nivel */
    const nivel = row?.ID >= 0.70 ? { label: "Alto", cls: "bg-emerald-100 text-emerald-800 border-emerald-300" }
        : row?.ID >= 0.55 ? { label: "Medio", cls: "bg-amber-100   text-amber-800   border-amber-300" }
            : { label: "Bajo", cls: "bg-red-100     text-red-800     border-red-300" };

    return (
        <div className="rounded-2xl bg-white/70 border border-slate-200 p-6 shadow-sm">

            {/* ── Encabezado ── */}
            <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
                <div>
                    <h2 className="text-xl font-bold text-slate-900">
                        ID — Índice de Digitalización Nacional
                    </h2>
                    <p className="text-sm text-slate-600 mt-1 max-w-xl">
                        Promedio ponderado de los tres subíndices: Conectividad (ACC), Gobierno digital (GOV)
                        e Inclusión financiera (PAY). Selecciona el año para ver el cálculo detallado.
                    </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                    {isEst && (
                        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-100 text-amber-700 border border-amber-300">
                            Contiene datos estimados
                        </span>
                    )}
                    <span className="text-xs font-semibold px-3 py-1 rounded-full border bg-white/70 text-slate-700 border-slate-200">
                        ID {year} = <b>{row?.ID}</b>
                    </span>
                </div>
            </div>

            {/* ── Selector de años ── */}
            <div className="flex gap-2 flex-wrap mb-6">
                {years.map((y) => {
                    const est = ESTIMATED_YEARS.has(y);
                    const active = y === year;
                    return (
                        <button key={y} onClick={() => setYear(y)}
                            className={["text-xs font-semibold px-3 py-1 rounded-full border transition",
                                active
                                    ? est ? "bg-amber-500 text-white border-transparent"
                                        : "bg-[color:var(--primary)] text-white border-transparent"
                                    : est ? "bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-100"
                                        : "bg-white/70 text-slate-700 border-slate-200 hover:bg-white",
                            ].join(" ")}
                        >
                            {y}{est ? " *" : ""}
                        </button>
                    );
                })}
                <span className="self-center text-[10px] text-amber-600 font-medium">* estimado / proyectado</span>
            </div>

            {/* ── Fórmula general ── */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 mb-6">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Fórmula del Índice de Digitalización Nacional</div>
                <BlockMath math={"ID_t = (ACC_t \\times 0{,}50) + (GOV_t \\times 0{,}25) + (PAY_t \\times 0{,}25)"} />
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-700">
                    <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
                        <div className="flex items-center gap-1.5 mb-1">
                            <span className="inline-block w-2 h-2 rounded-full bg-blue-600" />
                            <span className="font-bold text-blue-900">ACC — 50%</span>
                        </div>
                        Conectividad ciudadana: penetración de internet, dispositivos y uso digital (INEC). Es el pilar fundamental: sin usuarios conectados, los servicios del Estado y los bancos no tienen a quién servir.
                    </div>
                    <div className="rounded-xl border border-violet-200 bg-violet-50 px-4 py-3">
                        <div className="flex items-center gap-1.5 mb-1">
                            <span className="inline-block w-2 h-2 rounded-full bg-violet-600" />
                            <span className="font-bold text-violet-900">GOV — 25%</span>
                        </div>
                        Gobierno digital: disponibilidad de trámites públicos en línea e interacción digital del Estado (EGDI — ONU E-Government Survey).
                    </div>
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                        <div className="flex items-center gap-1.5 mb-1">
                            <span className="inline-block w-2 h-2 rounded-full bg-emerald-600" />
                            <span className="font-bold text-emerald-900">PAY — 25%</span>
                        </div>
                        Sistema de pagos digitales: transición del efectivo a medios electrónicos (BCE/SBS — Inclusión financiera).
                    </div>
                </div>
            </div>

            {/* ── Cálculo paso a paso ── */}
            <div className="mb-6">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
                    Paso a paso — {year}{isEst ? " (estimado)" : ""}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">

                    {/* ACC despiece */}
                    <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3 flex flex-col gap-2">
                        <div className="flex items-center gap-1.5">
                            <span className="inline-block w-2 h-2 rounded-full bg-blue-600" />
                            <span className="text-xs font-bold text-blue-900">ACC (Conectividad)</span>
                            <span className="ml-auto text-xs font-mono font-bold text-blue-800">{accDetail.ACC}</span>
                        </div>
                        <div className="rounded-lg bg-blue-100/70 border border-blue-200 px-3 py-2 text-xs font-mono text-blue-900">
                            <div className="font-sans font-semibold text-blue-700 mb-1">Fórmula: (IH+UI+CA+SP+AI)/5</div>
                            IH = {accRaw.IH}% → {accDetail.IH}<br />
                            UI = {accRaw.UI}% → {accDetail.UI}<br />
                            CA = {accRaw.CA}% → {accDetail.CA}<br />
                            SP = {accRaw.SP}% → {accDetail.SP}<br />
                            AI = 1−{(accRaw.AD / 100).toFixed(3)} → {accDetail.AI}<br />
                            <span className="block mt-1 font-bold text-blue-900">
                                = {accDetail.sum} / 5 = <span className="text-blue-800">{accDetail.ACC}</span>
                            </span>
                        </div>
                    </div>

                    {/* GOV despiece */}
                    <div className="rounded-xl border border-violet-200 bg-violet-50/60 p-3 flex flex-col gap-2">
                        <div className="flex items-center gap-1.5">
                            <span className="inline-block w-2 h-2 rounded-full bg-violet-600" />
                            <span className="text-xs font-bold text-violet-900">GOV (Gob. digital / EGDI)</span>
                            <span className="ml-auto text-xs font-mono font-bold text-violet-800">{govDetail.GOV}</span>
                        </div>
                        <div className="rounded-lg bg-violet-100/70 border border-violet-200 px-3 py-2 text-xs font-mono text-violet-900">
                            <div className="font-sans font-semibold text-violet-700 mb-1">Fórmula: (OSI+TII+HCI)/3</div>
                            OSI = {govDetail.OSI}<br />
                            TII = {govDetail.TII}<br />
                            HCI = {govDetail.HCI}<br />
                            <span className="block mt-1 font-bold text-violet-900">
                                = {govDetail.sum} / 3 = <span className="text-violet-800">{govDetail.GOV}</span>
                            </span>
                        </div>
                    </div>

                    {/* PAY despiece */}
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 flex flex-col gap-2">
                        <div className="flex items-center gap-1.5">
                            <span className="inline-block w-2 h-2 rounded-full bg-emerald-600" />
                            <span className="text-xs font-bold text-emerald-900">PAY (Pagos digitales)</span>
                            <span className="ml-auto text-xs font-mono font-bold text-emerald-800">{payDetail.PAY}</span>
                        </div>
                        <div className="rounded-lg bg-emerald-100/70 border border-emerald-200 px-3 py-2 text-xs font-mono text-emerald-900">
                            <div className="font-sans font-semibold text-emerald-700 mb-1">Fórmula: (CBF+TPE+DIN)/3</div>
                            CBF = {payDetail.CBF}<br />
                            TPE = {payDetail.TPE}<br />
                            DIN = {payDetail.DIN}<br />
                            <span className="block mt-1 font-bold text-emerald-900">
                                = {payDetail.sum} / 3 = <span className="text-emerald-800">{payDetail.PAY}</span>
                            </span>
                        </div>
                    </div>
                </div>

                {/* Sustitución en la fórmula */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col items-center gap-3">
                    {/* Paso 1: sustitución con los valores de la tabla */}
                    <BlockMath math={`ID_{${year}} = (${row?.ACC} \\times 0{,}50) + (${row?.GOV} \\times 0{,}25) + (${row?.PAY} \\times 0{,}25)`} />
                    {/* Paso 2: productos individuales a 4 decimales */}
                    <BlockMath math={`ID_{${year}} = ${r4(row.ACC * 0.50)} + ${r4(row.GOV * 0.25)} + ${r4(row.PAY * 0.25)}`} />
                    {/* Paso 3: suma exacta → redondeo a 3 decimales */}
                    <BlockMath math={`ID_{${year}} = ${r4(row.ACC * 0.50 + row.GOV * 0.25 + row.PAY * 0.25)} \\approx ${row?.ID}`} />
                    <div className="flex items-center gap-3 flex-wrap justify-center">
                        <BlockMath math={`ID_{${year}} = ${row?.ID}`} />
                        <span className={`text-sm font-bold px-4 py-2 rounded-full border ${nivel.cls}`}>
                            Nivel {nivel.label}
                        </span>
                    </div>

                    {/* Barra de progreso */}
                    <div className="w-full max-w-md">
                        <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                            <span>0</span><span>0.25</span><span>0.50</span><span>0.75</span><span>1.0</span>
                        </div>
                        <div className="h-4 rounded-full bg-slate-100 border border-slate-200 overflow-hidden">
                            <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{ width: `${(row?.ID ?? 0) * 100}%`, background: "linear-gradient(90deg, #1d4ed8, #8b5cf6, #f59e0b)" }}
                            />
                        </div>
                        <div className="text-center mt-1 text-xs font-bold text-amber-700">{((row?.ID ?? 0) * 100).toFixed(1)}%</div>
                    </div>
                </div>

                {/* Interpretación */}
                {interp && (
                    <div className="mt-4 rounded-2xl border border-slate-900/20 bg-gradient-to-br from-slate-900 to-slate-800 text-white p-5">
                        <div className="text-xs font-bold tracking-widest text-white/40 uppercase mb-2">Interpretación — {year}</div>
                        <p className="text-sm text-white/80 leading-relaxed">{interp}</p>
                    </div>
                )}
            </div>

            {/* ── Gráfica del año ── */}
            <div className="rounded-2xl bg-white/70 border border-slate-200 p-4 shadow-sm mb-6">
                <div className="text-sm font-semibold text-slate-900 mb-3">Componentes ID — {year}</div>
                <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={barData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="name" stroke="#475569" tickFormatter={(v) => {
                            const d = barData.find(b => b.name === v);
                            return `${v} ${d?.peso || ""}`;
                        }} />
                        <YAxis domain={[0, 1]} stroke="#475569" tickFormatter={(v) => v.toFixed(1)} />
                        <Tooltip formatter={(v) => [r3(Number(v)), "valor"]} />
                        <ReferenceLine y={row?.ID} stroke="#f59e0b" strokeDasharray="6 3" label={{ value: `ID=${row?.ID}`, fill: "#b45309", fontSize: 11 }} />
                        <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                            {barData.map((e) => <Cell key={e.name} fill={e.color} />)}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* ── Tabla resumen todos los años ── */}
            <div className="mb-6">
                <div className="text-sm font-semibold text-slate-900 mb-3">Resumen — todos los años</div>
                <div className="overflow-auto rounded-xl border border-slate-200 bg-white/80">
                    <table className="min-w-full text-sm">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                {["Año", "ACC (×0.50)", "GOV (×0.25)", "PAY (×0.25)", "ID = Resultado"].map((h, i) => (
                                    <th key={i} className="px-4 py-2.5 text-left font-bold text-slate-700 whitespace-nowrap">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {SERIES.map((s, i) => (
                                <tr key={s.year}
                                    onClick={() => setYear(s.year)}
                                    className={[
                                        "cursor-pointer transition",
                                        s.year === year ? "bg-amber-50 border-l-4 border-amber-400" : i % 2 ? "bg-slate-50/40 hover:bg-slate-50" : "bg-white hover:bg-slate-50/40",
                                    ].join(" ")}
                                >
                                    <td className="px-4 py-2.5 font-semibold text-slate-800">
                                        {s.year}{s.est ? <span className="ml-1 text-amber-500 text-xs">*</span> : ""}
                                    </td>
                                    <td className="px-4 py-2.5 tabular-nums text-blue-700 font-mono">{s.ACC}</td>
                                    <td className="px-4 py-2.5 tabular-nums text-violet-700 font-mono">{s.GOV}</td>
                                    <td className="px-4 py-2.5 tabular-nums text-emerald-700 font-mono">{s.PAY}</td>
                                    <td className="px-4 py-2.5 tabular-nums font-extrabold text-amber-700">
                                        {s.ID}
                                        <span className="ml-2 text-xs font-semibold text-amber-500">({(s.ID * 100).toFixed(1)}%)</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">* Dato estimado o proyectado. Haz clic en una fila para seleccionar ese año.</p>
            </div>

            {/* ── Gráfica de tendencia ── */}
            <div className="rounded-2xl bg-white/70 border border-slate-200 p-4 shadow-sm">
                <div className="text-sm font-semibold text-slate-900 mb-3">Evolución del Índice de Digitalización 2020–2025</div>
                <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={SERIES.map(s => ({ año: String(s.year), ACC: s.ACC, GOV: s.GOV, PAY: s.PAY, ID: s.ID }))}
                        margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="año" stroke="#475569" />
                        <YAxis domain={[0, 1]} stroke="#475569" tickFormatter={v => v.toFixed(1)} />
                        <Tooltip formatter={(v, name) => [r3(Number(v)), name]} />
                        <Legend />
                        <Line type="monotone" dataKey="ACC" stroke={COLORES.ACC} strokeWidth={2} dot={{ r: 4 }} name="ACC (×0.50)" />
                        <Line type="monotone" dataKey="GOV" stroke={COLORES.GOV} strokeWidth={2} dot={{ r: 4 }} name="GOV (×0.25)" />
                        <Line type="monotone" dataKey="PAY" stroke={COLORES.PAY} strokeWidth={2} dot={{ r: 4 }} name="PAY (×0.25)" />
                        <Line type="monotone" dataKey="ID" stroke={COLORES.ID} strokeWidth={3} dot={{ r: 5 }} name="ID (resultado)" strokeDasharray="6 3" />
                    </LineChart>
                </ResponsiveContainer>
            </div>

        </div>
    );
}
