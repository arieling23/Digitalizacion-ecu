import { useState } from "react";
import { BlockMath } from "react-katex";

export default function MethodPanel() {
  const [openPaper, setOpenPaper] = useState(false);
  const [page, setPage] = useState(1);

  const basePdf = "/papers/CONSTRUCCIONDEINDICADORESSINTETICOS.pdf";
  const pdfUrl = `${basePdf}#page=${page}`;

  /* ── Sección de tarjeta con número ── */
  const Step = ({ num, title, children }) => (
    <div className="flex gap-4">
      <div className="shrink-0 w-8 h-8 rounded-full bg-[color:var(--primary)] text-white flex items-center justify-center text-sm font-extrabold">
        {num}
      </div>
      <div className="flex-1 pb-6 border-b border-slate-100 last:border-0">
        <div className="text-sm font-bold text-slate-900 mb-1">{title}</div>
        <div className="text-sm text-slate-700 leading-relaxed">{children}</div>
      </div>
    </div>
  );

  return (
    <div className="rounded-2xl bg-white/70 border border-slate-200 p-6 shadow-sm">

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Metodología de Asignación de Pesos</h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Explicación paso a paso de cómo se determinó cada peso del Índice de Digitalización
            Nacional <strong>ID = ACC×0.50 + GOV×0.25 + PAY×0.25</strong>, siguiendo el marco
            de construcción de indicadores sintéticos (Parada et al., 2015 / OCDE, 2008).
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full border bg-white/70 text-slate-700 border-slate-200">
          METODOLOGÍA
        </span>
      </div>

      {/* ── Fórmula central ── */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 mb-6">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Fórmula resultante</div>
        <BlockMath math={"ID_t = (ACC_t \\times 0{,}50) + (GOV_t \\times 0{,}25) + (PAY_t \\times 0{,}25)"} />
        <div className="flex flex-wrap gap-3 mt-4 justify-center">
          {[
            { label: "ACC", peso: "50%", color: "bg-blue-100 text-blue-800 border-blue-300" },
            { label: "GOV", peso: "25%", color: "bg-violet-100 text-violet-800 border-violet-300" },
            { label: "PAY", peso: "25%", color: "bg-emerald-100 text-emerald-800 border-emerald-300" },
          ].map(({ label, peso, color }) => (
            <div key={label} className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-bold ${color}`}>
              <span>{label}</span>
              <span className="opacity-60">→</span>
              <span>{peso}</span>
            </div>
          ))}
          <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-slate-300 bg-slate-100 text-slate-800 text-sm font-bold">
            <span>Total</span><span className="opacity-60">→</span><span>100%</span>
          </div>
        </div>
      </div>

      {/* ── Proceso metodológico ── */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 mb-6">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-5">Proceso de construcción de los pesos</div>
        <div className="space-y-0">
          <Step num="1" title="Definición del marco conceptual">
            Siguiendo la Guía de Indicadores Compuestos de la OCDE (2008) y la metodología
            de Parada et al. (2015), la asignación de pesos debe sustentarse en un{" "}
            <strong>marco conceptual explícito y previo</strong>, no en decisiones arbitrarias.
            Para este índice se adoptó el{" "}
            <strong>enfoque de ecosistema digital jerarquizado</strong>: primero el acceso
            (quién puede usar los servicios), luego la oferta pública (qué servicios existen)
            y finalmente la adopción financiera (cómo se realizan los pagos).
          </Step>

          <Step num="2" title="Clasificación en dimensiones habilitadoras vs. de resultado">
            Las dimensiones se clasifican en dos niveles según su causalidad:
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-3">
                <div className="text-xs font-bold text-blue-800 mb-1">🔧 Habilitadoras (base del ecosistema)</div>
                <ul className="text-xs text-blue-900 space-y-0.5 list-disc pl-4">
                  <li><strong>ACC</strong> — Sin conectividad, no hay ecosistema digital</li>
                  <li><strong>GOV</strong> — El Estado como demandante y proveedor de servicios digitales</li>
                </ul>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                <div className="text-xs font-bold text-emerald-800 mb-1">📈 De resultado (adopción real)</div>
                <ul className="text-xs text-emerald-900 space-y-0.5 list-disc pl-4">
                  <li><strong>PAY</strong> — Refleja si los ciudadanos efectivamente usan los servicios digitales para transacciones</li>
                </ul>
              </div>
            </div>
          </Step>

          <Step num="3" title="Aplicación del principio de prioridad estructural">
            La literatura sobre digitalización (ITU, Banco Mundial, CEPAL) establece de forma
            consistente que{" "}
            <strong>el acceso es la condición necesaria y suficiente de primer orden</strong>:
            un ciudadano sin acceso no puede usar ningún servicio digital, independientemente
            de cuántos trámites en línea ofrezca el Estado o cuántos medios de pago digitales
            existan. Por tanto, ACC recibe el peso mayoritario.
          </Step>

          <Step num="4" title="Distribución equitativa del 50% restante">
            El 50% restante se divide en partes iguales entre GOV y PAY porque:
            <ul className="list-disc pl-5 mt-2 space-y-1 text-sm">
              <li>Ambas son dimensiones <strong>complementarias e interdependientes</strong>: un buen gobierno digital impulsa la adopción de pagos, y un ecosistema de pagos maduro exige servicios digitales gubernamentales sólidos.</li>
              <li>No existe evidencia empírica robusta para Ecuador que justifique jerarquizar una sobre la otra.</li>
              <li>La igualdad de pesos (25% c/u) refleja la <strong>máxima entropía informacional</strong>, es decir, la asignación más neutral ante incertidumbre sobre cuál de las dos dimensiones tiene mayor impacto relativo.</li>
            </ul>
          </Step>

          <Step num="5" title="Validación por comparación con índices internacionales">
            Los pesos propuestos son coherentes con los usados en índices de referencia global:
            <div className="mt-3 overflow-auto rounded-xl border border-slate-200">
              <table className="min-w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    {["Índice de referencia", "Dimensión análoga a ACC", "Dimensión análoga a GOV", "Dimensión análoga a PAY"].map((h) => (
                      <th key={h} className="px-3 py-2 text-left font-bold text-slate-700 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["EGDI (ONU)", "TII — 33%", "OSI — 33%", "HCI — 33%"],
                    ["IDI (ITU)", "Acceso — 40%", "Uso — 40%", "Habilidades — 20%"],
                    ["NRI (WEF)", "Infraestructura — 50%", "Gobierno — 25%", "Economía — 25%"],
                    ["Este índice (ID)", "ACC — 50%", "GOV — 25%", "PAY — 25%"],
                  ].map((row, i) => (
                    <tr key={i} className={[i % 2 ? "bg-slate-50/40" : "bg-white", i === 3 ? "font-bold border-t-2 border-primary/30" : ""].join(" ")}>
                      {row.map((cell, j) => (
                        <td key={j} className="px-3 py-2 text-slate-800 whitespace-nowrap">{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              El índice NRI (Networked Readiness Index) del Foro Económico Mundial es el más cercano en estructura al modelo propuesto.
            </p>
          </Step>

          <Step num="6" title="Resumen de la justificación de cada peso">
            <div className="mt-2 space-y-3">
              {[
                {
                  dim: "ACC — 50%",
                  color: "border-blue-200 bg-blue-50",
                  title: "text-blue-900",
                  razon: "La conectividad es la condición habilitante de primer orden. Sin acceso físico a internet y dispositivos, ningún servicio digital —gubernamental, financiero o comercial— puede llegar al ciudadano. Toda la cadena de valor del ecosistema digital depende de esta dimensión. Peso: el mayor de todos.",
                },
                {
                  dim: "GOV — 25%",
                  color: "border-violet-200 bg-violet-50",
                  title: "text-violet-900",
                  razon: "El Estado es el principal empleador, proveedor de servicios y regulador de Ecuador. La calidad del gobierno digital (EGDI) determina cuántos trámites pueden realizarse sin papel, la confianza ciudadana en lo digital y la eficiencia de la administración pública. Peso: igual al PAY, máxima neutralidad.",
                },
                {
                  dim: "PAY — 25%",
                  color: "border-emerald-200 bg-emerald-50",
                  title: "text-emerald-900",
                  razon: "La adopción de pagos digitales es el indicador más directo de uso real del ecosistema digital por parte de ciudadanos y empresas. Combina bancarización, transacciones electrónicas y billeteras digitales. Peso: igual al GOV, porque en Ecuador ambos son igualmente incipientes y complementarios.",
                },
              ].map(({ dim, color, title, razon }) => (
                <div key={dim} className={`rounded-xl border p-3 ${color}`}>
                  <div className={`text-xs font-extrabold mb-1 ${title}`}>{dim}</div>
                  <p className={`text-xs leading-relaxed ${title}`}>{razon}</p>
                </div>
              ))}
            </div>
          </Step>
        </div>
      </div>

      {/* ── Referencia académica ── */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 mb-5">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Referencias metodológicas</div>
        <div className="space-y-3 text-sm text-slate-700">
          <div className="flex gap-3">
            <span className="shrink-0 text-lg">📖</span>
            <div>
              <strong>Parada Gómez, G. et al. (2015).</strong>{" "}
              <em>Construcción de Indicadores Sintéticos — Guía metodológica.</em>{" "}
              Marco de referencia para la justificación conceptual de los pesos y la agregación de subíndices.
            </div>
          </div>
          <div className="flex gap-3">
            <span className="shrink-0 text-lg">📖</span>
            <div>
              <strong>OCDE / JRC (2008).</strong>{" "}
              <em>Handbook on Constructing Composite Indicators: Methodology and User Guide.</em>{" "}
              Estándar internacional para la construcción, ponderación y comunicación de índices compuestos.
            </div>
          </div>
          <div className="flex gap-3">
            <span className="shrink-0 text-lg">📖</span>
            <div>
              <strong>WEF (2023).</strong>{" "}
              <em>Networked Readiness Index — metodología de ponderación.</em>{" "}
              Referencia de benchmarking para la distribución 50-25-25 entre acceso, gobierno y economía digital.
            </div>
          </div>
        </div>
      </div>

      {/* ── Botón paper ── */}
      <div className="flex justify-end">
        <button
          onClick={() => setOpenPaper((s) => !s)}
          className={["text-sm font-semibold px-4 py-2 rounded-xl border transition",
            openPaper ? "bg-[color:var(--primary)] text-white border-transparent"
              : "bg-slate-900 text-white/90 border-slate-800 hover:bg-slate-800",
          ].join(" ")}
        >
          {openPaper ? "Ocultar Paper" : "Ver Paper de referencia"}
        </button>
      </div>

      {openPaper && (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white/80 shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-white/70 border-b border-slate-200">
            <div className="text-slate-900 font-bold">Construcción de Indicadores Sintéticos</div>
            <div className="text-slate-600 text-sm mt-1">Documento académico de referencia metodológica (Parada et al., 2015).</div>
          </div>
          <div className="p-4 bg-white">
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <iframe title="paper-pdf" src={pdfUrl} className="w-full h-[560px]" />
            </div>
            <div className="mt-3 flex items-center gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="text-xs font-semibold px-3 py-1 rounded-full border bg-white/70 text-slate-700 border-slate-200 hover:bg-white transition">
                − Página
              </button>
              <span className="text-xs text-slate-700">Página: <b>{page}</b></span>
              <button onClick={() => setPage((p) => p + 1)}
                className="text-xs font-semibold px-3 py-1 rounded-full border bg-white/70 text-slate-700 border-slate-200 hover:bg-white transition">
                + Página
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}