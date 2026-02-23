const Item = ({ title, subtitle, active, onClick }) => (
  <button
    onClick={onClick}
    className={[
      "sidebarItem",
      active ? "sidebarItemActive" : "",
    ].join(" ")}
  >
    <div className="text-sm font-semibold">{title}</div>
    <div className="text-xs text-white/60 mt-0.5">{subtitle}</div>
  </button>
);

export default function Sidebar({ section, setSection }) {
  return (
    <aside
      className="w-[280px] shrink-0 text-white border-r border-white/10
                 bg-[linear-gradient(180deg,#0b1220_0%,#0a1228_55%,#07101f_100%)]"
    >
      <div className="p-5">
        <div className="text-xs tracking-widest text-white/50">CONTENIDO</div>
        <div className="mt-1 text-sm text-white/70">Navega por el análisis</div>
      </div>

      <div className="px-4 pb-5">
        <div className="text-xs tracking-widest text-white/40 mb-3">ANÁLISIS</div>
        <div className="space-y-2">
          <Item
            title="Eventos"
            subtitle="Línea de tiempo"
            active={section === "events"}
            onClick={() => setSection("events")}
          />
          <Item
            title="Nivel de Digitalización"
            subtitle="Índice ID (ACC + GOV + PAY)"
            active={section === "digitalization"}
            onClick={() => setSection("digitalization")}
          />
          <Item
            title="Indicadores"
            subtitle="Panel de datos"
            active={section === "indicators"}
            onClick={() => setSection("indicators")}
          />
          <Item
            title="Pesos"
            subtitle="Asignación de ponderaciones"
            active={section === "weights"}
            onClick={() => setSection("weights")}
          />
        </div>

        <div className="text-xs tracking-widest text-white/40 mt-7 mb-3">OTROS</div>
        <div className="space-y-2">
          <Item title="El Cuello de Botella" subtitle="¿Por qué la digitalización está estancada?" active={section === "synthesis"} onClick={() => setSection("synthesis")} />
          <Item title="Propuesta de ley" subtitle="Borrador normativo" active={section === "law"} onClick={() => setSection("law")} />
          <Item title="Paper" subtitle="Versión PDF" active={section === "paper"} onClick={() => setSection("paper")} />
          <Item title="Bibliografía" subtitle="Fuentes" active={section === "refs"} onClick={() => setSection("refs")} />
        </div>
      </div>
    </aside>
  );
}
