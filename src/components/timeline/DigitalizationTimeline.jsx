import { useState } from "react";

/* ─────────────────────────────────────────────────────────────────
   Datos de la línea de tiempo
   Categorías: ley | infraestructura | gobierno | economia | educacion | seguridad
───────────────────────────────────────────────────────────────── */
const HITOS = [
    /* ── ERA 1: Primeros pasos (2002-2013) ── */
    {
        año: 2002,
        fecha: "Abril 2002",
        titulo: "Ley de Comercio Electrónico, Firmas y Mensajes de Datos",
        descripcion: "Primera ley ecuatoriana que regula las transacciones electrónicas, reconoce la firma electrónica como equivalente jurídico a la firma manuscrita y establece el marco para el comercio digital.",
        categoria: "ley",
        impacto: "alto",
        era: 1,
    },
    {
        año: 2008,
        fecha: "Octubre 2008",
        titulo: "Constitución de la República — TIC como derecho",
        descripcion: "La nueva Constitución reconoce el acceso a tecnologías de la información como un derecho ciudadano (Art. 16) y obliga al Estado a garantizar la conectividad universal.",
        categoria: "ley",
        impacto: "alto",
        era: 1,
    },
    {
        año: 2009,
        fecha: "2009",
        titulo: "Plan Nacional del Buen Vivir — eje TIC",
        descripcion: "El primer Plan Nacional incorpora la conectividad y la sociedad de la información como objetivos estratégicos nacionales, vinculando digitalización con desarrollo humano.",
        categoria: "gobierno",
        impacto: "medio",
        era: 1,
    },
    {
        año: 2010,
        fecha: "2010",
        titulo: "Creación del MINTEL",
        descripcion: "Se crea el Ministerio de Telecomunicaciones y de la Sociedad de la Información (MINTEL), primera entidad rectora exclusiva de la política TIC en Ecuador.",
        categoria: "gobierno",
        impacto: "alto",
        era: 1,
    },
    {
        año: 2011,
        fecha: "2011",
        titulo: "Plan Nacional de Telecomunicaciones y TI",
        descripcion: "Ecuador publica su primera hoja de ruta sectorial para la expansión de la banda ancha, reducción de la brecha digital y modernización del Estado.",
        categoria: "infraestructura",
        impacto: "medio",
        era: 1,
    },
    {
        año: 2012,
        fecha: "Marzo 2012",
        titulo: "Proyecto Nacional de Fibra Óptica",
        descripcion: "Arranque de la red nacional de fibra óptica de CNT para conectar cantones y parroquias, reduciendo la dependencia de conexiones satelitales y abaratando el acceso.",
        categoria: "infraestructura",
        impacto: "alto",
        era: 1,
    },
    {
        año: 2013,
        fecha: "2013",
        titulo: "Infocentros comunitarios (700 centros)",
        descripcion: "El programa de Infocentros instala 700 centros de acceso comunitario a internet en zonas rurales y semiurbanas, priorizando poblaciones históricamente excluidas del acceso digital.",
        categoria: "educacion",
        impacto: "medio",
        era: 1,
    },

    /* ── ERA 2: Gobierno Digital (2014-2018) ── */
    {
        año: 2014,
        fecha: "2014",
        titulo: "Sistema Nacional de Gobierno Electrónico",
        descripcion: "Se establece el marco para la interoperabilidad entre entidades públicas, habilitando la ventanilla única digital y la reducción de trámites presenciales.",
        categoria: "gobierno",
        impacto: "alto",
        era: 2,
    },
    {
        año: 2014,
        fecha: "Junio 2014",
        titulo: "Dinero Electrónico BCE — piloto",
        descripcion: "El Banco Central del Ecuador lanza el sistema de dinero electrónico, la primera billetera móvil estatal de América Latina, para bancarizar a ciudadanos sin cuenta bancaria.",
        categoria: "economia",
        impacto: "alto",
        era: 2,
    },
    {
        año: 2015,
        fecha: "2015",
        titulo: "Agenda Digital Imbabura — modelo replicable",
        descripcion: "Imbabura se convierte en la primera provincia con agenda digital territorial, creando un modelo de gobernanza provincial TIC luego replicado en otras regiones.",
        categoria: "gobierno",
        impacto: "bajo",
        era: 2,
    },
    {
        año: 2016,
        fecha: "Febrero 2016",
        titulo: "Ley Orgánica de Telecomunicaciones",
        descripcion: "Moderniza el marco regulatorio del sector telecomunicaciones, crea la Arcotel como regulador independiente y abre el mercado a mayor competencia en banda ancha.",
        categoria: "ley",
        impacto: "alto",
        era: 2,
    },
    {
        año: 2016,
        fecha: "2016",
        titulo: "4G LTE — cobertura nacional",
        descripcion: "Los tres operadores principales (Claro, Movistar, CNT) completan el despliegue de redes 4G LTE a nivel nacional, multiplicando la velocidad de conexión móvil.",
        categoria: "infraestructura",
        impacto: "alto",
        era: 2,
    },
    {
        año: 2017,
        fecha: "2017",
        titulo: "Cero papel en el Estado — decreto ejecutivo",
        descripcion: "Decreto que obliga a las entidades públicas a eliminar progresivamente el papel en procedimientos internos y externos, impulsando la firma electrónica y expedientes digitales.",
        categoria: "gobierno",
        impacto: "medio",
        era: 2,
    },
    {
        año: 2018,
        fecha: "Marzo 2018",
        titulo: "Cierre del Dinero Electrónico BCE",
        descripcion: "El BCE suspende el sistema de dinero electrónico estatal, transfiriendo la billetera digital al sector privado. La decisión dejó sin servicio a más de 400.000 usuarios activos.",
        categoria: "economia",
        impacto: "alto",
        era: 2,
    },

    /* ── ERA 3: Transformación y desafíos (2019-2022) ── */
    {
        año: 2019,
        fecha: "2019",
        titulo: "Política Nacional de Gobierno Electrónico 2018-2021",
        descripcion: "Marco estratégico que establece los pilares de la transformación digital del Estado: servicios centrados en el ciudadano, interoperabilidad, datos abiertos y ciberseguridad.",
        categoria: "gobierno",
        impacto: "medio",
        era: 3,
    },
    {
        año: 2020,
        fecha: "Marzo 2020",
        titulo: "COVID-19 — Digitalización de emergencia",
        descripcion: "La pandemia fuerza la migración masiva a servicios digitales en educación, salud y trámites gubernamentales. Evidencia tanto la resiliencia del sector TIC como las brechas estructurales de conectividad.",
        categoria: "economia",
        impacto: "alto",
        era: 3,
    },
    {
        año: 2020,
        fecha: "Agosto 2020",
        titulo: "Reglamento de Educación Virtual y Teletrabajo",
        descripcion: "Se formalizan los marcos legales para el teletrabajo y la educación remota, reconociendo la nueva normalidad digital y generando demanda sostenida de conectividad.",
        categoria: "ley",
        impacto: "medio",
        era: 3,
    },
    {
        año: 2021,
        fecha: "2021",
        titulo: "Programa de Conectividad Rural — Fibra Óptica 2.0",
        descripcion: "Nuevo impulso a la infraestructura de fibra óptica para conectar parroquias rurales rezagadas, priorizando zonas con menos del 30% de cobertura de banda ancha.",
        categoria: "infraestructura",
        impacto: "medio",
        era: 3,
    },
    {
        año: 2021,
        fecha: "Mayo 2021",
        titulo: "Ley Orgánica de Protección de Datos Personales",
        descripcion: "Primera ley específica de protección de datos personales en Ecuador, alineada con estándares GDPR europeos. Establece derechos ciudadanos sobre sus datos y obligaciones para empresas.",
        categoria: "ley",
        impacto: "alto",
        era: 3,
    },
    {
        año: 2022,
        fecha: "2022",
        titulo: "Ecuador Digital 2022-2025 — Plan Nacional TIC",
        descripcion: "Hoja de ruta gubernamental con metas específicas: 70% de hogares con banda ancha al 2025, 60% de trámites 100% en línea y creación del ecosistema nacional de startups TIC.",
        categoria: "gobierno",
        impacto: "alto",
        era: 3,
    },
    {
        año: 2022,
        fecha: "Octubre 2022",
        titulo: "Ciberataque masivo al sistema gubernamental",
        descripcion: "Un ataque de ransomware afecta a instituciones claves del Estado incluyendo la CNT y el Registro Civil, exponiendo vulnerabilidades críticas en ciberseguridad de la infraestructura pública.",
        categoria: "seguridad",
        impacto: "alto",
        era: 3,
    },

    /* ── ERA 4: Economía digital y retos (2023-2025) ── */
    {
        año: 2023,
        fecha: "2023",
        titulo: "Estrategia Nacional de Ciberseguridad",
        descripcion: "Ecuador publica su primera estrategia nacional de ciberseguridad, creando el CSIRT nacional y estableciendo protocolos de respuesta ante incidentes en infraestructura crítica.",
        categoria: "seguridad",
        impacto: "alto",
        era: 4,
    },
    {
        año: 2023,
        fecha: "Junio 2023",
        titulo: "Apagones energéticos — impacto en digitalización",
        descripcion: "La crisis energética de 2023 generó cortes de 8-14 horas diarias que afectaron centros de datos, conectividad y operaciones digitales, mostrando la dependencia de la economía digital de la infraestructura eléctrica.",
        categoria: "infraestructura",
        impacto: "alto",
        era: 4,
    },
    {
        año: 2024,
        fecha: "2024",
        titulo: "Despliegue 5G — primeras licencias",
        descripcion: "Ecuador inicia el proceso de asignación de espectro para redes 5G, con licencias piloto en Quito y Guayaquil. El 5G habilita casos de uso avanzados: IoT, ciudades inteligentes y telemedicina.",
        categoria: "infraestructura",
        impacto: "alto",
        era: 4,
    },
    {
        año: 2024,
        fecha: "Abril 2024",
        titulo: "Ley de Economía Digital — primer debate",
        descripcion: "La Asamblea Nacional inicia el debate de una Ley de Economía Digital que regule fintech, startups, comercio electrónico, inteligencia artificial y economía de plataformas.",
        categoria: "ley",
        impacto: "alto",
        era: 4,
    },
    {
        año: 2024,
        fecha: "2024",
        titulo: "IDE TI alcanza máximo histórico: USD 103.69 MM",
        descripcion: "La inversión extranjera directa en el sector TIC alcanza su máximo histórico, impulsada por proyectos de infraestructura de telecomunicaciones y expansión de operadores internacionales.",
        categoria: "economia",
        impacto: "alto",
        era: 4,
    },
    {
        año: 2025,
        fecha: "2025 (proyectado)",
        titulo: "Exportaciones TIC superan USD 125 MM",
        descripcion: "Las exportaciones de servicios TIC proyectadas para 2025 alcanzan su máximo histórico, impulsadas por el crecimiento de empresas de software, BPO y servicios digitales con clientes en EE.UU. y Europa.",
        categoria: "economia",
        impacto: "alto",
        era: 4,
    },
];

const CATEGORIAS = {
    ley: { label: "Marco Legal", color: "#6366f1", bg: "bg-indigo-100", text: "text-indigo-800", border: "border-indigo-300", dot: "bg-indigo-500" },
    infraestructura: { label: "Infraestructura", color: "#0ea5e9", bg: "bg-sky-100", text: "text-sky-800", border: "border-sky-300", dot: "bg-sky-500" },
    gobierno: { label: "Gobierno Digital", color: "#8b5cf6", bg: "bg-violet-100", text: "text-violet-800", border: "border-violet-300", dot: "bg-violet-500" },
    economia: { label: "Economía Digital", color: "#f59e0b", bg: "bg-amber-100", text: "text-amber-800", border: "border-amber-300", dot: "bg-amber-500" },
    educacion: { label: "Educación / Acceso", color: "#22c55e", bg: "bg-emerald-100", text: "text-emerald-800", border: "border-emerald-300", dot: "bg-emerald-500" },
    seguridad: { label: "Ciberseguridad", color: "#ef4444", bg: "bg-red-100", text: "text-red-800", border: "border-red-300", dot: "bg-red-500" },
};

const ERAS = {
    1: { label: "Primeros Pasos", años: "2002 – 2013", color: "from-slate-700 to-slate-600" },
    2: { label: "Gobierno Digital", años: "2014 – 2018", color: "from-indigo-800 to-indigo-700" },
    3: { label: "Transformación y COVID", años: "2019 – 2022", color: "from-amber-800 to-amber-700" },
    4: { label: "Economía Digital", años: "2023 – 2025", color: "from-emerald-800 to-emerald-700" },
};

const IMPACTO = {
    alto: { label: "Alto impacto", cls: "bg-red-100 text-red-700 border-red-300" },
    medio: { label: "Impacto medio", cls: "bg-amber-100 text-amber-700 border-amber-300" },
    bajo: { label: "Bajo impacto", cls: "bg-slate-100 text-slate-600 border-slate-300" },
};

/* ── Tarjeta individual ── */
function HitoCard({ hito, side }) {
    const [expanded, setExpanded] = useState(false);
    const cat = CATEGORIAS[hito.categoria];
    const imp = IMPACTO[hito.impacto];

    return (
        <div
            className={`relative flex ${side === "left" ? "justify-end pr-8" : "justify-start pl-8"} w-1/2`}
        >
            {/* Conector al centro */}
            <div
                className={`absolute top-5 ${side === "left" ? "right-0 translate-x-1/2" : "left-0 -translate-x-1/2"} w-4 h-4 rounded-full border-4 border-white shadow-md z-10`}
                style={{ background: cat.color }}
            />
            <div
                className={`absolute top-6 ${side === "left" ? "right-4" : "left-4"} h-0.5 w-4 opacity-30`}
                style={{ background: cat.color }}
            />

            {/* Tarjeta */}
            <button
                onClick={() => setExpanded((e) => !e)}
                className={`text-left max-w-sm w-full rounded-2xl border bg-white shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden ${expanded ? "shadow-md" : ""}`}
                style={{ borderColor: cat.color + "40" }}
            >
                {/* Header tarjeta */}
                <div className="px-4 pt-4 pb-3">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${cat.bg} ${cat.text} ${cat.border}`}>
                            {cat.label}
                        </span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${imp.cls}`}>
                            {imp.label}
                        </span>
                    </div>
                    <div className="text-[11px] font-bold text-slate-400 mb-1">{hito.fecha}</div>
                    <div className="text-sm font-bold text-slate-900 leading-snug">{hito.titulo}</div>
                </div>

                {/* Descripción — desplegable */}
                {expanded && (
                    <div className="px-4 pb-4 border-t border-slate-100 pt-3">
                        <p className="text-xs text-slate-600 leading-relaxed">{hito.descripcion}</p>
                    </div>
                )}

                {/* Indicador de expandir */}
                <div className="px-4 pb-2 flex justify-end">
                    <span className="text-[10px] text-slate-400 font-medium">
                        {expanded ? "▲ cerrar" : "▼ detalle"}
                    </span>
                </div>
            </button>
        </div>
    );
}

/* ── Componente principal ── */
export default function DigitalizationTimeline() {
    const [filterCat, setFilterCat] = useState("all");
    const [filterImp, setFilterImp] = useState("all");
    const [searchTxt, setSearchTxt] = useState("");

    const filtered = HITOS.filter((h) => {
        if (filterCat !== "all" && h.categoria !== filterCat) return false;
        if (filterImp !== "all" && h.impacto !== filterImp) return false;
        if (searchTxt && !h.titulo.toLowerCase().includes(searchTxt.toLowerCase()) &&
            !h.descripcion.toLowerCase().includes(searchTxt.toLowerCase())) return false;
        return true;
    });

    /* Agrupar por era */
    const eraGroups = {};
    filtered.forEach((h) => {
        if (!eraGroups[h.era]) eraGroups[h.era] = [];
        eraGroups[h.era].push(h);
    });

    return (
        <div className="w-full">
            {/* ── Encabezado ── */}
            <div className="mb-8">
                <p className="text-xs font-semibold tracking-widest text-accent uppercase mb-2">
                    Historia de la Transformación Digital
                </p>
                <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight text-ink leading-tight">
                    Línea de Tiempo:{" "}
                    <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                        Digitalización
                    </span>{" "}
                    en Ecuador
                </h1>
                <p className="mt-2 text-muted text-sm max-w-2xl">
                    Cronología de los hitos, leyes, decisiones e infraestructura que marcaron
                    el proceso de transformación digital del Ecuador entre 2002 y 2025.
                    Haz clic en cada tarjeta para ver más detalles.
                </p>
            </div>

            {/* ── Filtros ── */}
            <div className="mb-8 rounded-2xl bg-white/80 border border-slate-200 p-4 shadow-sm flex flex-col gap-4">
                {/* Barra de búsqueda */}
                <div className="relative">
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    <input
                        type="text"
                        placeholder="Buscar hito, ley o evento..."
                        value={searchTxt}
                        onChange={(e) => setSearchTxt(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition"
                    />
                    {searchTxt && (
                        <button onClick={() => setSearchTxt("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">✕</button>
                    )}
                </div>

                {/* Filtros por categoría */}
                <div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Categoría</div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => setFilterCat("all")}
                            className={`text-xs font-semibold px-3 py-1 rounded-full border transition ${filterCat === "all" ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"}`}
                        >
                            Todas
                        </button>
                        {Object.entries(CATEGORIAS).map(([k, v]) => (
                            <button
                                key={k}
                                onClick={() => setFilterCat(filterCat === k ? "all" : k)}
                                className={`text-xs font-semibold px-3 py-1 rounded-full border transition ${filterCat === k ? `${v.bg} ${v.text} ${v.border}` : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"}`}
                            >
                                <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 ${v.dot}`} />
                                {v.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Filtro por impacto */}
                <div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Impacto</div>
                    <div className="flex gap-2 flex-wrap">
                        {["all", "alto", "medio", "bajo"].map((imp) => (
                            <button
                                key={imp}
                                onClick={() => setFilterImp(filterImp === imp ? "all" : imp)}
                                className={`text-xs font-semibold px-3 py-1 rounded-full border transition ${filterImp === imp
                                        ? imp === "all" ? "bg-slate-900 text-white border-slate-900"
                                            : IMPACTO[imp]?.cls
                                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"
                                    }`}
                            >
                                {imp === "all" ? "Todos" : IMPACTO[imp].label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="text-xs text-slate-400 font-medium">
                    Mostrando <b className="text-slate-700">{filtered.length}</b> de {HITOS.length} hitos
                </div>
            </div>

            {/* ── Línea de tiempo ── */}
            {Object.keys(eraGroups).length === 0 ? (
                <div className="text-center py-16 text-slate-400 text-sm">No se encontraron hitos con los filtros aplicados.</div>
            ) : (
                Object.entries(eraGroups).map(([eraKey, hitos]) => {
                    const era = ERAS[eraKey];
                    return (
                        <div key={eraKey} className="mb-14">
                            {/* Banner de era */}
                            <div className={`rounded-2xl bg-gradient-to-r ${era.color} text-white px-6 py-4 mb-8 flex items-center justify-between gap-4 shadow-md`}>
                                <div>
                                    <div className="text-xs font-bold tracking-widest text-white/50 uppercase mb-1">Era {eraKey}</div>
                                    <div className="text-lg font-extrabold">{era.label}</div>
                                </div>
                                <div className="text-sm font-semibold text-white/70 tabular-nums">{era.años}</div>
                            </div>

                            {/* Timeline zigzag */}
                            <div className="relative">
                                {/* Línea central */}
                                <div className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-200 -translate-x-1/2 z-0" />

                                <div className="flex flex-col gap-8">
                                    {hitos.map((h, idx) => (
                                        <div key={`${h.año}-${h.titulo}`} className="flex items-start relative">
                                            {/* Año en el centro */}
                                            <div className="absolute left-1/2 -translate-x-1/2 top-3 z-20">
                                                <div className="bg-white border-2 border-slate-200 rounded-full px-3 py-1 text-xs font-bold text-slate-700 shadow-sm whitespace-nowrap">
                                                    {h.año}
                                                </div>
                                            </div>

                                            {idx % 2 === 0 ? (
                                                <>
                                                    <HitoCard hito={h} side="left" />
                                                    <div className="w-1/2" />
                                                </>
                                            ) : (
                                                <>
                                                    <div className="w-1/2" />
                                                    <HitoCard hito={h} side="right" />
                                                </>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    );
                })
            )}

            {/* ── Leyenda ── */}
            <div className="mt-8 rounded-2xl bg-white/80 border border-slate-100 p-5 shadow-sm">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Leyenda de categorías</div>
                <div className="flex flex-wrap gap-3">
                    {Object.entries(CATEGORIAS).map(([k, v]) => (
                        <div key={k} className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border ${v.bg} ${v.text} ${v.border}`}>
                            <span className={`inline-block w-2 h-2 rounded-full ${v.dot}`} />
                            {v.label}
                        </div>
                    ))}
                </div>
                <p className="mt-3 text-xs text-slate-400">
                    Fuentes: MINTEL Ecuador, BCE, Asamblea Nacional, ARCOTEL, ONU E-Government Survey, Banco Mundial.
                    Los eventos de 2025 son proyecciones.
                </p>
            </div>
        </div>
    );
}
