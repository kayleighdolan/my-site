import type { Row } from "@/lib/capstone-helpers";

/** One dot per past day of demand — a single group for the bakery. */
export function HistoryChart({ history }: { history: Row[] }) {
  const demands = history.map((r) => Number(r.demand));
  const days = history.map((r) => Number(r.day));
  const minD = Math.min(...demands) - 2;
  const maxD = Math.max(...demands) + 2;
  const width = 640;
  const height = 200;
  const left = 40;
  const right = 16;
  const top = 24;
  const bottom = 36;
  const plotW = width - left - right;
  const plotH = height - top - bottom;

  const x = (i: number) => left + ((i + 0.5) / history.length) * plotW;
  const y = (d: number) => top + plotH - ((d - minD) / (maxD - minD)) * plotH;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label="Past daily demand">
      <line
        x1={left}
        x2={left + plotW}
        y1={top + plotH}
        y2={top + plotH}
        className="stroke-line"
        strokeWidth="1"
      />
      <line x1={left} x2={left} y1={top} y2={top + plotH} className="stroke-line" strokeWidth="1" />
      <text x={4} y={y(maxD) + 4} className="fill-muted" fontSize="11">
        {Math.round(maxD)}
      </text>
      <text x={4} y={y(minD) + 4} className="fill-muted" fontSize="11">
        {Math.round(minD)}
      </text>
      {demands.map((d, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(d)} r="6" className="fill-accent" />
          <text x={x(i)} y={top + plotH + 18} textAnchor="middle" className="fill-muted" fontSize="11">
            day {days[i]}
          </text>
        </g>
      ))}
      <text x={left} y={14} className="fill-ink" fontSize="13" fontWeight="600">
        Loaves wanted each past day
      </text>
    </svg>
  );
}
