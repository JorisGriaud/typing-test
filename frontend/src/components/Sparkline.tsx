interface Props {
  values: number[]; // ordre chronologique
  width?: number;
  height?: number;
}

// Mini-graphique SVG sans dépendance (évolution des MPM).
export function Sparkline({ values, width = 260, height = 52 }: Props) {
  if (values.length === 0) return null;

  const pad = 5;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;
  const n = values.length;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;

  const points = values.map((v, i) => {
    const x = n === 1 ? width / 2 : pad + (i / (n - 1)) * innerW;
    const y = pad + innerH - ((v - min) / range) * innerH;
    return [x, y] as const;
  });

  const line = points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `${pad},${height - pad} ${line} ${width - pad},${height - pad}`;
  const [lx, ly] = points[points.length - 1];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Évolution des mots par minute sur les ${n} derniers tests`}
      className="text-primary"
    >
      <polygon points={area} fill="currentColor" opacity={0.1} />
      <polyline
        points={line}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={lx} cy={ly} r={3.5} fill="currentColor" />
    </svg>
  );
}
