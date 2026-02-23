import { useState } from "react";
import Sidebar from "./components/layout/Sidebar.jsx";
import TopBar from "./components/layout/TopBar.jsx";
import IndicatorsPage from "./components/indicators/IndicatorsPage.jsx";
import WeightsPage from "./components/weights/WeightsPage.jsx";
import EcoPanel from "./components/panels/EcoPanel.jsx";
import DigitalizationTimeline from "./components/timeline/DigitalizationTimeline.jsx";
import DigitalizationIndexPanel from "./components/panels/DigitalizationIndexPanel.jsx";
import LawProposalPanel from "./components/panels/LawProposalPanel.jsx";
import PaperPanel from "./components/panels/PaperPanel.jsx";
import RefsPanel from "./components/panels/RefsPanel.jsx";

export default function App() {
  const [section, setSection] = useState("events");

  return (
    <>
      {/* Layout raíz: fondo blanco, pantalla completa */}
      <div className="h-screen flex bg-white font-sans">
        <Sidebar section={section} setSection={setSection} />

        {/* Panel derecho: único scroll */}
        <div className="flex-1 min-w-0 h-screen overflow-y-auto overscroll-contain">
          <div className="max-w-7xl mx-auto px-6 py-6 2xl:px-10">

            {/* ── Top bar ── */}
            <TopBar />

            {/* ══ Sección: Línea de tiempo ══ */}
            {section === "events" && (
              <div className="mt-7">
                <DigitalizationTimeline />
              </div>
            )}

            {section === "indicators" && <IndicatorsPage />}
            {section === "weights" && <WeightsPage />}

            {/* ══ Nivel de Digitalización ══ */}
            {section === "digitalization" && (
              <div className="mt-7">
                <div className="mb-6">
                  <p className="text-xs font-semibold tracking-widest text-accent uppercase mb-2">
                    Índice Compuesto
                  </p>
                  <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight text-ink leading-tight">
                    Nivel de{" "}
                    <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                      Digitalización
                    </span>
                  </h1>
                  <p className="mt-2 text-muted text-sm max-w-xl">
                    Índice compuesto <strong>ID = ACC×0.50 + GOV×0.25 + PAY×0.25</strong> calculado
                    con los datos de los tres subpaneles para cada año entre 2020 y 2025.
                  </p>
                </div>
                <DigitalizationIndexPanel />
              </div>
            )}

            {/* ══ Sección: Paper ══ */}
            {section === "paper" && (
              <div className="mt-7">
                <div className="mb-6">
                  <p className="text-xs font-semibold tracking-widest text-accent uppercase mb-2">
                    Publicación Académica
                  </p>
                  <h1 className="text-3xl xl:text-4xl font-extrabold tracking-tight text-ink leading-tight">
                    Paper{" "}
                    <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                      de Investigación
                    </span>
                  </h1>
                  <p className="mt-2 text-muted text-sm max-w-2xl">
                    Documento completo en PDF del análisis sobre la digitalización en Ecuador.
                    Puedes leerlo en línea, descargarlo o abrirlo en una nueva pestaña.
                  </p>
                </div>
                <PaperPanel />
              </div>
            )}

            {/* ══ Sección: Propuesta de Ley ══ */}
            {section === "law" && (
              <div className="mt-7">
                <div className="mb-6">
                  <p className="text-xs font-semibold tracking-widest text-accent uppercase mb-2">
                    Propuesta Normativa
                  </p>
                  <h1 className="text-3xl xl:text-4xl font-extrabold tracking-tight text-ink leading-tight">
                    Propuesta de{" "}
                    <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                      Ley Orgánica de Economía Digital
                    </span>
                  </h1>
                  <p className="mt-2 text-muted text-sm max-w-2xl">
                    Borrador normativo académico que propone el marco legal para la digitalización integral
                    de Ecuador, basado en el análisis del Índice de Digitalización 2020–2024 y en los
                    marcos normativos exitosos de Colombia, Chile, Brasil, España, México y Uruguay.
                  </p>
                </div>
                <LawProposalPanel />
              </div>
            )}

            {/* ══ Sección: El Cuello de Botella ══ */}
            {section === "synthesis" && (
              <div className="mt-7">
                <div className="mb-6">
                  <p className="text-xs font-semibold tracking-widest text-accent uppercase mb-2">
                    Economía Digital — Índice ECO
                  </p>
                  <h1 className="text-3xl xl:text-4xl font-extrabold tracking-tight text-ink leading-tight">
                    El{" "}
                    <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                      Cuello de Botella Estructural
                    </span>
                    :{" "}
                    <span className="text-slate-700">
                      ¿Por qué la digitalización en Ecuador está estancada?
                    </span>
                  </h1>
                  <p className="mt-2 text-muted text-sm max-w-2xl">
                    Análisis cuantitativo del índice ECO — que mide el peso relativo de la
                    economía digital (IDE, VAB y EXP del sector TIC) dentro del PIB nominal
                    del Ecuador entre 2020 y 2025.
                  </p>
                </div>
                <EcoPanel />
              </div>
            )}

            {/* ══ Sección: Bibliografía ══ */}
            {section === "refs" && (
              <div className="mt-7">
                <div className="mb-6">
                  <p className="text-xs font-semibold tracking-widest text-accent uppercase mb-2">
                    Fuentes y Referencias
                  </p>
                  <h1 className="text-3xl xl:text-4xl font-extrabold tracking-tight text-ink leading-tight">
                    Bibliografía{" "}
                    <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                      Metodológica y Estadística
                    </span>
                  </h1>
                </div>
                <RefsPanel />
              </div>
            )}

          </div>
        </div>
      </div>
    </>
  );
}