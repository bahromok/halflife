'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDecayStore } from '@/lib/decay-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { BookOpen, Atom, TrendingDown, Timer, Zap, Lightbulb } from 'lucide-react';

export function ExplainMode() {
  const explainMode = useDecayStore(s => s.explainMode);
  const setExplainMode = useDecayStore(s => s.setExplainMode);

  return (
    <Card className="glass-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-sky-500" />
            Explain Mode
          </CardTitle>
          <div className="flex items-center gap-2">
            <Label className="text-sm">Enable</Label>
            <Switch checked={explainMode} onCheckedChange={setExplainMode} />
          </div>
        </div>
      </CardHeader>
      <AnimatePresence>
        {explainMode && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <CardContent className="space-y-4">
              <ExplainCard
                icon={<Atom className="w-5 h-5 text-emerald-500" />}
                title="What is Radioactive Decay?"
                content="Radioactive decay is a random process at the level of single atoms. It is impossible to predict when a particular atom will decay, but for a large number of identical atoms, the decay rate is statistically predictable. Each nucleus has a fixed probability of decaying per unit time."
              />
              <ExplainCard
                icon={<Timer className="w-5 h-5 text-amber-500" />}
                title="What is Half-Life?"
                content="The half-life (T½) is the time required for half of the radioactive nuclei present to decay. After one half-life, N₀/2 nuclei remain. After two half-lives, N₀/4 remain. The relationship is: T½ = ln(2) / λ ≈ 0.693 / λ, where λ is the decay constant (probability per time step)."
              />
              <ExplainCard
                icon={<TrendingDown className="w-5 h-5 text-cyan-500" />}
                title="Why is the Graph Exponential?"
                content="The number of remaining nuclei follows N(t) = N₀ · e^(-λt) because the rate of decay (dN/dt = -λN) is proportional to the current number of nuclei. This creates an exponential decrease. The more nuclei you have, the faster they decay — as nuclei are lost, the rate slows down."
              />
              <ExplainCard
                icon={<Zap className="w-5 h-5 text-rose-500" />}
                title="Dice Analogy"
                content='In "Dice Mode," each nucleus has a 1/6 chance of decaying each step — just like rolling a 6 on a die. This makes the probability tangible and intuitive. The theoretical half-life in dice mode is T½ = ln(2) / (1/6) ≈ 4.16 steps.'
              />
              <ExplainCard
                icon={<Lightbulb className="w-5 h-5 text-yellow-500" />}
                title="Experimental vs Theoretical"
                content="The simulation shows statistical fluctuations around the theoretical curve. With more nuclei, the experimental curve converges closer to the theoretical prediction (Law of Large Numbers). With fewer nuclei, the randomness is more visible — this is real physics! Theoretical curves are shown as dashed lines."
              />
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

function ExplainCard({ icon, title, content }: { icon: React.ReactNode; title: string; content: string }) {
  return (
    <motion.div
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="flex gap-3 p-3 rounded-lg bg-muted/50 border border-border/30"
    >
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div>
        <h4 className="font-semibold text-sm mb-1">{title}</h4>
        <p className="text-xs text-muted-foreground leading-relaxed">{content}</p>
      </div>
    </motion.div>
  );
}
