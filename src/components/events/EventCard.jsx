export default function EventCard({ item }) {
  return (
    <div className="card p-6">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className="text-xs font-semibold px-3 py-1 rounded-full"
          style={{
            background: "rgba(30,64,175,0.12)",
            color: "var(--primary)",
            border: "1px solid rgba(30,64,175,0.18)",
          }}
        >
          {item.country}
        </span>

        <span className="pill">{item.type}</span>
        <span className="pill">{item.dateLabel}</span>
        <span className="pill">
          {item.sourcesCount} fuente{item.sourcesCount === 1 ? "" : "s"}
        </span>
      </div>

      <h3 className="mt-4 text-lg font-bold text-slate-900">
        {item.title}
      </h3>

      <p className="mt-2 text-sm text-slate-600">
        {item.description}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {item.links.map((l, idx) => (
          <a
            key={idx}
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-[color:var(--accent)] hover:underline"
           >
            • {l.label}
          </a>
        ))}
      </div>

      {/* Sin botones extra */}
    </div>
  );
}
