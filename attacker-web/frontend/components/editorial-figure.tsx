// A self-contained, print-inspired contour illustration (no external images,
// so it works offline in the lab). Decorative only.
export function EditorialFigure({ caption }: { caption: string }) {
  return (
    <figure className="my-10">
      <div className="overflow-hidden rounded-sm border border-line bg-card">
        <svg viewBox="0 0 640 260" className="h-auto w-full" role="img" aria-label={caption}>
          <rect width="640" height="260" fill="var(--card)" />
          <g fill="none" stroke="var(--ink)" strokeOpacity="0.28" strokeWidth="1">
            {Array.from({ length: 11 }).map((_, i) => (
              <path
                key={i}
                d={`M0 ${40 + i * 18} C 160 ${10 + i * 20}, 320 ${90 + i * 10}, 480 ${30 + i * 18} S 760 ${60 + i * 12}, 760 ${60 + i * 12}`}
              />
            ))}
          </g>
          <circle cx="470" cy="120" r="46" fill="none" stroke="var(--accent)" strokeWidth="1.5" />
          <circle cx="470" cy="120" r="3" fill="var(--accent)" />
        </svg>
      </div>
      <figcaption className="mt-3 font-mono text-xs leading-relaxed text-muted">{caption}</figcaption>
    </figure>
  );
}
