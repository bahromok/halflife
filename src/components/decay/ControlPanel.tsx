'use client';

import React from 'react';
import { useDecayStore } from '@/lib/decay-store';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import {
  Play,
  Pause,
  RotateCcw,
  StepForward,
  Shuffle,
  Dice5,
  Download,
  Save,
  Trash2,
  Zap,
} from 'lucide-react';

export function ControlPanel() {
  const { toast } = useToast();
  const numParticles = useDecayStore(s => s.numParticles);
  const decayProbability = useDecayStore(s => s.decayProbability);
  const diceMode = useDecayStore(s => s.diceMode);
  const isRunning = useDecayStore(s => s.isRunning);
  const showTheoretical = useDecayStore(s => s.showTheoretical);
  const speed = useDecayStore(s => s.speed);
  const currentStep = useDecayStore(s => s.currentStep);
  const history = useDecayStore(s => s.history);
  const particles = useDecayStore(s => s.particles);
  const simulations = useDecayStore(s => s.simulations);

  const setNumParticles = useDecayStore(s => s.setNumParticles);
  const setDecayProbability = useDecayStore(s => s.setDecayProbability);
  const setDiceMode = useDecayStore(s => s.setDiceMode);
  const setShowTheoretical = useDecayStore(s => s.setShowTheoretical);
  const setSpeed = useDecayStore(s => s.setSpeed);
  const initSimulation = useDecayStore(s => s.initSimulation);
  const stepSimulation = useDecayStore(s => s.stepSimulation);
  const toggleRunning = useDecayStore(s => s.toggleRunning);
  const pauseSimulation = useDecayStore(s => s.pauseSimulation);
  const resetSimulation = useDecayStore(s => s.resetSimulation);
  const randomize = useDecayStore(s => s.randomize);
  const saveCurrentRun = useDecayStore(s => s.saveCurrentRun);
  const clearSimulations = useDecayStore(s => s.clearSimulations);
  const exportCSV = useDecayStore(s => s.exportCSV);

  const activeCount = particles.filter(p => p.active).length;
  const allDecayed = activeCount === 0 && currentStep > 0;

  const handleSaveRun = () => {
    saveCurrentRun();
    toast({
      title: 'Run Saved',
      description: `Simulation run saved for comparison.`,
    });
  };

  const handleExportCSV = () => {
    const csv = exportCSV();
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `decay-simulation-N${numParticles}-p${decayProbability.toFixed(3)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({
      title: 'CSV Exported',
      description: 'Data has been downloaded as CSV file.',
    });
  };

  return (
    <Card className="glass-card">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-500" />
          Simulation Controls
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Number of Particles */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Initial Nuclei (N₀)</Label>
            <span className="text-sm font-mono text-emerald-500 font-bold">{numParticles.toLocaleString()}</span>
          </div>
          <Slider
            value={[numParticles]}
            min={10}
            max={10000}
            step={10}
            onValueChange={([v]) => {
              setNumParticles(v);
              if (currentStep === 0) initSimulation();
            }}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>10</span>
            <span>10,000</span>
          </div>
        </div>

        {/* Decay Probability */}
        <div className={`space-y-2 ${diceMode ? 'opacity-60' : ''}`}>
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">
              Decay Probability (p)
              {diceMode && (
                <span className="text-xs text-muted-foreground ml-2">(Locked by Dice Mode)</span>
              )}
            </Label>
            <span className="text-sm font-mono text-amber-500 font-bold">
              {decayProbability.toFixed(4)} ({(decayProbability * 100).toFixed(1)}%)
            </span>
          </div>
          <Slider
            value={[decayProbability * 1000]}
            min={1}
            max={500}
            step={1}
            onValueChange={([v]) => {
              if (!diceMode) {
                setDecayProbability(v / 1000);
              }
            }}
            disabled={diceMode}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>0.1%</span>
            <span>50%</span>
          </div>
        </div>

        {/* Speed Control */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Auto-run Speed</Label>
            <span className="text-sm font-mono text-muted-foreground">{speed}ms/step</span>
          </div>
          <Slider
            value={[speed]}
            min={50}
            max={2000}
            step={50}
            onValueChange={([v]) => setSpeed(v)}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Fast (50ms)</span>
            <span>Slow (2s)</span>
          </div>
        </div>

        {/* Toggles */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Dice5 className="w-4 h-4 text-muted-foreground" />
              <Label className="text-sm">Dice Mode (p = 1/6)</Label>
            </div>
            <Switch checked={diceMode} onCheckedChange={setDiceMode} />
          </div>
          <div className="flex items-center justify-between">
            <Label className="text-sm">Show Theoretical Curve</Label>
            <Switch checked={showTheoretical} onCheckedChange={setShowTheoretical} />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-3 gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={stepSimulation}
            disabled={isRunning || allDecayed}
            className="flex items-center gap-1.5"
          >
            <StepForward className="w-4 h-4" />
            Step
          </Button>
          <Button
            variant={isRunning ? 'destructive' : 'default'}
            size="sm"
            onClick={toggleRunning}
            disabled={allDecayed}
            className="flex items-center gap-1.5"
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isRunning ? 'Pause' : 'Run'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={resetSimulation}
            className="flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={randomize}
            className="flex items-center gap-1.5"
          >
            <Shuffle className="w-4 h-4" />
            Randomize
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleSaveRun}
            disabled={history.length === 0}
            className="flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            Save Run
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            disabled={history.length === 0}
            className="flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={clearSimulations}
            disabled={simulations.length === 0}
            className="flex items-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" />
            Clear Runs
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
