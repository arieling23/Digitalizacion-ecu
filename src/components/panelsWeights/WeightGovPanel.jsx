import { useState } from "react";
import { BlockMath } from "react-katex";

export default function WeightGovPanel() {
  const [openPaper, setOpenPaper] = useState(false);
  const [page, setPage] = useState(1);

  const basePdf = "/papers/Ecosistemasdigitalesygobernanzacontractualyecosistemagobernanzapublic.pdf";
  const pdfUrl = `${basePdf}#page=${page}`;

  const COMPONENTES = [
    {
      clave: "OSI",
      nombre: "Online Service Index",
      peso: "1/3 ≈ 33%",
      color: "border-violet-200 bg-violet-50 text-violet-900",
      dot: "bg-violet-600",
      razon: "Mide la disponibilidad y madurez de los servicios gubernamentales en línea (presencia web, transaccionalidad, apertura de datos, participación electrónica). Es el indicador de resultado más directo del gobierno digital. Peso definido por la ONU como parte del EGDI.",
    },
    {
      clave: "TII",
      nombre: "Telecommunication Infrastructure Index",
      peso: "1/3 ≈ 33%",
      color: "border-indigo-200 bg-indigo-50 text-indigo-900",
      dot: "bg-indigo-500",
      razon: "Mide la infraestructura de telecomunicaciones del país: usuarios de internet, suscripciones móviles, banda ancha y acceso a computadoras. En el EGDI de la ONU, la infraestructura es una dimensión co-igual a los servicios en línea porque sin ella el Estado tampoco puede operar digitalmente.",
    },
    {
      clave: "HCI",
      nombre: "Human Capital Index",
      peso: "1/3 ≈ 33%",
      color: "border-purple-200 bg-purple-50 text-purple-900",
      dot: "bg-purple-500",
      razon: "Mide el capital humano (educación, alfabetización) que sostiene el uso del gobierno digital. Un Estado puede tener plataformas excelentes, pero si los ciudadanos carecen de educación básica, el uso digital será marginal. Es la dimensión de demanda del EGDI.",
    },
  ];

  return (
    <div className="rounded-2xl bg-white/70 border border-slate-200 p-6 shadow-sm">

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap mb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900">GOV — Gobierno Digital (EGDI)</h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Peso en el Índice de Digitalización: <strong>0.25 (25%)</strong>.
            Fórmula ONU: promedio simple de tres subíndices <strong>(OSI + TII + HCI) / 3</strong>.
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full border bg-violet-50 text-violet-800 border-violet-200">
          GOV — 25% del ID
        </span>
      </div>

      {/* Fórmula */}
      <div className="rounded-2xl border border-violet-100 bg-violet-50/60 p-4 mb-5">
        <div className="text-xs font-bold text-violet-400 uppercase tracking-wider mb-2">Fórmula interna de GOV (EGDI — ONU)</div>
        <BlockMath math={"GOV = EGDI = \\frac{OSI + TII + HCI}{3}"} />
        <p className="text-xs text-violet-700 mt-2">
          Fuente: United Nations E-Government Survey (bienal). La fórmula y los pesos igualitarios
          son definidos por la ONU; no son una decisión propia de este índice.
        </p>
      </div>

      {/* Por qué 25% en el ID */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 mb-5">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">¿Por qué GOV vale el 25% del ID?</div>
        <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
          <p>
            <strong>El Estado como demandante y proveedor clave:</strong> En Ecuador, el
            Estado es el mayor empleador público, el principal proveedor de servicios civiles
            y el regulador del ecosistema digital. La calidad del gobierno digital
            (EGDI) determina directamente cuántos trámites pueden realizarse sin papel,
            la confianza de la ciudadanía en los servicios digitales y la eficiencia
            institucional.
          </p>
          <p>
            <strong>Dimensión habilitadora secundaria:</strong> A diferencia de ACC (que
            es condición necesaria), GOV es condición <em>suficiente</em> de segundo orden:
            un ciudadano conectado necesita que el Estado ofrezca servicios digitales para
            que su conectividad sea útil en la interacción pública. Por eso recibe la mitad
            del peso de ACC.
          </p>
          <p>
            <strong>Principio de máxima neutralidad:</strong> No existe evidencia empírica
            para Ecuador que justifique diferenciar el peso de GOV del de PAY. Ambos reciben
            25% (máxima entropía entre dimensiones de igual orden de causalidad).
          </p>
          <div className="rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 mt-2">
            <div className="font-bold text-violet-900 text-xs mb-1">Resumen en una frase:</div>
            <div className="text-violet-800 text-sm italic">
              "Sin gobierno digital que ofrezca servicios, el ciudadano conectado no tiene con quién interactuar institucionalmente."
            </div>
          </div>
        </div>
      </div>

      {/* Componentes internos */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 mb-5">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
          Componentes internos — peso igualitario 1/3 (definido por ONU)
        </div>
        <p className="text-sm text-slate-600 mb-4 leading-relaxed">
          Los tres subíndices del EGDI tienen igual peso porque la ONU los considera
          dimensiones co-esenciales e interdependientes: los servicios (OSI) sin
          infraestructura (TII) no funcionan; la infraestructura sin ciudadanos
          educados (HCI) no genera adopción; y el capital humano sin servicios
          no tiene dónde aplicarse. La igualdad de pesos refleja esa sinergia.
        </p>
        <div className="space-y-3">
          {COMPONENTES.map(({ clave, nombre, peso, color, dot, razon }) => (
            <div key={clave} className={`rounded-xl border p-3 ${color}`}>
              <div className="flex items-center gap-2 mb-1">
                <span className={`inline-block w-2 h-2 rounded-full ${dot}`} />
                <span className="text-xs font-extrabold">{clave} — {nombre}</span>
                <span className="ml-auto text-xs font-bold opacity-70">{peso}</span>
              </div>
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
          {openPaper ? "Ocultar Paper" : "Ver Paper de referencia (GOV)"}
        </button>
      </div>

      {openPaper && (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white/80 shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-white/70 border-b border-slate-200">
            <div className="text-slate-900 font-bold">Ecosistemas digitales y gobernanza contractual (gobernanza pública)</div>
            <div className="text-slate-600 text-sm mt-1">Referencia para el peso y estructura de GOV.</div>
          </div>
          <div className="p-4 bg-white">
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <iframe title="gov-paper-pdf" src={pdfUrl} className="w-full h-[520px]" />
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