import { useState } from "react";

import MethodPanel from "../panelsWeights/MethodPanel.jsx";
import WeightAccPanel from "../panelsWeights/WeightAccPanel.jsx";
import WeightGovPanel from "../panelsWeights/WeightGovPanel.jsx";
import WeightEcoPanel from "../panelsWeights/WeightEcoPanel.jsx";
import WeightPayPanel from "../panelsWeights/WeightPayPanel.jsx";

export default function WeightsPage() {
  const [tab, setTab] = useState("method");

  const btnClass = (active) =>
    `flex-1 rounded-xl px-4 py-3 border transition ${
      active
        ? "bg-[color:var(--primary)] text-white border-transparent"
        : "bg-slate-900 text-white/90 border-slate-800 hover:bg-slate-800"
    }`;

  return (
    <div className="p-8">
      <h1 className="text-5xl font-extrabold tracking-tight text-slate-900">
        Pesos
      </h1>
      <p className="mt-2 text-sm text-slate-700">
        Asignación de ponderaciones (metodología y pesos por dimensión).
      </p>

      {/* Barra blanca con botones (igual que Indicadores) */}
      <div className="mt-6 rounded-2xl bg-white/80 p-4 shadow-sm">
        <div className="flex gap-3 flex-wrap">
          <button onClick={() => setTab("method")} className={btnClass(tab === "method")}>
            <div className="text-sm font-bold">METODOLOGÍA</div>
            <div className="text-xs opacity-90">Enfoque y reglas</div>
          </button>

          <button onClick={() => setTab("acc")} className={btnClass(tab === "acc")}>
            <div className="text-sm font-bold">ACC</div>
            <div className="text-xs opacity-90">Conectividad</div>
          </button>

          <button onClick={() => setTab("gov")} className={btnClass(tab === "gov")}>
            <div className="text-sm font-bold">GOV</div>
            <div className="text-xs opacity-90">Gobierno digital</div>
          </button>

          <button onClick={() => setTab("eco")} className={btnClass(tab === "eco")}>
            <div className="text-sm font-bold">ECO</div>
            <div className="text-xs opacity-90">Economía</div>
          </button>

          <button onClick={() => setTab("pay")} className={btnClass(tab === "pay")}>
            <div className="text-sm font-bold">PAY</div>
            <div className="text-xs opacity-90">Inclusión financiera</div>
          </button>
        </div>
      </div>

      {/* Panel (cambia según el botón) */}
      <div className="mt-6">
        {tab === "method" && <MethodPanel />}
        {tab === "acc" && <WeightAccPanel />}
        {tab === "gov" && <WeightGovPanel />}
        {tab === "eco" && <WeightEcoPanel />}
        {tab === "pay" && <WeightPayPanel />}
      </div>
    </div>
  );
}