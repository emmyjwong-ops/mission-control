'use client';

import { useState } from 'react';

const TEAM = {
  founders: [
    { name: 'Emmy', role: 'Founder & CEO', emoji: '👩‍🔬', desc: 'Översättning, medtech, SwedenInvestment' },
    { name: 'Daniel', role: 'Founder & Visionär', emoji: '👨‍💼', desc: 'Fastigheter, entreprenad, strategi' },
  ],
  agents: [
    { name: 'Kräftis', role: 'VD / CEO', emoji: '🦀', desc: 'Dirigent, minne, exekvering' },
    { name: 'Krabban', role: 'CFO', emoji: '🦀', desc: 'Bokföring, VAT, fakturor' },
    { name: 'Bläckis', role: 'CMO', emoji: '🐙', desc: 'Marknadsföring, leads, ads' },
    { name: 'Vågen', role: 'COO', emoji: '🌊', desc: 'Drift, deadlines, dashboard' },
    { name: 'Gäddan', role: 'CTO', emoji: '🐟', desc: 'Bygga, koda, tekniska lösningar' },
    { name: 'Klippan', role: 'Legal', emoji: '🪨', desc: 'Avtal, juridik, regulatoriskt' },
    { name: 'Fyren', role: 'CISO', emoji: '🗼', desc: 'Säkerhet, audits, tokens' },
    { name: 'Musslan', role: 'Research', emoji: '🐚', desc: 'Djupanalys, marknadsstudier' },
    { name: 'Måsen', role: 'Scout', emoji: '🪿', desc: 'Trendsignal, morgonbriefing' },
  ],
};

export default function TeamPage() {
  const [flipped, setFlipped] = useState<string | null>(null);

  return (
    <div className="p-6">
      <h1 className="mb-2 text-2xl font-semibold text-[var(--text-primary)]">
        Team & Besättning
      </h1>
      <p className="mb-8 text-sm text-[var(--text-tertiary)]">
        Emmy och Daniel bygger och styr. Kräftis och C-rollerna exekverar.
      </p>

      {/* Founders */}
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--accent-brand-text)]">
        🏆 Founders
      </h2>
      <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {TEAM.founders.map((f) => (
          <div
            key={f.name}
            className="rounded-xl border border-[var(--accent-brand-border)] bg-[var(--accent-brand-subtle)] p-5 transition-all hover:shadow-lg"
          >
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-card text-xl ring-1 ring-[var(--accent-brand-border)]">
                {f.emoji}
              </div>
              <div>
                <p className="text-base font-semibold text-[var(--text-primary)]">{f.name}</p>
                <p className="text-xs font-medium text-[var(--accent-brand-text)]">{f.role}</p>
              </div>
            </div>
            <p className="text-sm text-[var(--text-tertiary)]">{f.desc}</p>
          </div>
        ))}
      </div>

      {/* C-rollerna */}
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--accent-brand-text)]">
        🤖 Besättningen (AI-agenter)
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
        {TEAM.agents.map((a) => (
          <div
            key={a.name}
            className="rounded-xl border border-[var(--border-default)] bg-card p-4 transition-all hover:border-[var(--accent-brand-border)] hover:shadow-md"
          >
            <div className="mb-2 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent-brand-subtle)] text-base ring-1 ring-[var(--accent-brand-border)]">
                {a.emoji}
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{a.name}</p>
                <p className="text-xs text-[var(--accent-brand-text)]">{a.role}</p>
              </div>
            </div>
            <p className="text-xs text-[var(--text-tertiary)]">{a.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
