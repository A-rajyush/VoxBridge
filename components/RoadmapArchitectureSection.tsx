'use client';

import React, { useState } from 'react';
import {
  RoadmapPhase,
  RoadmapLayer,
  DeliverableStatus,
  RoadmapDeliverable,
  RoadmapSummaryMetrics,
} from '@/lib/multilingual-roadmap-engine';
import { CheckCircle2, Clock, CircleDashed, Plus, ArrowRight, Layers } from 'lucide-react';

interface RoadmapArchitectureSectionProps {
  phases: RoadmapPhase[];
  metrics: RoadmapSummaryMetrics;
  onToggleDeliverable: (deliverableId: string) => void;
  onAddDeliverable: (phaseId: string, deliverable: Omit<RoadmapDeliverable, 'id'>) => void;
  onJumpToSandbox: () => void;
}

const LAYERS: Array<'All Layers' | RoadmapLayer> = [
  'All Layers',
  'Acoustic & ASR',
  'Code-Switching NLP',
  'Process Mapping',
  'Human-in-the-Loop & Voice',
];

const PIPELINE_STAGES = [
  {
    step: '01. Acoustic DSP & VAD',
    title: 'Noise-Robust Speech Isolation',
    spec: '75–88 dB storefront, traffic & cabin noise cancellation',
    latency: '35 ms',
    detail:
      'Directional beamforming strips horn transients and cross-talk while preserving regional phonetic boundaries.',
  },
  {
    step: '02. Code-Switch Tokenizer',
    title: 'Frame-Level LID & Switch Detector',
    spec: 'Intra-sentential Matrix vs. Embedded token tagging',
    latency: '42 ms',
    detail:
      'Identifies mid-sentence language shifts (Hinglish, Spanglish, Tanglish, Kanglish) and normalizes dual scripts.',
  },
  {
    step: '03. Semantic Intent Graph',
    title: 'Cross-Lingual SOV/SVO Normalizer',
    spec: 'Canonical English ontology + alphanumeric slot extraction',
    latency: '68 ms',
    detail:
      'Resolves mixed syntax where English nouns take regional postpositions and extracts Order IDs, amounts, and times.',
  },
  {
    step: '04. Process State Machine',
    title: 'Deterministic SOP & API Mapper',
    spec: 'ERP / OMS / SCADA schema binding + HITL guardrail',
    latency: '28 ms',
    detail:
      'Maps intent and extracted slots to concrete enterprise API payloads with risk-tiered human approval gates.',
  },
  {
    step: '05. Language-Mirrored Response',
    title: 'Preferred-Dialect Voice Synthesis',
    spec: 'Gemini 3.8 TTS matching customer code-switch ratio',
    latency: '75 ms',
    detail:
      'Replies in the customer’s exact preferred language blend while keeping the frontline operator in control.',
  },
];

export default function RoadmapArchitectureSection({
  phases,
  metrics,
  onToggleDeliverable,
  onAddDeliverable,
  onJumpToSandbox,
}: RoadmapArchitectureSectionProps) {
  const [selectedLayer, setSelectedLayer] = useState<'All Layers' | RoadmapLayer>('All Layers');
  const [selectedStatus, setSelectedStatus] = useState<'all' | DeliverableStatus>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  // New deliverable form state
  const [targetPhaseId, setTargetPhaseId] = useState<string>(phases[0]?.id || 'phase-1');
  const [title, setTitle] = useState('');
  const [layer, setLayer] = useState<RoadmapLayer>('Code-Switching NLP');
  const [metricTarget, setMetricTarget] = useState('');
  const [ownerTeam, setOwnerTeam] = useState('');
  const [architectureNote, setArchitectureNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handleCreateDeliverable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !metricTarget.trim() || !ownerTeam.trim()) {
      setFormError('Please provide a deliverable title, target metric, and owner team.');
      return;
    }
    setFormError(null);
    onAddDeliverable(targetPhaseId, {
      title: title.trim(),
      layer,
      status: 'planned',
      metricTarget: metricTarget.trim(),
      ownerTeam: ownerTeam.trim(),
      architectureNote:
        architectureNote.trim() ||
        'Custom multilingual code-switching & process mapping milestone deliverable.',
    });
    setTitle('');
    setMetricTarget('');
    setOwnerTeam('');
    setArchitectureNote('');
    setShowAddForm(false);
  };

  return (
    <section aria-labelledby="roadmap-heading" className="space-y-10">
      {/* Executive Architecture Header & Readiness Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-medium text-blue-700 tracking-wide">
              System Architecture & Execution Roadmap · Tier-2 & Tier-3 Multilingual Markets
            </p>
            <h1
              id="roadmap-heading"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
              style={{ fontFamily: 'var(--font-display), sans-serif', textWrap: 'balance' }}
            >
              Multilingual Code-Switching Intent Recognition & Business Process Mapping Roadmap
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              End-to-end engineering blueprint for decoding intra-sentential language switching in
              high-noise frontline environments (storefronts, streets, vehicles, call centers),
              mapping customer intent to deterministic enterprise workflows, and responding in the
              customer’s preferred language with human-in-the-loop control.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              {showAddForm ? 'Close Milestone Form' : 'Add Roadmap Milestone'}
            </button>
            <button
              type="button"
              onClick={onJumpToSandbox}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              Test Live Code-Switch Sandbox
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 4-Column Quantitative KPI Strip (Tabular Numerals) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
          <div>
            <p className="text-xs text-slate-500">Overall System Readiness</p>
            <p
              className="mt-1 text-2xl font-bold text-slate-900 tabular-nums"
              style={{ fontFamily: 'var(--font-mono), monospace' }}
              data-testid="overall-readiness-pct"
            >
              {metrics.overallReadinessPct}%
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              {metrics.completedDeliverables} completed · {metrics.inProgressDeliverables} active ·{' '}
              {metrics.plannedDeliverables} planned
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">End-to-End Voice-to-Action Latency Budget</p>
            <p
              className="mt-1 text-2xl font-bold text-slate-900 tabular-nums"
              style={{ fontFamily: 'var(--font-mono), monospace' }}
            >
              248 ms
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              ASR 35ms · LID 42ms · NLU 68ms · SOP 28ms · TTS 75ms
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Intra-Sentential Switch-Point F1</p>
            <p
              className="mt-1 text-2xl font-bold text-slate-900 tabular-nums"
              style={{ fontFamily: 'var(--font-mono), monospace' }}
            >
              96.1%
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Across Hinglish, Spanglish, Tanglish & Kanglish
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">High-Noise Frontline SNR Resilience</p>
            <p
              className="mt-1 text-2xl font-bold text-slate-900 tabular-nums"
              style={{ fontFamily: 'var(--font-mono), monospace' }}
            >
              75–88 dB
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Curbside traffic, storefronts & in-vehicle cabins
            </p>
          </div>
        </div>
      </div>

      {/* Optional Add Milestone Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateDeliverable}
          aria-label="Add Roadmap Milestone Deliverable"
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              Register New Roadmap Deliverable
            </h2>
            <span className="text-xs text-slate-500">
              Updates live architectural readiness & phase milestones
            </span>
          </div>

          {formError && (
            <p role="alert" className="text-xs font-medium text-red-600">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="milestone-phase"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Target Roadmap Phase
              </label>
              <select
                id="milestone-phase"
                value={targetPhaseId}
                onChange={(e) => setTargetPhaseId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900"
              >
                {phases.map((p) => (
                  <option key={p.id} value={p.id}>
                    Phase {p.phaseNumber}: {p.title.replace(/^Phase \d+:\s*/, '')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="milestone-layer"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Architectural Layer
              </label>
              <select
                id="milestone-layer"
                value={layer}
                onChange={(e) => setLayer(e.target.value as RoadmapLayer)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900"
              >
                <option value="Acoustic & ASR">Acoustic & ASR</option>
                <option value="Code-Switching NLP">Code-Switching NLP</option>
                <option value="Process Mapping">Process Mapping</option>
                <option value="Human-in-the-Loop & Voice">Human-in-the-Loop & Voice</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="milestone-owner"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Owner Engineering Team
              </label>
              <input
                id="milestone-owner"
                type="text"
                placeholder="e.g., Regional Speech NLU Team"
                value={ownerTeam}
                onChange={(e) => setOwnerTeam(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label
                htmlFor="milestone-title"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Deliverable Title
              </label>
              <input
                id="milestone-title"
                type="text"
                placeholder="e.g., Marathi-English (Minglish) Phonetic Slot Adapter for Agritech Kiosks"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="milestone-metric"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Acceptance Metric Target
              </label>
              <input
                id="milestone-metric"
                type="text"
                placeholder="e.g., 95.5% slot F1 at 80 dB"
                value={metricTarget}
                onChange={(e) => setMetricTarget(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="milestone-note"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Technical Implementation Note
            </label>
            <input
              id="milestone-note"
              type="text"
              placeholder="Explain how code-switching tokens map to canonical business processes..."
              value={architectureNote}
              onChange={(e) => setArchitectureNote(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              Save Deliverable to Roadmap
            </button>
          </div>
        </form>
      )}

      {/* 5-Stage Real-Time Pipeline Blueprint */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-4">
          <div>
            <h2
              className="text-lg font-bold text-slate-900"
              style={{ fontFamily: 'var(--font-display), sans-serif' }}
            >
              End-to-End Code-Switching Recognition & Process Execution Pipeline
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              5-stage streaming architecture transforming noisy mixed-language speech into verified
              enterprise transactions
            </p>
          </div>
          <p
            className="text-xs font-medium text-slate-600 tabular-nums"
            style={{ fontFamily: 'var(--font-mono), monospace' }}
          >
            Total P95 Budget: 248 ms · Human-in-the-Loop Gate Enabled
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {PIPELINE_STAGES.map((stage, idx) => (
            <div
              key={stage.step}
              className={
                idx > 0
                  ? 'pt-4 border-t border-slate-200 md:pt-0 md:border-t-0 md:border-l md:border-slate-200 md:pl-6'
                  : ''
              }
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-semibold text-blue-700 truncate">{stage.step}</span>
                <span
                  className="tabular-nums font-medium text-slate-700 whitespace-nowrap shrink-0"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  {stage.latency}
                </span>
              </div>
              <h3 className="mt-2 text-sm font-semibold text-slate-900">{stage.title}</h3>
              <p className="mt-1 text-xs font-medium text-slate-700">{stage.spec}</p>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed">{stage.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Filter Toolbar for the 4-Phase Roadmap */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {LAYERS.map((layerOption) => (
            <button
              key={layerOption}
              type="button"
              onClick={() => setSelectedLayer(layerOption)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedLayer === layerOption
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {layerOption}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
          {(['all', 'completed', 'in_progress', 'planned'] as const).map((statusOption) => {
            const labelMap = {
              all: 'All Statuses',
              completed: 'Completed',
              in_progress: 'In Progress',
              planned: 'Planned',
            };
            return (
              <button
                key={statusOption}
                type="button"
                onClick={() => setSelectedStatus(statusOption)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedStatus === statusOption
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {labelMap[statusOption]}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4-Phase Roadmap Timeline & Deliverable Matrix (No nested cards within cards) */}
      <div className="space-y-6">
        {phases.map((phase) => {
          const filteredDeliverables = phase.deliverables.filter((d) => {
            const matchesLayer = selectedLayer === 'All Layers' || d.layer === selectedLayer;
            const matchesStatus = selectedStatus === 'all' || d.status === selectedStatus;
            return matchesLayer && matchesStatus;
          });

          const completedInPhase = phase.deliverables.filter(
            (d) => d.status === 'completed'
          ).length;
          const phasePct =
            phase.deliverables.length > 0
              ? Math.round((completedInPhase / phase.deliverables.length) * 100)
              : 0;

          return (
            <div
              key={phase.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden"
            >
              {/* Phase Header */}
              <div className="p-6 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1 max-w-3xl">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-blue-700">{phase.timeframe}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      Target Latency: {phase.targetLatencyMs} ms
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      Target F1 Accuracy: {phase.targetAccuracyPct}%
                    </span>
                  </div>
                  <h3
                    className="text-lg font-bold text-slate-900"
                    style={{ fontFamily: 'var(--font-display), sans-serif' }}
                  >
                    {phase.title}
                  </h3>
                  <p className="text-sm text-slate-600">{phase.objective}</p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Phase Completion</p>
                    <p
                      className="text-sm font-bold text-slate-900 tabular-nums"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      {completedInPhase} / {phase.deliverables.length} ({phasePct}%)
                    </p>
                  </div>
                  <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 transition-transform origin-left"
                      style={{ transform: `scaleX(${phasePct / 100})` }}
                    />
                  </div>
                </div>
              </div>

              {/* Deliverable Rows */}
              {filteredDeliverables.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  No deliverables in {phase.title} match the active layer/status filter.
                </div>
              ) : (
                <div className="divide-y divide-slate-200">
                  {filteredDeliverables.map((del) => {
                    const statusLabel =
                      del.status === 'completed'
                        ? 'Completed'
                        : del.status === 'in_progress'
                          ? 'In Progress'
                          : 'Planned';

                    const statusColor =
                      del.status === 'completed'
                        ? 'text-emerald-700'
                        : del.status === 'in_progress'
                          ? 'text-amber-700'
                          : 'text-slate-500';

                    return (
                      <div
                        key={del.id}
                        className="p-5 hover:bg-slate-50/80 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5 max-w-3xl">
                          {/* Unboxed metadata with typographic separators (Zero-Pill Discipline) */}
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-medium text-slate-700 flex items-center gap-1">
                              <Layers className="w-3.5 h-3.5 text-slate-400" />
                              {del.layer}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{del.ownerTeam}</span>
                            <span aria-hidden="true">·</span>
                            <span
                              className="font-medium text-slate-800 tabular-nums"
                              style={{ fontFamily: 'var(--font-mono), monospace' }}
                            >
                              Target: {del.metricTarget}
                            </span>
                          </div>

                          <h4 className="text-sm font-semibold text-slate-900">{del.title}</h4>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {del.architectureNote}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <button
                            type="button"
                            onClick={() => onToggleDeliverable(del.id)}
                            aria-label={`Cycle status for ${del.title} (currently ${statusLabel})`}
                            className="px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg bg-white hover:bg-slate-100 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                          >
                            {del.status === 'completed' && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            )}
                            {del.status === 'in_progress' && (
                              <Clock className="w-3.5 h-3.5 text-amber-600" />
                            )}
                            {del.status === 'planned' && (
                              <CircleDashed className="w-3.5 h-3.5 text-slate-400" />
                            )}
                            <span className={statusColor}>{statusLabel}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
