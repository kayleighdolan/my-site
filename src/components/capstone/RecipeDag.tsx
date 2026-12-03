import type { CapstoneProbe } from "@/lib/capstone-helpers";

/**
 * Inventory recipe: average → daily demand → both bake quantities' profits.
 * Boxes carry short editable names; full plain sentences sit in the list.
 */
export function RecipeDag({ probe }: { probe: CapstoneProbe }) {
  // Order so the shared demand feeds both profits without crossing arrows.
  const shortName: Record<string, string> = {
    "avg-demand": "Average daily demand",
    demand: "One day's demand",
    "profit-qty-41": "Week profit at 41/day",
    "profit-qty-52": "Week profit at 52/day",
  };

  const once = probe.dag.nodes.filter((n) => n.repeat === "once").map((n) => n.id);
  const mid = probe.dag.nodes
    .filter((n) => n.repeat === "daily" || n.repeat === "weekly")
    .map((n) => n.id);
  const results = probe.dag.nodes.filter((n) => n.repeat === "result").map((n) => n.id);

  const rows = [once, mid, results];
  const numbered = [...once, ...mid, ...results];
  const numOf = Object.fromEntries(numbered.map((id, i) => [id, i + 1]));

  const width = 640;
  const height = 320;
  const boxW = 168;
  const boxH = 44;
  const rowY = [36, 140, 250];

  function xFor(row: string[], id: string) {
    const i = row.indexOf(id);
    const n = row.length;
    const gap = width / (n + 1);
    return gap * (i + 1) - boxW / 2;
  }

  const pos: Record<string, { x: number; y: number }> = {};
  rows.forEach((row, r) => {
    for (const id of row) {
      pos[id] = { x: xFor(row, id), y: rowY[r] };
    }
  });

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label="Decision recipe">
        <defs>
          <marker id="capstone-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" className="fill-ink" />
          </marker>
        </defs>
        {probe.dag.edges.map(([from, to]) => {
          const a = pos[from];
          const b = pos[to];
          if (!a || !b) return null;
          const x1 = a.x + boxW / 2;
          const y1 = a.y + boxH;
          const x2 = b.x + boxW / 2;
          const y2 = b.y;
          return (
            <line
              key={`${from}-${to}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              className="stroke-ink"
              strokeWidth="1.5"
              markerEnd="url(#capstone-arrow)"
            />
          );
        })}
        {numbered.map((id) => {
          const p = pos[id];
          const label = shortName[id] ?? id;
          return (
            <g key={id}>
              <rect
                x={p.x}
                y={p.y}
                width={boxW}
                height={boxH}
                rx="6"
                className="fill-surface stroke-line"
                strokeWidth="1.5"
              />
              <text x={p.x + 10} y={p.y + 18} className="fill-muted" fontSize="11">
                {numOf[id]}.
              </text>
              <text x={p.x + 10} y={p.y + 34} className="fill-ink" fontSize="12" fontWeight="600">
                {label}
              </text>
            </g>
          );
        })}
      </svg>
      <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-muted">
        {numbered.map((id) => {
          const node = probe.dag.nodes.find((n) => n.id === id);
          return (
            <li key={id} value={numOf[id]}>
              {node?.plain}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
