'use client';

import React, { useMemo } from 'react';
import { useDecayStore, calculateHalfLife, findHalfLifeFromData } from '@/lib/decay-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Database, Atom, Timer, TrendingDown, Radio } from 'lucide-react';

export function DataTable() {
  const history = useDecayStore(s => s.history);
  const numParticles = useDecayStore(s => s.numParticles);
  const decayProbability = useDecayStore(s => s.decayProbability);
  const particles = useDecayStore(s => s.particles);

  const halfLife = useMemo(() => calculateHalfLife(decayProbability), [decayProbability]);
  const measuredHalfLife = useMemo(
    () => (history.length > 0 ? findHalfLifeFromData(history, numParticles) : null),
    [history, numParticles]
  );
  const activeCount = useMemo(() => particles.filter(p => p.active).length, [particles]);
  const totalDecayed = numParticles - activeCount;

  const stats = useMemo(() => {
    if (history.length === 0) return null;
    const lastEntry = history[history.length - 1];
    const maxActivity = Math.max(...history.map(h => h.activity));
    const avgActivity = history.reduce((sum, h) => sum + h.activity, 0) / history.length;
    return {
      lastRemaining: lastEntry.remaining,
      maxActivity,
      avgActivity: avgActivity.toFixed(1),
      totalDecayed,
      percentDecayed: ((totalDecayed / numParticles) * 100).toFixed(1),
    };
  }, [history, numParticles, totalDecayed]);

  return (
    <Card className="glass-card">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Database className="w-5 h-5 text-violet-500" />
          Decay Data & Statistics
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Statistics Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <div className="flex flex-col items-center p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
            <Atom className="w-4 h-4 text-emerald-500 mb-1" />
            <span className="text-xs text-muted-foreground">Remaining</span>
            <span className="text-lg font-bold text-emerald-500 font-mono">{activeCount}</span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-lg bg-rose-500/10 border border-rose-500/20">
            <Radio className="w-4 h-4 text-rose-500 mb-1" />
            <span className="text-xs text-muted-foreground">Decayed</span>
            <span className="text-lg font-bold text-rose-500 font-mono">{totalDecayed}</span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <Timer className="w-4 h-4 text-amber-500 mb-1" />
            <span className="text-xs text-muted-foreground">Half-life (T½)</span>
            <span className="text-lg font-bold text-amber-500 font-mono">
              {measuredHalfLife !== null ? measuredHalfLife.toFixed(1) : '—'}
            </span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
            <TrendingDown className="w-4 h-4 text-cyan-500 mb-1" />
            <span className="text-xs text-muted-foreground">Decay Constant (λ)</span>
            <span className="text-lg font-bold text-cyan-500 font-mono">{decayProbability.toFixed(4)}</span>
          </div>
        </div>

        {/* Theoretical vs Measured */}
        {stats && (
          <div className="flex gap-2 mb-4 flex-wrap">
            <Badge variant="outline" className="text-xs">
              Theoretical T½: {halfLife === Infinity ? '∞' : halfLife.toFixed(2)} steps
            </Badge>
            <Badge variant="outline" className="text-xs">
              Measured T½: {measuredHalfLife !== null ? measuredHalfLife.toFixed(2) : '—'} steps
            </Badge>
            <Badge variant="outline" className="text-xs">
              Max Activity: {stats.maxActivity}
            </Badge>
            <Badge variant="outline" className="text-xs">
              Avg Activity: {stats.avgActivity}
            </Badge>
            <Badge variant="outline" className="text-xs">
              Progress: {stats.percentDecayed}% decayed
            </Badge>
          </div>
        )}

        {/* Data Table */}
        <ScrollArea className="h-64 rounded-md border border-border/50">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-20 text-xs">Step</TableHead>
                <TableHead className="text-xs">Decaying (Activity)</TableHead>
                <TableHead className="text-xs">Remaining (N)</TableHead>
                <TableHead className="text-xs">N/N₀</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {/* Initial row */}
              <TableRow>
                <TableCell className="font-mono text-xs">0</TableCell>
                <TableCell className="font-mono text-xs">0</TableCell>
                <TableCell className="font-mono text-xs font-bold">{numParticles}</TableCell>
                <TableCell className="font-mono text-xs">1.000</TableCell>
              </TableRow>
              {history.map((h) => (
                <TableRow key={h.step}>
                  <TableCell className="font-mono text-xs">{h.step}</TableCell>
                  <TableCell className="font-mono text-xs">
                    <span className={h.activity > 0 ? 'text-rose-500' : ''}>
                      {h.activity}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono text-xs font-bold">{h.remaining}</TableCell>
                  <TableCell className="font-mono text-xs">
                    {(h.remaining / numParticles).toFixed(3)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
