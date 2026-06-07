import { useRef, useState } from 'react';
import type { ChartPoint } from '../lib/analytics.ts';

interface Props {
  chart: ChartPoint[];
  errorPoints: ChartPoint[];
  modPoints: ChartPoint[];
  yMax: number;
  xMax: number;
}

const W = 1000;
const H = 340;
const PAD_L = 44;
const PAD_R = 16;
const PAD_T = 20;
const PAD_B = 34;
const PLOT_W = W - PAD_L - PAD_R;
const PLOT_H = H - PAD_T - PAD_B;

const MOD_COLOR = '#f59e0b';
const HIT_RADIUS = 18; // tolérance de survol des points (unités SVG)

type Kind = 'wpm' | 'error' | 'mod';

interface Hover {
  kind: Kind;
  x: number;
  y: number;
  sec: number;
  wpm: number;
  label?: string;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

export function WpmChart({ chart, errorPoints, modPoints, yMax, xMax }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<Hover | null>(null);

  const x = (sec: number) => PAD_L + (xMax === 0 ? 0 : (sec / xMax) * PLOT_W);
  const y = (wpm: number) => PAD_T + PLOT_H - (yMax === 0 ? 0 : (wpm / yMax) * PLOT_H);

  const yTicks: number[] = [];
  for (let v = 0; v <= yMax; v += 20) yTicks.push(v);

  const xStep = Math.max(1, Math.round(xMax / 12));
  const xTicks: number[] = [];
  for (let v = 0; v <= xMax; v += xStep) xTicks.push(v);

  const line = chart.map((p) => `${x(p.sec).toFixed(1)},${y(p.wpm).toFixed(1)}`).join(' ');
  const baseline = y(0);
  const area =
    chart.length > 0
      ? `${x(chart[0].sec).toFixed(1)},${baseline} ${line} ${x(chart[chart.length - 1].sec).toFixed(1)},${baseline}`
      : '';

  function nearestSpecial(points: ChartPoint[], kind: Kind, mx: number, my: number): Hover | null {
    let best: Hover | null = null;
    let bestD = HIT_RADIUS;
    for (const p of points) {
      const px = x(p.sec);
      const py = y(p.wpm);
      const d = Math.hypot(mx - px, my - py);
      if (d < bestD) {
        bestD = d;
        best = { kind, x: px, y: py, sec: p.sec, wpm: p.wpm, label: p.label };
      }
    }
    return best;
  }

  function handleMove(e: React.MouseEvent<SVGRectElement>) {
    const svg = svgRef.current;
    if (!svg || chart.length === 0) return;
    const rect = svg.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * W;
    const my = ((e.clientY - rect.top) / rect.height) * H;

    // Priorité aux points d'erreur, puis de correction, sinon la courbe.
    const err = nearestSpecial(errorPoints, 'error', mx, my);
    const mod = err ? null : nearestSpecial(modPoints, 'mod', mx, my);
    if (err || mod) {
      setHover(err ?? mod);
      return;
    }

    const sec = clamp(((mx - PAD_L) / PLOT_W) * xMax, 0, xMax);
    let nearest = chart[0];
    let best = Infinity;
    for (const p of chart) {
      const d = Math.abs(p.sec - sec);
      if (d < best) {
        best = d;
        nearest = p;
      }
    }
    setHover({ kind: 'wpm', x: x(nearest.sec), y: y(nearest.wpm), sec: nearest.sec, wpm: nearest.wpm });
  }

  // Lignes du tooltip selon le type de point.
  let lines: Array<{ text: string; color: string; weight: number; size: number }> = [];
  if (hover) {
    if (hover.kind === 'error') {
      lines = [
        { text: 'Erreur', color: 'var(--destructive)', weight: 700, size: 14 },
        ...(hover.label ? [{ text: hover.label, color: 'var(--foreground)', weight: 600, size: 13 }] : []),
        { text: `${Math.round(hover.sec)} s · ${hover.wpm} MPM`, color: 'var(--muted-foreground)', weight: 400, size: 12 },
      ];
    } else if (hover.kind === 'mod') {
      lines = [
        { text: 'Correction', color: MOD_COLOR, weight: 700, size: 14 },
        { text: `${Math.round(hover.sec)} s`, color: 'var(--muted-foreground)', weight: 400, size: 12 },
      ];
    } else {
      lines = [
        { text: `${Math.round(hover.sec)} s`, color: 'var(--muted-foreground)', weight: 400, size: 13 },
        { text: `${hover.wpm} MPM`, color: 'var(--primary)', weight: 700, size: 14 },
      ];
    }
  }

  const boxW = 132;
  const boxH = 14 + lines.length * 18;
  let tx = 0;
  let ty = 0;
  if (hover) {
    tx = clamp(hover.x - boxW / 2, PAD_L, W - PAD_R - boxW);
    ty = hover.y - boxH - 12;
    if (ty < PAD_T) ty = hover.y + 14;
  }
  const hoverColor = hover?.kind === 'error' ? 'var(--destructive)' : hover?.kind === 'mod' ? MOD_COLOR : 'var(--primary)';

  return (
    <div>
      <div className="mb-2 flex items-center justify-center gap-5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-primary" /> MPM
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-destructive" /> Erreur
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: MOD_COLOR }} /> Correction
        </span>
      </div>

      {chart.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">Aucune donnée à afficher.</p>
      ) : (
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Évolution des mots par minute pendant le test">
          {yTicks.map((v) => (
            <g key={`y${v}`}>
              <line x1={PAD_L} y1={y(v)} x2={W - PAD_R} y2={y(v)} stroke="var(--border)" strokeWidth={1} opacity={0.5} />
              <text x={PAD_L - 8} y={y(v) + 4} textAnchor="end" fontSize={12} fill="var(--muted-foreground)">
                {v}
              </text>
            </g>
          ))}
          {xTicks.map((v) => (
            <text key={`x${v}`} x={x(v)} y={H - 12} textAnchor="middle" fontSize={12} fill="var(--muted-foreground)">
              {v}
            </text>
          ))}

          <polygon points={area} fill="var(--primary)" opacity={0.15} />
          <polyline points={line} fill="none" stroke="var(--primary)" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />

          {modPoints.map((p, i) => (
            <circle key={`m${i}`} cx={x(p.sec)} cy={y(p.wpm)} r={4} fill={MOD_COLOR} />
          ))}
          {errorPoints.map((p, i) => (
            <circle key={`e${i}`} cx={x(p.sec)} cy={y(p.wpm)} r={4.5} fill="var(--destructive)" />
          ))}

          {/* survol */}
          {hover && (
            <g pointerEvents="none">
              <line x1={hover.x} y1={PAD_T} x2={hover.x} y2={baseline} stroke={hoverColor} strokeWidth={1} opacity={0.4} strokeDasharray="3 3" />
              <circle cx={hover.x} cy={hover.y} r={6} fill="none" stroke={hoverColor} strokeWidth={2} />
              <rect x={tx} y={ty} width={boxW} height={boxH} rx={6} fill="var(--popover)" stroke="var(--border)" />
              {lines.map((ln, i) => (
                <text key={i} x={tx + 12} y={ty + 19 + i * 18} fontSize={ln.size} fontWeight={ln.weight} fill={ln.color}>
                  {ln.text}
                </text>
              ))}
            </g>
          )}

          {/* couche de capture de la souris */}
          <rect
            x={PAD_L}
            y={PAD_T}
            width={PLOT_W}
            height={PLOT_H}
            fill="transparent"
            onMouseMove={handleMove}
            onMouseLeave={() => setHover(null)}
          />
        </svg>
      )}
    </div>
  );
}
