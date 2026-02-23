import { useState } from "react";

/* ─────────────────────────────────────────────────────────────
   Panel de Bibliografía y Referencias
───────────────────────────────────────────────────────────── */

const REFERENCIAS = [
    {
        id: "onu",
        categoria: "Metodología e Índices Globales",
        items: [
            {
                autor: "Organización de las Naciones Unidas (ONU)",
                anio: "2024",
                titulo: "E-Government Survey 2024: Accelerating Digital Transformation for Sustainable Development",
                descripcion: "Base metodológica para el cálculo del subíndice GOV (Gobierno Digital) mediante el Índice de Desarrollo de Gobierno Electrónico (EGDI), que evalúa OSI, TII y HCI.",
                link: "https://publicadministration.desa.un.org/publications/un-e-government-survey-2024",
            },
            {
                autor: "OCDE & JRC - Comisión Europea",
                anio: "2008",
                titulo: "Handbook on Constructing Composite Indicators: Methodology and User Guide",
                descripcion: "Justificación metodológica para el uso de promedios simples en la construcción de los subíndices ACC, GOV y PAY al no existir evidencia empírica para asignar pesos asimétricos a los componentes.",
                link: "https://www.oecd.org/els/soc/handbookonconstructingcompositeindicatorsmethodologyanduserguide.htm",
            },
            {
                autor: "Banco Mundial (World Bank)",
                anio: "2022",
                titulo: "Global Findex Database 2021: Financial Inclusion, Digital Payments, and Resilience in the Age of COVID-19",
                descripcion: "Fuente de datos para los componentes de la Inclusión Financiera Digital (PAY), específicamente cobertura bancaria (CBF) y penetración de pagos móviles (DIN).",
                link: "https://www.worldbank.org/en/publication/globalfindex",
            }
        ]
    },
    {
        id: "nacional",
        categoria: "Fuentes Estadísticas Nacionales (Ecuador)",
        items: [
            {
                autor: "Instituto Nacional de Estadística y Censos (INEC)",
                anio: "2020-2024",
                titulo: "Encuesta Nacional Multipropósito de Hogares (Módulo TIC)",
                descripcion: "Fuente principal de datos para el subíndice ACC (Conectividad), proporcionando información desagregada sobre acceso a internet, uso de teléfono celular, equipamiento del hogar y analfabetismo digital.",
                link: "https://www.ecuadorencifras.gob.ec/tecnologias-de-la-informacion-y-comunicacion-tic/",
            },
            {
                autor: "Banco Central del Ecuador (BCE)",
                anio: "2020-2025",
                titulo: "Sistema de Pagos Interbancario (SPI) y ACH",
                descripcion: "Base de datos oficial que detalla el volumen y valor de las transacciones de pago electrónico (TPE) utilizadas en el cálculo del subíndice PAY.",
                link: "https://www.bce.fin.ec/index.php/sistema-nacional-de-pagos",
            },
            {
                autor: "Banco Central del Ecuador (BCE)",
                anio: "2020-2024",
                titulo: "Cuentas Nacionales, Balanza de Pagos e IED por Rama de Actividad",
                descripcion: "Datos utilizados en el panel estructural (ECO) para calcular el Valor Agregado Bruto del sector TIC, Exportaciones de servicios TI e Inversión Extranjera Directa del sector tecnológico.",
                link: "https://contenido.bce.fin.ec/documentos/Estadisticas/SectorReal/CuentasNacionales/index.htm",
            },
            {
                autor: "Agencia de Regulación y Control de las Telecomunicaciones (ARCOTEL)",
                anio: "2020-2024",
                titulo: "Boletines Estadísticos de Telecomunicaciones",
                descripcion: "Información complementaria utilizada para validar la penetración de internet fijo y móvil a nivel nacional.",
                link: "https://www.arcotel.gob.ec/estadisticas/",
            }
        ]
    },
    {
        id: "leyes",
        categoria: "Marcos Normativos Regionales (Referencia para Propuesta de Ley)",
        items: [
            {
                autor: "Congreso de la República de Colombia",
                anio: "2009 / 2019",
                titulo: "Ley 1341 (Marco TIC) y Ley 1978 (Modernización Sector TIC)",
                descripcion: "Referente legislativo para estructurar subsidios a conectividad, fondos universales y la promoción de la inversión en el sector tecnológico.",
                link: "https://mintic.gov.co/portal/inicio/Ministerio/Marco-Legal/",
            },
            {
                autor: "Banco Central do Brasil / Governo Federal",
                anio: "2020",
                titulo: "Resolução BCB que institui o arranjo de pagamentos Pix",
                descripcion: "Modelo base para la propuesta de Interoperabilidad de Pagos Digitales y Cuenta Digital Universal descrita en el Título V de la propuesta normativa.",
                link: "https://www.bcb.gov.br/estabilidadefinanceira/pix",
            },
            {
                autor: "Unión Europea",
                anio: "2016 / 2024",
                titulo: "Reglamento General de Protección de Datos (GDPR) y Ley de IA (AI Act)",
                descripcion: "Marcos normativos base para las disposiciones sobre privacidad desde el diseño y la regulación de sistemas algorítmicos en la propuesta de ley para Ecuador.",
                link: "https://eur-lex.europa.eu/homepage.html",
            }
        ]
    }
];

export default function RefsPanel() {
    return (
        <div className="rounded-2xl bg-white/70 border border-slate-200 p-6 shadow-sm">

            <div className="mb-8 max-w-3xl">
                <p className="text-sm text-slate-700 leading-relaxed">
                    Esta investigación se fundamenta en un modelo cuantitativo inédito diseñado a partir
                    de <strong>fuentes de datos oficiales ecuatorianas y multilaterales</strong>. El diseño de los subíndices (ACC, GOV, PAY)
                    y del índice sintético (ID) sigue los lineamientos metodológicos de organismos internacionales
                    para garantizar rigor estadístico y comparabilidad regional.
                </p>
            </div>

            <div className="space-y-8">
                {REFERENCIAS.map((seccion) => (
                    <div key={seccion.id} className="relative">
                        {/* Título de Categoría */}
                        <div className="flex items-center gap-3 mb-4">
                            <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg bg-slate-900 text-white font-bold font-mono text-sm">
                                {seccion.categoria.charAt(0)}
                            </span>
                            <h2 className="text-lg font-bold text-slate-800 tracking-tight">{seccion.categoria}</h2>
                        </div>

                        {/* Lista de Referencias */}
                        <div className="pl-11 space-y-4">
                            {seccion.items.map((item, idx) => (
                                <div key={idx} className="group rounded-xl border border-slate-200 bg-white/50 p-4 hover:bg-white hover:shadow-md transition duration-300">
                                    <div className="flex justify-between items-start gap-4">
                                        <div className="space-y-1">
                                            <div className="text-sm text-slate-500 font-semibold uppercase tracking-wider">
                                                {item.autor} <span className="mx-1">·</span> {item.anio}
                                            </div>
                                            <h3 className="text-base font-bold text-slate-900 leading-snug">
                                                {item.titulo}
                                            </h3>
                                            <p className="text-sm text-slate-600 leading-relaxed mt-2">
                                                {item.descripcion}
                                            </p>
                                        </div>
                                        {/* Botón de Enlace Externo */}
                                        {item.link && (
                                            <a
                                                href={item.link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-900 hover:text-white transition-colors"
                                                title="Visitar fuente"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                                </svg>
                                            </a>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200">
                <p className="text-xs text-center text-slate-400 font-medium">
                    Repositorio y código fuente del modelo desarrollado en React interactivo por Ariel.
                </p>
            </div>
        </div>
    );
}
