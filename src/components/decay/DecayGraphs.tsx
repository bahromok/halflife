'use client';

import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { useDecayStore, calculateTheoretical, calculateHalfLife, findHalfLifeFromData } from '@/lib/decay-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingDown, Activity, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    color: string;
    name: string;
    value: number;
    dataKey: string;
  }>;
  label?: number;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="glass-card px-3 py-2 text-sm border border-border/50 rounded-lg shadow-lg" style={{ background: 'rgba(20,20,30,0.9)' }}>
      <p className="font-semibold mb-1 text-white">Step {label}</p>
      {payload.map((entry, idx) => (
        <p key={idx} style={{ color: entry.color }} className="text-xs">
          {entry.name}: <span className="font-mono font-bold">{typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}</span>
        </p>
      ))}
    </div>
  );
}

export function DecayGraphs() {
  const history = useDecayStore(s => s.history);
  const numParticles = useDecayStore(s => s.numParticles);
  const decayProbability = useDecayStore(s => s.decayProbability);
  const showTheoretical = useDecayStore(s => s.showTheoretical);
  const simulations = useDecayStore(s => s.simulations);

  const halfLife = useMemo(() => calculateHalfLife(decayProbability), [decayProbability]);
  const measuredHalfLife = useMemo(
    () => (history.length > 0 ? findHalfLifeFromData(history, numParticles) : null),
    [history, numParticles]
  );

  // Build chart data that includes comparison runs
  const chartData = useMemo(() => {
    const maxSteps = Math.max(
      history.length,
      ...simulations.map(s => s.history.length)
    );

    const data = [];
    for (let t = 0; t <= maxSteps; t++) {
      const entry: Record<string, number | undefined> = {
        step: t,
      };

      // Current simulation
      if (t === 0) {
        entry.remaining = numParticles;
        entry.activity = 0;
      } else if (t <= history.length) {
        entry.remaining = history[t - 1].remaining;
        entry.activity = history[t - 1].activity;
      }

      // Theoretical
      if (showTheoretical && t <= history.length) {
        const theoretical = numParticles * Math.exp(-decayProbability * t);
        const theoreticalActivity = t === 0 ? 0 : numParticles * decayProbability * Math.exp(-decayProbability * (t - 1));
        entry.theoreticalRemaining = Math.round(theoretical * 100) / 100;
        entry.theoreticalActivity = Math.max(0, Math.round(theoreticalActivity * 100) / 100);
      }

      // Comparison runs
      simulations.forEach((sim, idx) => {
        const key = `sim_${idx}`;
        if (t === 0) {
          entry[`${key}_remaining`] = sim.initialN;
          entry[`${key}_activity`] = 0;
        } else if (t <= sim.history.length) {
          entry[`${key}_remaining`] = sim.history[t - 1].remaining;
          entry[`${key}_activity`] = sim.history[t - 1].activity;
        }
      });

      data.push(entry);
    }

    return data;
  }, [history, numParticles, decayProbability, showTheoretical, simulations]);

  const hasData = history.length > 0;

  const handleExportChart = (chartId: string) => {
    const svgElement = document.querySelector(`[data-chart-id="${chartId}"] .recharts-surface`);
    if (!svgElement) return;
    
    const svgData = new XMLSerializer().serializeToString(svgElement);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width * 2;
      canvas.height = img.height * 2;
      if (ctx) {
        ctx.scale(2, 2);
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, img.width, img.height);
        ctx.drawImage(img, 0, 0);
      }
      const link = document.createElement('a');
      link.download = `${chartId}-chart.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
      {/* Graph 1: Remaining Nuclei vs Time */}
      <Card className="glass-card">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-cyan-500" />
              Remaining Nuclei (N) vs Time
            </CardTitle>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleExportChart('remaining')}>
              <Download className="w-3.5 h-3.5" />
            </Button>
          </div>
          {measuredHalfLife !== null && (
            <p className="text-xs text-muted-foreground">
              T½ = {measuredHalfLife.toFixed(2)} steps (theoretical: {halfLife === Infinity ? '∞' : halfLife.toFixed(2)})
            </p>
          )}
        </CardHeader>
        <CardContent>
          {!hasData ? (
            <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">
              Run the simulation to see the decay curve
            </div>
          ) : (
            <div data-chart-id="remaining">
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis 
                    dataKey="step" 
                    tick={{ fontSize: 11 }} 
                    label={{ value: 'Time Step', position: 'insideBottomRight', offset: -5, fontSize: 11 }}
                  />
                  <YAxis 
                    tick={{ fontSize: 11 }}
                    label={{ value: 'Nuclei', angle: -90, position: 'insideLeft', fontSize: 11 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />

                  {/* Half-life reference */}
                  {measuredHalfLife !== null && (
                    <ReferenceLine 
                      x={Math.round(measuredHalfLife)} 
                      stroke="#f59e0b" 
                      strokeDasharray="5 5"
                      strokeWidth={1.5}
                      label={{ 
                        value: `T½ ≈ ${measuredHalfLife.toFixed(1)}`, 
                        position: 'top',
                        fill: '#f59e0b',
                        fontSize: 10 
                      }}
                    />
                  )}
                  <ReferenceLine 
                    y={numParticles / 2} 
                    stroke="#f59e0b" 
                    strokeDasharray="3 3"
                    strokeWidth={1}
                    opacity={0.5}
                  />

                  <Line
                    type="monotone"
                    dataKey="remaining"
                    stroke="#22d3ee"
                    strokeWidth={2.5}
                    dot={false}
                    name="Experimental N(t)"
                    animationDuration={200}
                    connectNulls
                  />
                  {showTheoretical && (
                    <Line
                      type="monotone"
                      dataKey="theoreticalRemaining"
                      stroke="#f97316"
                      strokeWidth={2}
                      strokeDasharray="6 3"
                      dot={false}
                      name="Theoretical N₀·e^(-λt)"
                      animationDuration={200}
                      connectNulls
                    />
                  )}

                  {/* Comparison runs */}
                  {simulations.map((sim, idx) => (
                    <Line
                      key={sim.id}
                      type="monotone"
                      dataKey={`sim_${idx}_remaining`}
                      stroke={sim.color}
                      strokeWidth={1.5}
                      strokeDasharray="4 2"
                      dot={false}
                      name={sim.label}
                      animationDuration={200}
                      connectNulls
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Graph 2: Activity vs Time */}
      <Card className="glass-card">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="w-4 h-4 text-rose-500" />
              Activity (Decays per Step) vs Time
            </CardTitle>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleExportChart('activity')}>
              <Download className="w-3.5 h-3.5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {!hasData ? (
            <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">
              Run the simulation to see activity
            </div>
          ) : (
            <div data-chart-id="activity">
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis 
                    dataKey="step" 
                    tick={{ fontSize: 11 }}
                    label={{ value: 'Time Step', position: 'insideBottomRight', offset: -5, fontSize: 11 }}
                  />
                  <YAxis 
                    tick={{ fontSize: 11 }}
                    label={{ value: 'Activity', angle: -90, position: 'insideLeft', fontSize: 11 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />

                  <Line
                    type="monotone"
                    dataKey="activity"
                    stroke="#f43f5e"
                    strokeWidth={2.5}
                    dot={false}
                    name="Experimental Activity"
                    animationDuration={200}
                    connectNulls
                  />
                  {showTheoretical && (
                    <Line
                      type="monotone"
                      dataKey="theoreticalActivity"
                      stroke="#f97316"
                      strokeWidth={2}
                      strokeDasharray="6 3"
                      dot={false}
                      name="Theoretical Activity"
                      animationDuration={200}
                      connectNulls
                    />
                  )}

                  {/* Comparison runs */}
                  {simulations.map((sim, idx) => (
                    <Line
                      key={sim.id}
                      type="monotone"
                      dataKey={`sim_${idx}_activity`}
                      stroke={sim.color}
                      strokeWidth={1.5}
                      strokeDasharray="4 2"
                      dot={false}
                      name={`${sim.label} (Activity)`}
                      animationDuration={200}
                      connectNulls
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
