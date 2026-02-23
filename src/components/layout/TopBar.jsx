export default function TopBar() {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-white/90 ring-1 ring-slate-200 flex items-center justify-center">
          <span className="text-[10px] font-extrabold text-slate-800">UCE</span>
        </div>

        <div className="leading-tight">
          <div className="text-sm font-semibold text-slate-900">
            Paralelo 1{" "}
            <span className="text-slate-400 font-normal">Universidad Central del Ecuador</span>
          </div>
        </div>
      </div>

      {/* Nada de imprimir/exportar/apa */}
      <div className="text-xs text-slate-900">
        Ingenieria en Sistemas de Informacion
      </div>
    </div>
  );
}
