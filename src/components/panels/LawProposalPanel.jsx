import { useState } from "react";

/* ─────────────────────────────────────────────────────────────
   Propuesta de Ley Orgánica de Economía Digital del Ecuador
   Elaborada con base en las brechas identificadas en el ID
   y en los marcos normativos de Colombia, Chile y España.
───────────────────────────────────────────────────────────── */

const TITULOS = [
    {
        id: "T1",
        label: "Título I",
        nombre: "Disposiciones Generales",
        color: "indigo",
        articulos: [
            {
                num: "Art. 1",
                titulo: "Objeto de la Ley",
                texto:
                    "La presente Ley tiene por objeto establecer el marco jurídico para el desarrollo, " +
                    "fomento y regulación de la economía digital en el Ecuador, con el fin de impulsar " +
                    "la transformación digital del sector público y privado, garantizar el acceso " +
                    "universal a servicios digitales, proteger los derechos de los ciudadanos en " +
                    "el entorno digital y promover la competitividad del país en la economía global del conocimiento.",
                justificacion:
                    "Ecuador carece de una Ley de Economía Digital integral. La ausencia de este marco " +
                    "es identificada como uno de los principales cuellos de botella estructurales en el " +
                    "Índice de Digitalización (ID), especialmente en el subíndice GOV (0.689 en 2022 vs 0.780 en 2024).",
            },
            {
                num: "Art. 2",
                titulo: "Ámbito de aplicación",
                texto:
                    "Esta Ley aplica a todas las personas naturales y jurídicas, públicas y privadas, " +
                    "que desarrollen actividades relacionadas con tecnologías de la información y comunicación " +
                    "(TIC), comercio electrónico, servicios digitales, plataformas en línea, inteligencia " +
                    "artificial y datos personales en el territorio ecuatoriano o que tengan efectos jurídicos " +
                    "o económicos en el país, independientemente de su domicilio.",
                justificacion:
                    "La territorialidad digital es una brecha legal crítica en Ecuador: plataformas " +
                    "extranjeras operan sin obligaciones tributarias ni regulación de contenido. " +
                    "Colombia (Ley 1341/2009) y Chile (Ley 21.173/2021) ya contemplan esta cláusula.",
            },
            {
                num: "Art. 3",
                titulo: "Principios rectores",
                texto:
                    "La política de economía digital del Estado ecuatoriano se regirá por los principios de: " +
                    "(1) Inclusión digital — acceso universal sin discriminación; " +
                    "(2) Neutralidad de red — trato igualitario a los datos; " +
                    "(3) Privacidad por diseño — protección de datos como estándar predeterminado; " +
                    "(4) Interoperabilidad — compatibilidad entre sistemas públicos y privados; " +
                    "(5) Innovación abierta — fomento al ecosistema emprendedor local; " +
                    "(6) Sostenibilidad digital — eficiencia energética de la infraestructura TIC.",
                justificacion:
                    "El principio de neutralidad de red no está consagrado en la legislación ecuatoriana. " +
                    "Sin él, los ISP pueden ralentizar servicios competidores, afectando al subíndice ACC " +
                    "(Acceso y Conectividad) que representa el 50% del Índice de Digitalización.",
            },
        ],
    },
    {
        id: "T2",
        label: "Título II",
        nombre: "Infraestructura Digital y Conectividad",
        color: "sky",
        articulos: [
            {
                num: "Art. 4",
                titulo: "Red Nacional de Fibra Óptica Pública",
                texto:
                    "El Estado, a través del Ministerio de Telecomunicaciones, desarrollará y mantendrá " +
                    "una Red Nacional de Fibra Óptica de acceso abierto que conecte al menos el 80% de las " +
                    "cabeceras parroquiales del país en un plazo de cinco (5) años desde la promulgación " +
                    "de esta Ley. Las operadoras privadas podrán conectarse a dicha red en condiciones " +
                    "reguladas de acceso no discriminatorio, establecidas por la ARCOTEL.",
                justificacion:
                    "Solo el 53,2% de hogares tiene acceso a internet en 2020 (IH ACC), con alta brecha " +
                    "rural-urbana. La fibra óptica pública es el instrumento estructural para cerrar esta " +
                    "brecha. Referencia: Brasil (Programa Nacional de Banda Larga) y Colombia (MinTIC).",
            },
            {
                num: "Art. 5",
                titulo: "Subsidio a la Conectividad Rural",
                texto:
                    "Se crea el Fondo de Conectividad Rural (FCR), financiado con el 0,5% de los ingresos " +
                    "brutos de los operadores de telecomunicaciones con más de 50.000 usuarios. Este fondo " +
                    "subsidia el acceso a internet de banda ancha en hogares rurales con ingresos inferiores " +
                    "al salario básico unificado, con una velocidad mínima garantizada de 25 Mbps.",
                justificacion:
                    "El índice ACC 2024 muestra mejora en hogares con internet (IH=66%), pero la brecha " +
                    "rural persiste. Sin subsidio, la expansión orgánica de las operadoras privadas " +
                    "no alcanzará las zonas menos rentables en el horizonte del análisis (2025-2030).",
            },
            {
                num: "Art. 6",
                titulo: "Neutralidad de Red",
                texto:
                    "Los proveedores de servicios de internet (ISP) están obligados a transmitir los datos " +
                    "de todos los usuarios sin discriminación de origen, destino, tipo de contenido, " +
                    "dispositivo, servicio o aplicación. Se prohíbe el bloqueo, la limitación de velocidad " +
                    "(throttling) y la priorización pagada de tráfico, salvo medidas técnicas de gestión " +
                    "de red debidamente justificadas ante la ARCOTEL.",
                justificacion:
                    "Ecuador no tiene norma de neutralidad de red en vigor. Esto permite que los ISP " +
                    "discriminen tráfico en favor de sus propios servicios (zero-rating abusivo), " +
                    "lo que distorsiona la competencia y contradice el principio de inclusión digital.",
            },
        ],
    },
    {
        id: "T3",
        label: "Título III",
        nombre: "Economía Digital y Comercio Electrónico",
        color: "emerald",
        articulos: [
            {
                num: "Art. 7",
                titulo: "Régimen tributario de plataformas digitales",
                texto:
                    "Las plataformas digitales extranjeras que presten servicios a usuarios ecuatorianos " +
                    "con ingresos superiores a USD 50.000 anuales en el país están sujetas al Impuesto " +
                    "a la Renta sobre los ingresos de fuente ecuatoriana y al IVA digital del 12% sobre " +
                    "sus transacciones. El SRI establecerá el mecanismo de declaración y pago simplificado " +
                    "para no residentes en un plazo de 180 días desde la promulgación.",
                justificacion:
                    "Las exportaciones TIC de Ecuador alcanzan USD 96,83 MM en 2023, pero plataformas " +
                    "como Uber, Netflix y Amazon repatrían utilidades sin tributar en Ecuador. " +
                    "Colombia y Chile ya implementaron IVA digital desde 2018 y 2020 respectivamente.",
            },
            {
                num: "Art. 8",
                titulo: "Identidad Digital Única (IDU)",
                texto:
                    "Se crea la Identidad Digital Única (IDU), gestionada por el Registro Civil, que " +
                    "permitirá a todos los ciudadanos ecuatorianos autenticarse de forma segura ante " +
                    "cualquier entidad pública o privada digital mediante firma electrónica avanzada. " +
                    "La IDU será interoperable con los sistemas del BCE, SBS, SENESCYT y SRI, " +
                    "y su uso será gratuito para personas naturales.",
                justificacion:
                    "La ausencia de identidad digital universal es el principal freno del subíndice GOV. " +
                    "Estonia (e-ID), Colombia (Cédula Digital) y España (DNI-e) demuestran que sin " +
                    "identidad digital, la tramitación en línea no alcanza adopción masiva.",
            },
            {
                num: "Art. 9",
                titulo: "Reconocimiento del teletrabajo digital",
                texto:
                    "Los ecuatorianos que presten servicios profesionales remotos a empleadores o clientes " +
                    "en el extranjero a través de plataformas digitales son considerados trabajadores " +
                    "digitales independientes y tendrán acceso al sistema de seguridad social del IESS " +
                    "mediante un régimen de aportación simplificado, con cuotas proporcionales a sus " +
                    "ingresos mensuales declarados.",
                justificacion:
                    "Las exportaciones de servicios TIC crecen (USD 125,79 MM proyectados para 2025), " +
                    "pero los trabajadores digitales autónomos quedan fuera del sistema de protección social. " +
                    "Argentina (Ley Economía del Conocimiento) y México (Plataformas Digitales) ya abordan este vacío.",
            },
        ],
    },
    {
        id: "T4",
        label: "Título IV",
        nombre: "Protección de Datos e Inteligencia Artificial",
        color: "violet",
        articulos: [
            {
                num: "Art. 10",
                titulo: "Ley de Protección de Datos Personales — Implementación efectiva",
                texto:
                    "El Estado garantizará la implementación efectiva de la Ley Orgánica de Protección " +
                    "de Datos Personales (LOPDP) mediante la plena operación de la Autoridad de Protección " +
                    "de Datos Personales con presupuesto autónomo, facultad sancionadora y personal " +
                    "especializado. Las sanciones por incumplimiento podrán alcanzar el 4% de los " +
                    "ingresos globales anuales del infractor, siguiendo el modelo del GDPR europeo.",
                justificacion:
                    "Ecuador aprobó la LOPDP (2021) pero su implementación está incompleta: la Autoridad " +
                    "de Protección de Datos no opera con plena capacidad. Esto desincentiva la inversión " +
                    "extranjera en servicios digitales al crear incertidumbre jurídica sobre el tratamiento " +
                    "de datos de clientes ecuatorianos.",
            },
            {
                num: "Art. 11",
                titulo: "Marco regulatorio de Inteligencia Artificial",
                texto:
                    "El uso de sistemas de inteligencia artificial (IA) en Ecuador deberá respetar los " +
                    "principios de transparencia algorítmica, auditoría de sesgos, explicabilidad de " +
                    "decisiones automatizadas y no discriminación. Los sistemas de IA de alto riesgo " +
                    "(decisiones de crédito, empleo, salud, justicia) requerirán evaluación de impacto " +
                    "obligatoria ante la Autoridad de IA, a crearse dentro de MINTEL, antes de su despliegue.",
                justificacion:
                    "Ecuador no tiene regulación de IA. Con el avance de herramientas de IA en fintech, " +
                    "banca (impacto en subíndice PAY) y gobierno digital (GOV), la ausencia regulatoria " +
                    "expone a ciudadanos a decisiones arbitrarias y discriminatorias. La UE (AI Act 2024) " +
                    "y Brasil (PL 2338/2023) son referentes directos.",
            },
            {
                num: "Art. 12",
                titulo: "Datos abiertos del sector público",
                texto:
                    "Todas las entidades del sector público ecuatoriano publicarán sus conjuntos de datos " +
                    "en el Portal de Datos Abiertos del Estado (datos.gob.ec) en formatos reutilizables " +
                    "(CSV, JSON, XML) bajo licencia Creative Commons, dentro de los 90 días posteriores " +
                    "a su generación. Se exceptúan los datos clasificados como confidenciales por ley. " +
                    "El incumplimiento será causal de responsabilidad administrativa del servidor público.",
                justificacion:
                    "El subcomponente OSI del EGDI (que mide servicios en línea del Estado, base del GOV) " +
                    "penaliza a Ecuador por baja disponibilidad de datos abiertos. Los datos abiertos " +
                    "reducen el costo de innovación del sector privado y permiten fiscalización ciudadana.",
            },
        ],
    },
    {
        id: "T5",
        label: "Título V",
        nombre: "Inclusión Financiera Digital",
        color: "amber",
        articulos: [
            {
                num: "Art. 13",
                titulo: "Cuenta Digital Universal",
                texto:
                    "El BCE y la SBS crearán la Cuenta Digital Universal (CDU), una cuenta de pago " +
                    "básica gratuita, accesible a cualquier ciudadano ecuatoriano mayor de 18 años " +
                    "mediante su cédula de identidad, sin requisito de saldo mínimo ni historial crediticio. " +
                    "La CDU permitirá recibir transferencias del BCE, pagar servicios públicos y realizar " +
                    "pagos P2P a través del SPI en tiempo real, con límites mensuales de USD 2.000.",
                justificacion:
                    "El CBF del subíndice PAY muestra que solo el 51% de adultos tienen cuenta financiera " +
                    "en 2021. La CDU atacaría directamente la exclusión financiera de los 4 millones de " +
                    "adultos ecuatorianos sin cuenta, impulsando el TPE. Brasil (Pix + Conta Digital Caixa) " +
                    "es el referente más exitoso de la región.",
            },
            {
                num: "Art. 14",
                titulo: "Sandbox regulatorio de Fintech",
                texto:
                    "La SBS y el BCE establecerán un entorno de pruebas regulatorio (sandbox) que permita " +
                    "a empresas fintech innovadoras operar durante un período controlado de 24 meses con " +
                    "requisitos normativos reducidos, bajo supervisión especial. Al concluir el período, " +
                    "la empresa podrá solicitar licencia plena o discontinuar la operación. " +
                    "Este sandbox cubrirá pagos digitales, crédito alternativo, seguros digitales " +
                    "y servicios de cambio de divisas.",
                justificacion:
                    "El ecosistema fintech ecuatoriano no puede competir con Colombia y Chile porque " +
                    "los requisitos de licencia son desproporcionados para startups. Sin sandbox, " +
                    "el DIN (componente de pagos digitales del PAY) seguirá creciendo lentamente. " +
                    "México (LFRFPT 2018) y Colombia (sandbox SFC) son referentes directos.",
            },
            {
                num: "Art. 15",
                titulo: "Interoperabilidad de pagos digitales",
                texto:
                    "Todos los operadores de sistemas de pago autorizados por el BCE —bancos, cooperativas, " +
                    "billeteras digitales y plataformas fintech— deberán implementar en un plazo de 18 meses " +
                    "la interoperabilidad plena del SPI de baja cuantía, permitiendo transferencias " +
                    "instantáneas entre cualquier entidad sin costo para el usuario final en operaciones " +
                    "de hasta USD 300, las 24 horas del día los 365 días del año.",
                justificacion:
                    "Hoy en Ecuador, las transferencias entre bancos distintos tienen costo y tardan hasta " +
                    "24 horas. Esto frena la adopción del TPE. Brasil (Pix, 2020) demostró que la " +
                    "interoperabilidad gratuita y en tiempo real cuadruplica el volumen de transacciones " +
                    "digitales en menos de 2 años.",
            },
        ],
    },
    {
        id: "T6",
        label: "Título VI",
        nombre: "Capital Humano y Educación Digital",
        color: "rose",
        articulos: [
            {
                num: "Art. 16",
                titulo: "Alfabetización digital universal",
                texto:
                    "El Ministerio de Educación incluirá la alfabetización digital como competencia " +
                    "obligatoria en todos los niveles del sistema educativo nacional, desde educación " +
                    "básica hasta bachillerato. El currículo incluirá programación básica, ciudadanía " +
                    "digital, pensamiento computacional, seguridad en línea y uso crítico de la IA. " +
                    "El MINTEL, en coordinación con el SENA, ofrecerá cursos gratuitos de alfabetización " +
                    "digital para adultos mayores de 30 años a través de los Infocentros Comunitarios.",
                justificacion:
                    "El indicador AD (Analfabetismo Digital) del subíndice ACC muestra mejora " +
                    "(de 10.2% en 2020 a 5.4% en 2024), pero sigue siendo la mayor barrera de demanda. " +
                    "Reducir el AD al 2% para 2030 equivaldría a subir el ACC en ~0.04 puntos.",
            },
            {
                num: "Art. 17",
                titulo: "Formación de talento en TIC",
                texto:
                    "El SENESCYT financiará a través del IECE un mínimo de 2.000 becas anuales para " +
                    "estudios de pregrado y posgrado en carreras STEM (ciencia, tecnología, ingeniería " +
                    "y matemáticas) con énfasis en inteligencia artificial, ciberseguridad, ciencia de " +
                    "datos e ingeniería de software. Las instituciones de educación superior que ofrezcan " +
                    "programas acreditados en estas áreas recibirán incentivos tributarios proporcionales " +
                    "a la tasa de inserción laboral de sus graduados.",
                justificacion:
                    "El subíndice HCI del EGDI (que mide capital humano del país) muestra estancamiento " +
                    "(0.779 → 0.772). Sin un programa masivo de formación en TIC, la oferta de talento " +
                    "local no podrá sostener el crecimiento que exige el VAB TIC proyectado (USD 3.079 MM en 2025).",
            },
        ],
    },
];

const colorMap = {
    indigo: {
        header: "bg-indigo-700 text-white",
        border: "border-indigo-200",
        bg: "bg-indigo-50/60",
        tag: "bg-indigo-100 text-indigo-800 border-indigo-200",
        justBg: "bg-indigo-100/60 border-indigo-200 text-indigo-900",
        dot: "bg-indigo-500",
        activeBorder: "border-l-4 border-indigo-500",
    },
    sky: {
        header: "bg-sky-700 text-white",
        border: "border-sky-200",
        bg: "bg-sky-50/60",
        tag: "bg-sky-100 text-sky-800 border-sky-200",
        justBg: "bg-sky-100/60 border-sky-200 text-sky-900",
        dot: "bg-sky-500",
        activeBorder: "border-l-4 border-sky-500",
    },
    emerald: {
        header: "bg-emerald-700 text-white",
        border: "border-emerald-200",
        bg: "bg-emerald-50/60",
        tag: "bg-emerald-100 text-emerald-800 border-emerald-200",
        justBg: "bg-emerald-100/60 border-emerald-200 text-emerald-900",
        dot: "bg-emerald-500",
        activeBorder: "border-l-4 border-emerald-500",
    },
    violet: {
        header: "bg-violet-700 text-white",
        border: "border-violet-200",
        bg: "bg-violet-50/60",
        tag: "bg-violet-100 text-violet-800 border-violet-200",
        justBg: "bg-violet-100/60 border-violet-200 text-violet-900",
        dot: "bg-violet-500",
        activeBorder: "border-l-4 border-violet-500",
    },
    amber: {
        header: "bg-amber-600 text-white",
        border: "border-amber-200",
        bg: "bg-amber-50/60",
        tag: "bg-amber-100 text-amber-800 border-amber-200",
        justBg: "bg-amber-100/60 border-amber-200 text-amber-900",
        dot: "bg-amber-500",
        activeBorder: "border-l-4 border-amber-500",
    },
    rose: {
        header: "bg-rose-700 text-white",
        border: "border-rose-200",
        bg: "bg-rose-50/60",
        tag: "bg-rose-100 text-rose-800 border-rose-200",
        justBg: "bg-rose-100/60 border-rose-200 text-rose-900",
        dot: "bg-rose-500",
        activeBorder: "border-l-4 border-rose-500",
    },
};

const REFERENTES = [
    { pais: "🇨🇴 Colombia", ley: "Ley 1341/2009 + Ley 1978/2019", aspecto: "Marco TIC + Economía naranja" },
    { pais: "🇨🇱 Chile", ley: "Ley 21.544/2023 (LTE)", aspecto: "Transformación digital del Estado" },
    { pais: "🇧🇷 Brasil", ley: "Lei do Pix + Lei de Startups 2021", aspecto: "Pagos digitales + Sandbox" },
    { pais: "🇪🇸 España", ley: "Ley 6/2020 + Estrategia España Digital 2026", aspecto: "Firma electrónica + IA" },
    { pais: "🇲🇽 México", ley: "LFRFPT 2018 (Ley Fintech)", aspecto: "Regulación fintech + Sandbox" },
    { pais: "🇺🇾 Uruguay", ley: "Ley 19.889 + Agenda Digital 2025", aspecto: "Gobierno digital + Datos abiertos" },
];

export default function LawProposalPanel() {
    const [tituloActivo, setTituloActivo] = useState("T1");
    const [articuloAbierto, setArticuloAbierto] = useState(null);

    const titulo = TITULOS.find((t) => t.id === tituloActivo);
    const c = colorMap[titulo?.color] ?? colorMap.indigo;

    return (
        <div className="rounded-2xl bg-white/70 border border-slate-200 p-6 shadow-sm">

            {/* ── Exposición de motivos ── */}
            <div className="mb-6 rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6">
                <div className="text-xs font-bold tracking-widest text-white/40 uppercase mb-2">Exposición de Motivos</div>
                <p className="text-sm text-white/80 leading-relaxed mb-3">
                    Ecuador no cuenta con una <strong className="text-white">Ley Orgánica de Economía Digital</strong> integral que articule
                    infraestructura, comercio electrónico, protección de datos, inteligencia artificial e inclusión
                    financiera en un solo marco normativo. Esta brecha legal es identificada como uno de los principales
                    factores que frenan el crecimiento del <strong className="text-white">Índice de Digitalización (ID)</strong>,
                    que en 2024 alcanza 0.711 — significativamente por debajo de la media regional de Chile (0.82)
                    y Colombia (0.74) para índices comparables.
                </p>
                <p className="text-sm text-white/80 leading-relaxed">
                    La presente propuesta de ley se estructura en 6 títulos y 17 artículos, elaborados con base
                    en los datos reales del BCE, INEC, SBS y ONU E-Government Survey, y en los marcos normativos
                    exitosos de Colombia, Chile, Brasil, España, México y Uruguay.
                </p>
                <div className="mt-4 flex items-center gap-4 flex-wrap text-xs text-white/60">
                    <span>📄 17 artículos</span>
                    <span>·</span>
                    <span>📚 6 títulos</span>
                    <span>·</span>
                    <span>🌎 6 referentes internacionales</span>
                    <span>·</span>
                    <span>📊 Basada en datos 2020–2024</span>
                </div>
            </div>

            {/* ── Referentes internacionales ── */}
            <div className="mb-6 rounded-2xl border border-slate-100 bg-slate-50/80 p-5">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                    Referentes internacionales comparados
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                    {REFERENTES.map((r) => (
                        <div key={r.pais} className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex flex-col gap-1">
                            <div className="text-sm font-bold text-slate-800">{r.pais}</div>
                            <div className="text-xs text-slate-500 font-mono">{r.ley}</div>
                            <div className="text-xs text-slate-700">{r.aspecto}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── Navegación por Títulos ── */}
            <div className="mb-5">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                    Estructura normativa — selecciona un título
                </div>
                <div className="flex flex-wrap gap-2">
                    {TITULOS.map((t) => {
                        const tc = colorMap[t.color];
                        const active = t.id === tituloActivo;
                        return (
                            <button
                                key={t.id}
                                onClick={() => { setTituloActivo(t.id); setArticuloAbierto(null); }}
                                className={[
                                    "text-xs font-bold px-3 py-2 rounded-xl border transition",
                                    active
                                        ? `${tc.header} border-transparent shadow-md`
                                        : `bg-white text-slate-700 ${tc.border} hover:bg-slate-50`,
                                ].join(" ")}
                            >
                                <div>{t.label}</div>
                                <div className={`font-normal text-[10px] mt-0.5 ${active ? "text-white/70" : "text-slate-500"}`}>
                                    {t.nombre}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* ── Articulado del título activo ── */}
            {titulo && (
                <div className={`rounded-2xl border ${c.border} ${c.bg} overflow-hidden`}>
                    {/* Header del título */}
                    <div className={`px-5 py-4 ${c.header}`}>
                        <div className="text-xs font-bold tracking-widest opacity-70 uppercase mb-0.5">{titulo.label}</div>
                        <div className="text-base font-extrabold">{titulo.nombre}</div>
                        <div className="text-xs opacity-70 mt-1">{titulo.articulos.length} artículos</div>
                    </div>

                    {/* Artículos */}
                    <div className="divide-y divide-white/50">
                        {titulo.articulos.map((art, idx) => {
                            const key = `${titulo.id}-${idx}`;
                            const open = articuloAbierto === key;
                            return (
                                <div key={key} className={open ? c.activeBorder : ""}>
                                    {/* Cabecera del artículo (siempre visible) */}
                                    <button
                                        onClick={() => setArticuloAbierto(open ? null : key)}
                                        className="w-full flex items-start justify-between gap-3 px-5 py-4 text-left hover:bg-white/40 transition"
                                    >
                                        <div className="flex items-start gap-3">
                                            <span className={`shrink-0 mt-0.5 inline-block w-2 h-2 rounded-full ${c.dot}`} />
                                            <div>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${c.tag}`}>
                                                        {art.num}
                                                    </span>
                                                    <span className="text-sm font-bold text-slate-900">{art.titulo}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <span className="shrink-0 text-slate-400 text-sm mt-0.5">
                                            {open ? "▲" : "▼"}
                                        </span>
                                    </button>

                                    {/* Cuerpo expandible */}
                                    {open && (
                                        <div className="px-5 pb-5 space-y-4">
                                            {/* Texto del artículo */}
                                            <div className="rounded-xl border border-white/60 bg-white/70 px-4 py-4">
                                                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                                                    Texto normativo
                                                </div>
                                                <p className="text-sm text-slate-800 leading-relaxed">
                                                    {art.texto}
                                                </p>
                                            </div>
                                            {/* Justificación */}
                                            <div className={`rounded-xl border px-4 py-4 ${c.justBg}`}>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="text-base">💡</span>
                                                    <span className="text-xs font-bold uppercase tracking-wider opacity-70">
                                                        Justificación basada en el Índice de Digitalización
                                                    </span>
                                                </div>
                                                <p className="text-xs leading-relaxed">
                                                    {art.justificacion}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* ── Nota legal ── */}
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                <span className="text-amber-500 text-lg mt-0.5">⚠️</span>
                <p className="text-xs text-amber-800 leading-relaxed">
                    <span className="font-bold">Nota académica:</span> Este es un borrador de propuesta normativa
                    elaborado con fines académicos e investigativos, basado en el análisis cuantitativo del
                    Índice de Digitalización de Ecuador (2020–2024) y en marcos normativos comparados.
                    No constituye un proyecto de ley oficial ni ha sido presentado ante la Asamblea Nacional del Ecuador.
                </p>
            </div>
        </div>
    );
}
