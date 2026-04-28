'use client';

import React, { useEffect, useRef } from 'react';
import { useDecayStore } from '@/lib/decay-store';
import { ParticleGrid } from '@/components/decay/ParticleGrid';
import { ControlPanel } from '@/components/decay/ControlPanel';
import { DecayGraphs } from '@/components/decay/DecayGraphs';
import { DataTable } from '@/components/decay/DataTable';
import { ExplainMode } from '@/components/decay/ExplainMode';
import { ComparisonPanel } from '@/components/decay/ComparisonPanel';
import { Button } from '@/components/ui/button';
import { useTheme } from 'next-themes';
import { motion } from 'framer-motion';
import { Sun, Moon, Atom, CircleDot } from 'lucide-react';

export default function Home() {
  const isRunning = useDecayStore(s => s.isRunning);
  const speed = useDecayStore(s => s.speed);
  const stepSimulation = useDecayStore(s => s.stepSimulation);
  const initSimulation = useDecayStore(s => s.initSimulation);
  const numParticles = useDecayStore(s => s.numParticles);
  const currentStep = useDecayStore(s => s.currentStep);
  const particles = useDecayStore(s => s.particles);
  const { theme, setTheme } = useTheme();

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-run simulation
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        stepSimulation();
      }, speed);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, speed, stepSimulation]);

  // Initialize simulation on mount
  useEffect(() => {
    initSimulation();
  }, []);

  // Re-initialize when numParticles changes (only if not running and at step 0)
  useEffect(() => {
    if (currentStep === 0) {
      initSimulation();
    }
  }, [numParticles]);

  // Check if all particles have decayed
  const activeCount = particles.filter(p => p.active).length;
  const allDecayed = activeCount === 0 && currentStep > 0;

  // Stop running if all decayed
  useEffect(() => {
    if (allDecayed) {
      useDecayStore.getState().pauseSimulation();
    }
  }, [allDecayed]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 backdrop-blur-xl bg-background/80">
        <div className="max-w-[1600px] mx-auto px-4 py-3 flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="relative">
              <CircleDot className="w-8 h-8 text-emerald-500" />
              <motion.div
                className="absolute inset-0"
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              >
                <div className="w-8 h-8 rounded-full border-2 border-dashed border-emerald-500/30" />
              </motion.div>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-emerald-500 via-cyan-500 to-amber-500 bg-clip-text text-transparent">
                Yarim yemirilish modeli
              </h1>
              <p className="text-xs text-muted-foreground">
                Probabilistic Radioactive Decay & Half-Life Visualization
              </p>
            </div>
          </motion.div>

          <div className="flex items-center gap-3">
            {allDecayed && (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-xs text-amber-500 font-semibold px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20"
              >
                All nuclei decayed!
              </motion.div>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="h-9 w-9"
            >
              <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
          </div>
        </div>
        {/* Navbar */}
        <nav className="border-t border-border/30">
          <div className="max-w-[1600px] mx-auto px-4 py-2">
            <span className="text-sm font-medium text-muted-foreground">9-03 Murzohamidov Bahromjon</span>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1600px] mx-auto w-full px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Sidebar - Controls */}
          <div className="lg:col-span-3 space-y-4">
            <ControlPanel />
            <ComparisonPanel />
            <ExplainMode />
          </div>

          {/* Main Area */}
          <div className="lg:col-span-9 space-y-6">
            {/* Particle Visualization */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="glass-card rounded-xl border border-border/50 p-4">
                <ParticleGrid />
              </div>
            </motion.div>

            {/* Graphs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <DecayGraphs />
            </motion.div>

            {/* Data Table */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <DataTable />
            </motion.div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-border/50 bg-muted/30">
        <div className="max-w-[1600px] mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Atom className="w-3.5 h-3.5" />
            <span>Nuclear Decay Simulator — Probabilistic Radioactive Decay Model</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span>N(t) = N₀ · e^(-λt)</span>
            <span>•</span>
            <span>T½ = ln(2) / λ</span>
            <span>•</span>
            <span>Built with Next.js & React</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
