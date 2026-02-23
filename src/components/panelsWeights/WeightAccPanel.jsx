import { useState } from "react";
import { BlockMath } from "react-katex";

export default function WeightAccPanel() {
  const [openPaper, setOpenPaper] = useState(false);
  const [page, setPage] = useState(1);

  const basePdf = "/papers/Infraestructuradeinternetconcentraciónenelecosistemadigital.pdf";
  const pdfUrl = `${basePdf}#page=${page}`;

  const COMPONENTES = [
    {
      clave: "IH",
      nombre: "Hogares con acceso a internet",
      peso: "1/5 = 20%",
      color: "border-blue-200 bg-blue-50 text-blue-900",
      dot: "bg-blue-600",
      razon: "Mide la disponibilidad física de internet en el hogar. Es la condición más básica y territorial de la conectividad: si el hogar no tiene acceso, ningún otro indicador de uso puede materializarse. Peso igualitario porque no hay jerarquía empírica entre los cinco aspectos.",
    },
    {
      clave: "UI",
      nombre: "Personas que usan internet",
      peso: "1/5 = 20%",
      color: "border-sky-200 bg-sky-50 text-sky-900",
      dot: "bg-sky-500",
      razon: "Mide el uso efectivo de internet. Una persona puede tener acceso técnico y no usar la red (p. ej. por falta de habilidades o contenido relevante). UI captura la dimensión de uso real, complementaria pero distinta al mero acceso físico.",
    },
    {
      clave: "CA",
      nombre: "Personas con celular activado",
      peso: "1/5 = 20%",
      color: "border-violet-200 bg-violet-50 text-violet-900",
      dot: "bg-violet-500",
      razon: "El teléfono móvil es el dispositivo de acceso dominante en Ecuador y América Latina. CA mide la cobertura de dispositivos, proxy directo de la capacidad de conectarse a servicios digitales en cualquier momento y lugar.",
    },
    {
      clave: "SP",
      nombre: "Personas con smartphone",
      peso: "1/5 = 20%",
      color: "border-indigo-200 bg-indigo-50 text-indigo-900",
      dot: "bg-indigo-500",
      razon: "El smartphone habilita el acceso a apps, pagos digitales, gobierno electrónico y educación en línea. Un celular básico tiene capacidades digitales muy limitadas frente a un smartphone. SP diferencia cantidad de dispositivos de calidad de acceso.",
    },
    {
      clave: "AI",
      nombre: "Alfabetismo digital (1 − AD%)",
      peso: "1/5 = 20%",
      color: "border-emerald-200 bg-emerald-50 text-emerald-900",
      dot: "bg-emerald-500",
      razon: "El analfabetismo digital (AD) es la principal barrera de demanda: tener conexión y dispositivo no sirve si el usuario no sabe cómo usarlos. Se invierte (1 − AD/100) para que un mayor valor signifique mejor conectividad, coherente con el resto de componentes.",
    },
  ];

  return (
    <div className="rounded-2xl bg-white/70 border border-slate-200 p-6 shadow-sm">

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap mb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900">ACC — Conectividad Ciudadana</h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Peso en el Índice de Digitalización: <strong>0.50 (50%)</strong>.
            Peso dentro de ACC: cada uno de los 5 componentes tiene igual peso <strong>1/5 = 20%</strong>.
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full border bg-blue-50 text-blue-800 border-blue-200">
          ACC — 50% del ID
        </span>
      </div>

      {/* Fórmula */}
      <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4 mb-5">
        <div className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-2">Fórmula interna de ACC</div>
        <BlockMath math={"ACC = \\frac{IH + UI + CA + SP + (1 - \\frac{AD}{100})}{5}"} />
      </div>

      {/* Por qué 50% en el ID */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 mb-5">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">¿Por qué ACC vale el 50% del ID?</div>
        <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
          <p>
            <strong>Principio de precedencia estructural:</strong> La conectividad
            es la <em>condición necesaria de primer orden</em> del ecosistema digital. Sin acceso
            a internet —físico, asequible y en un dispositivo funcional— ningún servicio digital llega
            al ciudadano, independientemente de cuántos trámites en línea ofrezca el Estado o cuántos
            medios de pago electrónicos existan.
          </p>
          <p>
            <strong>Evidencia empírica (Baladrón, 2018, p. 6):</strong> La literatura sobre
            infraestructura de internet establece que es la base técnica sobre la cual operan las
            plataformas digitales, el comercio electrónico y los servicios gubernamentales en línea.
            Sin esta base, las demás dimensiones del ecosistema digital no pueden escalar.
          </p>
          <p>
            <strong>Coherencia con índices internacionales:</strong> El NRI (WEF, 2023) asigna
            ~50% al pilar de infraestructura y acceso. El IDI (ITU) otorga 40% a la dimensión
            de acceso. Este índice adopta 50% como el límite superior justificado por la
            estructura causal del ecosistema ecuatoriano.
          </p>
          <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 mt-2">
            <div className="font-bold text-blue-900 text-xs mb-1">Resumen en una frase:</div>
            <div className="text-blue-800 text-sm italic">
              "Sin usuario conectado, no hay ecosistema digital que medir."
            </div>
          </div>
        </div>
      </div>

      {/* ¿Por qué igual peso interno? */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 mb-5">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">¿Por qué los 5 componentes tienen igual peso (1/5)?</div>
        <p className="text-sm text-slate-700 leading-relaxed mb-4">
          Los cinco componentes miden dimensiones <strong>complementarias pero no jerarquizables</strong>
          con los datos disponibles. Se aplica el{" "}
          <strong>principio de máxima entropía informacional</strong> (OCDE/JRC, 2008): ante la
          ausencia de evidencia empírica que justifique diferenciar los pesos, la distribución
          igualitaria es la más robusta y reproducible. Un estudio con datos de panel por provincia
          podría refinar esta distribución en el futuro.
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
          {openPaper ? "Ocultar Paper" : "Ver Paper de referencia (ACC)"}
        </button>
      </div>

      {openPaper && (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white/80 shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-white/70 border-b border-slate-200">
            <div className="text-slate-900 font-bold">Infraestructura de internet: concentración en el ecosistema digital</div>
            <div className="text-slate-600 text-sm mt-1">Baladrón, 2018 — Referencia para el peso de ACC.</div>
          </div>
          <div className="p-4 bg-white">
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <iframe title="acc-paper-pdf" src={pdfUrl} className="w-full h-[520px]" />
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