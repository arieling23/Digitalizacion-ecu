import { useState } from "react";
import { BlockMath } from "react-katex";

export default function WeightPayPanel() {
  const [openPaper, setOpenPaper] = useState(false);
  const [page, setPage] = useState(1);

  const basePdf = "/papers/CONSTRUCCIONDEINDICADORESSINTETICOS.pdf";
  const pdfUrl = `${basePdf}#page=${page}`;

  const COMPONENTES = [
    {
      clave: "CBF",
      nombre: "Cobertura Bancaria y Financiera",
      fuente: "SBS / World Bank Global Findex",
      peso: "1/3 ≈ 33%",
      color: "border-indigo-200 bg-indigo-50 text-indigo-900",
      dot: "bg-indigo-600",
      razon: "Mide el porcentaje de adultos con cuenta en alguna institución financiera regulada. Es la condición de acceso al sistema de pagos: sin cuenta, ningún medio de pago digital puede usarse. Análogo estructural de IH (acceso a internet) en el subíndice ACC.",
    },
    {
      clave: "TPE",
      nombre: "Transacciones de Pago Electrónico",
      fuente: "BCE — Sistema Nacional de Pagos (SPI + ACH)",
      peso: "1/3 ≈ 33%",
      color: "border-sky-200 bg-sky-50 text-sky-900",
      dot: "bg-sky-500",
      razon: "Mide el volumen real de transacciones electrónicas (SPI + ACH) del BCE, normalizado al máximo de la serie 2020–2025. Es el indicador de uso efectivo del sistema de pagos, análogo a UI (uso de internet) en ACC.",
    },
    {
      clave: "DIN",
      nombre: "Pagos Digitales y Dinero Electrónico",
      fuente: "SBS / BCE — Billeteras y dinero electrónico",
      peso: "1/3 ≈ 33%",
      color: "border-emerald-200 bg-emerald-50 text-emerald-900",
      dot: "bg-emerald-500",
      razon: "Mide la adopción de instrumentos digitales modernos (billeteras móviles, apps bancarias, dinero electrónico), distintos de los pagos bancarios tradicionales. Captura la frontera tecnológica del ecosistema de pagos: los nuevos instrumentos fintech.",
    },
  ];

  return (
    <div className="rounded-2xl bg-white/70 border border-slate-200 p-6 shadow-sm">

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap mb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900">PAY — Inclusión Financiera Digital</h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Peso en el Índice de Digitalización: <strong>0.25 (25%)</strong>.
            Peso dentro de PAY: cada uno de los 3 componentes tiene igual peso <strong>1/3 ≈ 33%</strong>.
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full border bg-emerald-50 text-emerald-800 border-emerald-200">
          PAY — 25% del ID
        </span>
      </div>

      {/* Fórmula */}
      <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 mb-5">
        <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2">Fórmula interna de PAY</div>
        <BlockMath math={"PAY = \\frac{CBF + TPE + DIN}{3}"} />
      </div>

      {/* Por qué 25% en el ID */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 mb-5">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">¿Por qué PAY vale el 25% del ID?</div>
        <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
          <p>
            <strong>Dimensión de resultado y adopción:</strong> Los pagos digitales son
            el indicador más tangible de que los ciudadanos efectivamente <em>utilizan</em>
            el ecosistema digital en su vida económica cotidiana. Van más allá del acceso
            (tener internet) o del uso público (trámites del Estado): representan el uso
            productivo y transaccional de la digitalización.
          </p>
          <p>
            <strong>Interdependencia con ACC y GOV:</strong> El sistema de pagos digitales
            no puede funcionar sin conectividad (ACC) y sin marco regulatorio y gobierno
            de datos (GOV). Por esta razón causal, PAY es una dimensión de{" "}
            <strong>resultado</strong>, subordinada en el modelo a las dimensiones habilitadoras.
            Eso justifica 25% y no más.
          </p>
          <p>
            <strong>Nivel de madurez en Ecuador (2020-2025):</strong> La bancarización
            en Ecuador oscila entre el 44% y el 59% de adultos durante el período analizado,
            y los pagos móviles son incipientes. Un peso mayor al 25% sobrerepresentaría
            una dimensión que aún no ha alcanzado masa crítica en el país.
          </p>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 mt-2">
            <div className="font-bold text-emerald-900 text-xs mb-1">Resumen en una frase:</div>
            <div className="text-emerald-800 text-sm italic">
              "Los pagos digitales son el termómetro de cuánto los ciudadanos confían y usan el ecosistema digital en su economía diaria."
            </div>
          </div>
        </div>
      </div>

      {/* Componentes internos */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 mb-5">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
          Componentes internos — peso igualitario 1/3
        </div>
        <p className="text-sm text-slate-600 mb-4 leading-relaxed">
          Los tres componentes cubren las tres dimensiones clásicas de la inclusión
          financiera digital: <strong>acceso</strong> (CBF),{" "}
          <strong>uso</strong> (TPE) y <strong>adopción de nuevos instrumentos</strong> (DIN).
          Ninguna de las tres es más importante que las otras sin evidencia empírica
          específica para Ecuador; se aplica el principio de máxima entropía (OCDE, 2008).
        </p>
        <div className="space-y-3">
          {COMPONENTES.map(({ clave, nombre, fuente, peso, color, dot, razon }) => (
            <div key={clave} className={`rounded-xl border p-3 ${color}`}>
              <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                <span className={`inline-block w-2 h-2 rounded-full ${dot}`} />
                <span className="text-xs font-extrabold">{clave} — {nombre}</span>
                <span className="ml-auto text-xs font-bold opacity-70">{peso}</span>
              </div>
              <div className="text-[10px] opacity-60 mb-1">Fuente: {fuente}</div>
              <p className="text-xs leading-relaxed">{razon}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Botón paper */}
      <div className="flex justify-end">
        <button onClick={() => setOpenPaper((s) => !s)}
          className={["text-sm font-semibold px-4 py-2 rounded-xl border transition",
            openPaper ? "bg-[color:var(--primary)] text-white border-transparent"
              : "bg-slate-900 text-white/90 border-slate-800 hover:bg-slate-800"].join(" ")}>
          {openPaper ? "Ocultar Paper" : "Ver Paper metodológico"}
        </button>
      </div>

      {openPaper && (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white/80 shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-white/70 border-b border-slate-200">
            <div className="text-slate-900 font-bold">Construcción de Indicadores Sintéticos — Parada et al., 2015</div>
            <div className="text-slate-600 text-sm mt-1">Marco metodológico para la ponderación igualitaria de subcomponentes.</div>
          </div>
          <div className="p-4 bg-white">
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <iframe title="pay-paper-pdf" src={pdfUrl} className="w-full h-[520px]" />
            </div>
            <div className="mt-3 flex items-center gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="text-xs font-semibold px-3 py-1 rounded-full border bg-white/70 text-slate-700 border-slate-200 hover:bg-white transition">− Página</button>
              <span className="text-xs text-slate-700">Página: <b>{page}</b></span>
              <button onClick={() => setPage((p) => p + 1)}
                className="text-xs font-semibold px-3 py-1 rounded-full border bg-white/70 text-slate-700 border-slate-200 hover:bg-white transition">+ Página</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}