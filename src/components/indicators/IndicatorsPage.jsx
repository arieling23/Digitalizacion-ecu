import { useState } from "react";
import AccPanel from "../panels/AccPanel.jsx";
import GovPanel from "../panels/GovPanel.jsx";
import PayPanel from "../panels/PayPanel.jsx";

export default function IndicatorsPage() {
  const [tab, setTab] = useState("acc");

  return (
    <div className="p-8">
      <h1 className="text-5xl font-extrabold tracking-tight text-slate-900">
        Indicadores
      </h1>

      {/* Barra blanca con botones */}
      <div className="mt-6 rounded-2xl bg-white/80 p-4 shadow-sm">
        <div className="flex gap-3">
          <button
            onClick={() => setTab("acc")}
            className={`flex-1 rounded-xl px-4 py-3 border transition ${tab === "acc"
              ? "bg-[color:var(--primary)] text-white border-transparent"
              : "bg-slate-900 text-white/90 border-slate-800 hover:bg-slate-800"
              }`}
          >
            <div className="text-sm font-bold">ACC</div>
            <div className="text-xs opacity-90">Conectividad</div>
          </button>

          <button
            onClick={() => setTab("gov")}
            className={`flex-1 rounded-xl px-4 py-3 border transition ${tab === "gov"
              ? "bg-[color:var(--primary)] text-white border-transparent"
              : "bg-slate-900 text-white/90 border-slate-800 hover:bg-slate-800"
              }`}
          >
            <div className="text-sm font-bold">GOV</div>
            <div className="text-xs opacity-90">Gobierno digital</div>
          </button>

          <button
            onClick={() => setTab("pay")}
            className={`flex-1 rounded-xl px-4 py-3 border transition ${tab === "pay"
              ? "bg-[color:var(--primary)] text-white border-transparent"
              : "bg-slate-900 text-white/90 border-slate-800 hover:bg-slate-800"
              }`}
          >
            <div className="text-sm font-bold">PAY</div>
            <div className="text-xs opacity-90">Inclusión financiera</div>
          </button>
        </div>
      </div>

      {/* Panel (cambia según el botón) */}
      <div className="mt-6">
        {tab === "acc" && <AccPanel />}
        {tab === "gov" && <GovPanel />}
        {tab === "pay" && <PayPanel />}
      </div>
    </div>
  );
}
