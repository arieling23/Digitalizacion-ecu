import { useState } from "react";

const PDF_PATH = "/paper.pdf"; // ← coloca tu PDF en public/paper.pdf

export default function PaperPanel() {
    const [loaded, setLoaded] = useState(false);
    const [error, setError] = useState(false);

    return (
        <div className="rounded-2xl bg-white/70 border border-slate-200 shadow-sm overflow-hidden">

            {/* ── Barra de herramientas ── */}
            <div className="flex items-center justify-between gap-4 flex-wrap px-5 py-4 bg-white/80 border-b border-slate-200">
                <div className="flex items-center gap-3">
                    {/* Icono PDF */}
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 border border-rose-200">
                        <svg className="h-5 w-5 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                            <path strokeLinecap="round" strokeLinejoin="round"
                                d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                        </svg>
                    </div>
                    <div>
                        <div className="text-sm font-bold text-slate-900">Paper Académico</div>
                        <div className="text-xs text-slate-500 font-mono">{PDF_PATH}</div>
                    </div>
                </div>

                {/* Botones */}
                <div className="flex items-center gap-2 flex-wrap">
                    <a
                        href={PDF_PATH}
                        download
                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-full border
                                   bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100 transition"
                    >
                        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                        </svg>
                        Descargar PDF
                    </a>
                    <a
                        href={PDF_PATH}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-full border
                                   bg-[color:var(--primary)]/10 text-[color:var(--primary)]
                                   border-[color:var(--primary)]/30 hover:bg-[color:var(--primary)]/20 transition"
                    >
                        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                        </svg>
                        Abrir en nueva pestaña
                    </a>
                </div>
            </div>

            {/* ── Instrucción si el archivo aún no está ── */}
            {error && (
                <div className="flex items-start gap-4 mx-5 mt-5 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4">
                    <span className="text-2xl">📂</span>
                    <div>
                        <p className="text-sm font-bold text-amber-800 mb-1">
                            PDF no encontrado
                        </p>
                        <p className="text-sm text-amber-900 leading-relaxed">
                            Para mostrar tu paper, copia el archivo PDF en:
                        </p>
                        <code className="mt-2 block text-xs bg-amber-100 border border-amber-200 rounded-lg px-3 py-2 text-amber-900 font-mono">
                            {window.location.origin.replace(/:\d+$/, "")}/digitalizacion_ecuador_ui/<strong>public/paper.pdf</strong>
                        </code>
                        <p className="mt-2 text-xs text-amber-700">
                            El archivo debe llamarse exactamente <strong>paper.pdf</strong> y estar dentro de la carpeta <strong>public/</strong> del proyecto.
                        </p>
                    </div>
                </div>
            )}

            {/* ── Visor PDF ── */}
            <div className="relative" style={{ minHeight: "85vh" }}>
                {/* Spinner mientras carga */}
                {!loaded && !error && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/80 z-10">
                        <div className="h-10 w-10 rounded-full border-4 border-slate-200 border-t-rose-500 animate-spin" />
                        <span className="text-sm text-slate-500">Cargando PDF…</span>
                    </div>
                )}

                <iframe
                    key={PDF_PATH}
                    src={PDF_PATH}
                    title="Paper académico — Digitalización Ecuador"
                    className="w-full border-0"
                    style={{ height: "85vh", display: error ? "none" : "block" }}
                    onLoad={() => setLoaded(true)}
                    onError={() => { setError(true); setLoaded(true); }}
                />
            </div>
        </div>
    );
}
