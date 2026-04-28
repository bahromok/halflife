'use client';

import React from 'react';
import { useDecayStore } from '@/lib/decay-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { GitCompare, Trash2 } from 'lucide-react';

export function ComparisonPanel() {
  const simulations = useDecayStore(s => s.simulations);
  const clearSimulations = useDecayStore(s => s.clearSimulations);

  if (simulations.length === 0) {
    return (
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-purple-500" />
            Comparison Runs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            Save completed simulation runs to compare them side by side.
            Run a simulation and click &quot;Save Run&quot; to add it here.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-purple-500" />
            Comparison Runs ({simulations.length})
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={clearSimulations}>
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="max-h-40">
          <div className="space-y-2">
            {simulations.map((sim) => (
              <div
                key={sim.id}
                className="flex items-center gap-2 p-2 rounded-md bg-muted/50 border border-border/30"
              >
                <div
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: sim.color }}
                />
                <span className="text-xs flex-1 truncate">{sim.label}</span>
                <Badge variant="outline" className="text-[10px] px-1.5">
                  {sim.history.length} steps
                </Badge>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
