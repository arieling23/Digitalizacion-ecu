import { useState } from "react";

export default function WeightEcoPanel() {
  const [openPaper, setOpenPaper] = useState(false);
  const [page, setPage] = useState(1);

  // ✅ Cambia el nombre si tu PDF se llama distinto
  const basePdf = "/papers/Inversióninternacionalenlaeconomiadigital.pdf";
  const pdfUrl = `${basePdf}#page=${page}`;

  const PageBtn = ({ p, children }) => (
    <button
      onClick={() => {
        setPage(p);
        setOpenPaper(true);
      }}
      className="text-sm font-semibold px-4 py-2 rounded-xl border
                 bg-[color:var(--primary)]/10 text-[color:var(--primary)]
                 border-[color:var(--primary)]/30 hover:bg-[color:var(--primary)]/20 transition"
    >
      {children}
    </button>
  );

  const Card = ({ title, pageNum, quote, text, bullets }) => (
    <div className="rounded-2xl border border-slate-200 bg-white/70 p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="font-semibold text-slate-900">{title}</div>
        <PageBtn p={pageNum}>Ver Página {pageNum}</PageBtn>
      </div>

      {quote ? (
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="text-xs font-semibold text-slate-600 mb-1">
            Cita textual
          </div>
          <p className="text-slate-900 leading-relaxed font-semibold">
            “{quote}”
          </p>
          <div className="mt-2 text-xs text-slate-600">
            (UNCTAD, 2025, p. {pageNum})
          </div>
        </div>
      ) : null}

      {text ? (
        <p className="mt-4 text-slate-800 leading-relaxed font-medium">{text}</p>
      ) : null}

      {bullets?.length ? (
        <ul className="mt-4 list-disc pl-6 space-y-2 text-slate-800 leading-relaxed">
          {bullets.map((b, i) => (
            <li key={i} className="font-medium">
              {b}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );

  return (
    <div className="rounded-2xl bg-white/70 border border-slate-200 p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-extrabold text-slate-900">
            PESO — 0,20 ECO (Economía Digital) como consecuencia estructural
          </h2>

          <p className="text-base font-semibold text-slate-700 mt-2">
            Por qué ECO no debe ser el punto de partida (sino un resultado)?
          </p>

          <div className="mt-4">
            <div className="text-base font-semibold text-slate-900">Idea central:</div>

            <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-slate-900 leading-relaxed font-semibold">
                La inversión en economía digital <span className="font-extrabold">NO ocurre sola</span>:
                depende de condiciones previas (infraestructura, regulación, preparación del mercado y
                capacidades digitales). Por tanto, <span className="font-extrabold">ECO es consecuencia</span>,
                no un habilitador inicial.
              </p>

              <div className="mt-3 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/70 px-3 py-2">
                <span className="text-sm font-bold text-slate-900">
                  ECO refleja resultados del ecosistema: depende de ACC + GOV + capacidades.
                </span>
              </div>
            </div>
          </div>
        </div>

        <span className="text-xs font-semibold px-3 py-1 rounded-full border bg-white/70 text-slate-700 border-slate-200">
          ECO
        </span>
      </div>

      {/* Layout 2 columnas */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card
          title="Condiciones propicias para atraer inversión (IED) en lo digital"
          pageNum={4}
          quote="En general, las condiciones propicias para la IED incluyen infraestructura, regulación, preparación para el mercado y capacidades digitales"
          text="La literatura (UNCTAD) define que la inversión (incluida la relacionada con economía digital) requiere condiciones estructurales previas. Esto ubica a ECO como un resultado del entorno habilitador."
        />

        <Card
          title="Por qué ECO es consecuencia (no habilitador)"
          pageNum={4}
          bullets={[
            "Si falta infraestructura (ACC), el ecosistema digital no escala.",
            "Si falta regulación (GOV), no hay confianza, protección ni estabilidad para invertir.",
            "Si el mercado no está preparado, no hay adopción masiva de servicios digitales.",
            "Si faltan capacidades digitales, no hay demanda/uso/innovación sostenida.",
          ]}
        />

        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white/70 p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="font-semibold text-slate-900">
              Justificación del peso (ECO como dimensión de resultado)
            </div>
            <PageBtn p={4}>Ver referencia</PageBtn>
          </div>

          <p className="mt-4 text-slate-800 leading-relaxed font-medium">
            Siguiendo el enfoque de UNCTAD, la inversión y desarrollo asociado a la economía digital
            depende de condiciones habilitadoras: <b>infraestructura</b>, <b>regulación</b>,
            <b> preparación del mercado</b> y <b>capacidades digitales</b>. Por ello, en un modelo
            estructural (habilitadores → resultados), <b>ECO se interpreta como consecuencia</b> del
            desempeño en ACC y GOV (más capacidades), y su ponderación debe reflejar esa naturaleza de
            resultado (UNCTAD, 2025, p. 208).
          </p>
        </div>
      </div>

      {/* Botón Paper general */}
      <div className="mt-6 flex justify-end">
        <button
          onClick={() => setOpenPaper((s) => !s)}
          className={[
            "text-sm font-semibold px-4 py-2 rounded-xl border transition",
            openPaper
              ? "bg-[color:var(--primary)] text-white border-transparent"
              : "bg-slate-900 text-white/90 border-slate-800 hover:bg-slate-800",
          ].join(" ")}
        >
          {openPaper ? "Ocultar Paper" : "Abrir Paper"}
        </button>
      </div>

      {/* Paper */}
      {openPaper && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white/80 shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-white/70 border-b border-slate-200">
            <div className="text-slate-900 font-bold">
              Paper — UNCTAD (2025): condiciones propicias para IED y economía digital
            </div>
            <div className="text-slate-600 text-sm mt-1">
              Referencia académica (cita en p. 208; navegación por página).
            </div>
          </div>

          <div className="p-4 bg-white">
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <iframe title="paper-pdf" src={pdfUrl} className="w-full h-[560px]" />
            </div>

            {/* mini-controles de página */}
            <div className="mt-3 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="text-xs font-semibold px-3 py-1 rounded-full border bg-white/70 text-slate-700 border-slate-200 hover:bg-white transition"
                >
                  − Página
                </button>
                <span className="text-xs text-slate-700">
                  Página: <b>{page}</b>
                </span>
                <button
                  onClick={() => setPage((p) => p + 1)}
                  className="text-xs font-semibold px-3 py-1 rounded-full border bg-white/70 text-slate-700 border-slate-200 hover:bg-white transition"
                >
                  + Página
                </button>
              </div>

              <span className="text-xs text-slate-500">
                Tip: usa “Ver Página X” en las tarjetas.
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}