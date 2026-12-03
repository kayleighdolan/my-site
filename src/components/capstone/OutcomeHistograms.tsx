/**
 * Two histograms of the 10,000 simulated week profits, one per bake quantity,
 * sharing one horizontal scale, with the owner's profit limit marked.
 */
export function OutcomeHistograms({
  results,
  labels,
  limit,
  unit,
}: {
  results: Record<string, number[]>;
  labels: Record<string, string>;
  limit: number;
  unit: string;
}) {
  const ids = Object.keys(results);
  const all = ids.flatMap((id) => results[id]);
  const min = Math.min(...all, limit);
  const max = Math.max(...all, limit);
  const pad = (max - min) * 0.05 || 1;
  const lo = min - pad;
  const hi = max + pad;

  const bins = 40;
  const width = 640;
  const rowH = 110;
  const left = 48;
  const right = 16;
  const top = 12;
  const plotW = width - left - right;
  const x = (v: number) => left + ((v - lo) / (hi - lo)) * plotW;

  function hist(values: number[]) {
    const counts = Array.from({ length: bins }, () => 0);
    for (const v of values) {
      const i = Math.min(bins - 1, Math.max(0, Math.floor(((v - lo) / (hi - lo)) * bins)));
      counts[i]++;
    }
    const peak = Math.max(...counts, 1);
    return { counts, peak };
  }

  const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
  const height = top + ids.length * rowH + 36;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label="Outcome comparison">
      {ids.map((id, row) => {
        const { counts, peak } = hist(results[id]);
        const y0 = top + row * rowH;
        const barMax = rowH - 36;
        return (
          <g key={id}>
            <text x={left} y={y0 + 12} className="fill-ink" fontSize="13" fontWeight="600">
              {labels[id] ?? id}
            </text>
            {counts.map((c, i) => {
              const x0 = left + (i / bins) * plotW;
              const w = plotW / bins;
              const h = (c / peak) * barMax;
              return (
                <rect
                  key={i}
                  x={x0}
                  y={y0 + 20 + (barMax - h)}
                  width={Math.max(1, w - 0.5)}
                  height={h}
                  className="fill-accent"
                  opacity={0.75}
                />
              );
            })}
            <line
              x1={left}
              x2={left + plotW}
              y1={y0 + 20 + barMax}
              y2={y0 + 20 + barMax}
              className="stroke-line"
              strokeWidth="1"
            />
          </g>
        );
      })}
      <line
        x1={x(limit)}
        x2={x(limit)}
        y1={top}
        y2={top + ids.length * rowH - 8}
        className="stroke-ink"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      <text x={x(limit) + 4} y={top + 10} className="fill-ink" fontSize="11">
        limit {money(limit)} {unit}
      </text>
      <text x={left} y={height - 8} className="fill-muted" fontSize="11">
        {money(lo)}
      </text>
      <text x={left + plotW} y={height - 8} className="fill-muted" fontSize="11" textAnchor="end">
        {money(hi)}
      </text>
    </svg>
  );
}
