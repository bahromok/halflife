'use client';

import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDecayStore } from '@/lib/decay-store';

export function ParticleGrid() {
  const particles = useDecayStore(s => s.particles);
  const currentStep = useDecayStore(s => s.currentStep);

  const { activeCount, decayedCount, gridCols, particleSize } = useMemo(() => {
    const active = particles.filter(p => p.active).length;
    const decayed = particles.length - active;
    const n = particles.length;
    
    let cols: number;
    let size: number;
    
    if (n <= 100) {
      cols = 10;
      size = 20;
    } else if (n <= 400) {
      cols = 20;
      size = 14;
    } else if (n <= 1000) {
      cols = 25;
      size = 10;
    } else if (n <= 2500) {
      cols = 50;
      size = 7;
    } else if (n <= 5000) {
      cols = 70;
      size = 5;
    } else {
      cols = 100;
      size = 4;
    }
    
    return { activeCount: active, decayedCount: decayed, gridCols: cols, particleSize: size };
  }, [particles]);

  const justDecayed = useMemo(() => {
    if (currentStep === 0) return new Set<number>();
    return new Set(
      particles.filter(p => p.decayStep === currentStep).map(p => p.id)
    );
  }, [particles, currentStep]);

  return (
    <div className="relative w-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-sm bg-emerald-400" style={{ boxShadow: '0 0 8px rgba(52,211,153,0.5)' }} />
            <span className="text-xs text-muted-foreground">Active ({activeCount})</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-sm bg-red-500/60" />
            <span className="text-xs text-muted-foreground">Decayed ({decayedCount})</span>
          </div>
        </div>
        <span className="text-xs text-muted-foreground">
          Total: {particles.length} | Step: {currentStep}
        </span>
      </div>
      
      <div 
        className="relative rounded-lg border border-border/50 bg-black/5 dark:bg-white/5 overflow-hidden p-2"
        style={{ minHeight: '120px' }}
      >
        <div
          className="flex flex-wrap gap-[2px] justify-center items-center mx-auto"
          style={{ maxWidth: `${gridCols * (particleSize + 2)}px` }}
        >
          {particles.map((particle) => {
            const isJustDecayed = justDecayed.has(particle.id);
            
            if (particle.active) {
              return (
                <motion.div
                  key={particle.id}
                  layout
                  initial={{ scale: 0.8, opacity: 0.7 }}
                  animate={{ 
                    scale: 1,
                    opacity: 1,
                  }}
                  transition={{
                    layout: { duration: 0.3 },
                  }}
                  className="rounded-sm bg-emerald-400 dark:bg-emerald-500"
                  style={{
                    width: particleSize,
                    height: particleSize,
                    boxShadow: '0 0 4px rgba(52,211,153,0.3)',
                  }}
                />
              );
            }
            
            return (
              <motion.div
                key={particle.id}
                layout
                initial={isJustDecayed ? { 
                  scale: 1.5, 
                  opacity: 1,
                } : { scale: 1, opacity: 0.25 }}
                animate={{ 
                  scale: 1, 
                  opacity: 0.25,
                }}
                transition={{ duration: isJustDecayed ? 0.6 : 0.3 }}
                className="rounded-sm"
                style={{
                  width: particleSize,
                  height: particleSize,
                  backgroundColor: isJustDecayed ? '#f97316' : 'rgba(239,68,68,0.4)',
                  boxShadow: isJustDecayed ? '0 0 12px rgba(249,115,22,0.8)' : 'none',
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
