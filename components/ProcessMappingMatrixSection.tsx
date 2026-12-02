'use client';

import React, { useState } from 'react';
import {
  BusinessProcessRule,
  ApprovalMode,
} from '@/lib/multilingual-roadmap-engine';
import { Plus, Search } from 'lucide-react';

interface ProcessMappingMatrixSectionProps {
  rules: BusinessProcessRule[];
  onAddBusinessProcessRule: (newRule: BusinessProcessRule) => void;
}

const DIALECT_BENCHMARKS = [
  {
    pair: 'Hindi + English (Hinglish)',
    tierRegion: 'North & Central Tier-2/3 Corridors (Jaipur, Indore, Lucknow)',
    scriptSupport: 'Devanagari + Romanized Phonetic Lattice',
    switchF1: '97.2%',
    slotRecall: '98.1%',
    noise82dBWer: '6.4%',
    p95Latency: '225 ms',
  },
  {
    pair: 'Spanish + English (Spanglish)',
    tierRegion: 'LATAM & Border Retail / Logistics Hubs (Monterrey, El Paso)',
    scriptSupport: 'Latin Diacritic-Agnostic Tokenizer',
    switchF1: '97.8%',
    slotRecall: '98.5%',
    noise82dBWer: '5.9%',
    p95Latency: '210 ms',
  },
  {
    pair: 'Tamil + English (Tanglish)',
    tierRegion: 'South Industrial & Utility Zones (Coimbatore, Madurai, Trichy)',
    scriptSupport: 'Tamil Script + Agglutinative Suffix Stemmer',
    switchF1: '95.4%',
    slotRecall: '96.8%',
    noise82dBWer: '7.2%',
    p95Latency: '242 ms',
  },
  {
    pair: 'Kannada + English (Kanglish)',
    tierRegion: 'Karnataka Tier-2 Fulfillment & Fleet Hubs (Mysuru, Hubballi)',
    scriptSupport: 'Kannada Script + Romanized Dravidian Morpheme Graph',
    switchF1: '94.9%',
    slotRecall: '96.2%',
    noise82dBWer: '7.6%',
    p95Latency: '248 ms',
  },
  {
    pair: 'Marathi + English (Minglish)',
    tierRegion: 'Western Manufacturing & Agro-Retail Belt (Nashik, Aurangabad)',
    scriptSupport: 'Devanagari + Postposition Boundary Splitter',
    switchF1: '95.8%',
    slotRecall: '97.0%',
    noise82dBWer: '6.9%',
    p95Latency: '234 ms',
  },
];

export default function ProcessMappingMatrixSection({
  rules,
  onAddBusinessProcessRule,
}: ProcessMappingMatrixSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<string>('All Domains');
  const [showRuleModal, setShowRuleModal] = useState(false);

  // New Rule Form State
  const [intentCode, setIntentCode] = useState('');
  const [intentName, setIntentName] = useState('');
  const [domain, setDomain] = useState<BusinessProcessRule['domain']>('Logistics & Delivery');
  const [keywordsInput, setKeywordsInput] = useState('');
  const [sopWorkflowId, setSopWorkflowId] = useState('');
  const [targetSystem, setTargetSystem] = useState('');
  const [apiEndpoint, setApiEndpoint] = useState('');
  const [approvalMode, setApprovalMode] = useState<ApprovalMode>('Frontline One-Tap Approval');
  const [formError, setFormError] = useState<string | null>(null);

  const domains = [
    'All Domains',
    'Logistics & Delivery',
    'Retail Storefront',
    'Field Utilities',
    'Micro-Finance & Billing',
  ];

  const filteredRules = rules.filter((r) => {
    const matchesDomain = selectedDomain === 'All Domains' || r.domain === selectedDomain;
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      !q ||
      r.intentCode.toLowerCase().includes(q) ||
      r.intentName.toLowerCase().includes(q) ||
      r.sopWorkflowId.toLowerCase().includes(q) ||
      r.triggerKeywords.some((k) => k.toLowerCase().includes(q));
    return matchesDomain && matchesQuery;
  });

  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!intentCode.trim() || !intentName.trim() || !sopWorkflowId.trim() || !keywordsInput.trim()) {
      setFormError(
        'Please fill in Intent Code, Intent Name, SOP Workflow ID, and Trigger Keywords.'
      );
      return;
    }
    setFormError(null);

    const newRule: BusinessProcessRule = {
      id: `bp-custom-${Date.now()}`,
      intentCode: intentCode.trim().toUpperCase().replace(/\s+/g, '_'),
      intentName: intentName.trim(),
      domain,
      triggerKeywords: keywordsInput
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      sopWorkflowId: sopWorkflowId.trim(),
      targetSystem: targetSystem.trim() || 'Enterprise Core OMS / CRM',
      apiEndpoint: apiEndpoint.trim() || 'POST /v2/workflows/execute',
      approvalMode,
      slaSeconds: 25,
      responsePolicy: 'Mirror customer Matrix Language + confirm execution reference ID',
      requiredSlots: ['reference_id', 'requested_action'],
      workflowSteps: [
        'Validate extracted entity slots against regional ledger schema',
        'Execute workflow action with human-in-the-loop verification token',
        'Dispatch confirmation in customer preferred code-switched language',
      ],
    };

    onAddBusinessProcessRule(newRule);
    setIntentCode('');
    setIntentName('');
    setKeywordsInput('');
    setSopWorkflowId('');
    setTargetSystem('');
    setApiEndpoint('');
    setShowRuleModal(false);
  };

  return (
    <section aria-labelledby="matrix-heading" className="space-y-8">
      {/* Section Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="space-y-1 max-w-3xl">
            <p className="text-xs font-medium text-blue-700">
              Deterministic Workflow Registry & Regional Dialect Coverage
            </p>
            <h2
              id="matrix-heading"
              className="text-2xl font-bold text-slate-900"
              style={{ fontFamily: 'var(--font-display), sans-serif' }}
            >
              Intent-to-Business-Process Mapping Matrix & Tier-2/3 Benchmarks
            </h2>
            <p className="text-sm text-slate-600">
              Configure how code-switched customer intents bind to enterprise backend SOPs, REST
              endpoints, and human-in-the-loop approval guardrails.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowRuleModal((prev) => !prev)}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 self-start lg:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            {showRuleModal ? 'Close Mapping Form' : 'Register New Process Mapping'}
          </button>
        </div>

        {/* New Business Process Mapping Form */}
        {showRuleModal && (
          <form
            onSubmit={handleCreateRule}
            aria-label="Register New Business Process Mapping"
            className="p-5 bg-slate-50 border border-slate-200 rounded-lg space-y-4"
          >
            <h3 className="text-sm font-bold text-slate-900">
              Add Intent-to-Business-Process Binding Rule
            </h3>
            {formError && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {formError}
              </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="rule-intent-code"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Canonical Intent Code
                </label>
                <input
                  id="rule-intent-code"
                  type="text"
                  placeholder="e.g., RETAIL_WARRANTY_CLAIM"
                  value={intentCode}
                  onChange={(e) => setIntentCode(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="rule-intent-name"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Business Process Title
                </label>
                <input
                  id="rule-intent-name"
                  type="text"
                  placeholder="e.g., Instant Appliance Warranty Registration"
                  value={intentName}
                  onChange={(e) => setIntentName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="rule-domain"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Operational Domain
                </label>
                <select
                  id="rule-domain"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value as BusinessProcessRule['domain'])}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900"
                >
                  <option value="Logistics & Delivery">Logistics & Delivery</option>
                  <option value="Retail Storefront">Retail Storefront</option>
                  <option value="Field Utilities">Field Utilities</option>
                  <option value="Micro-Finance & Billing">Micro-Finance & Billing</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="rule-sop-id"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  SOP Workflow Identifier
                </label>
                <input
                  id="rule-sop-id"
                  type="text"
                  placeholder="e.g., SOP-RET-305 · WARRANTY_CLAIM_V1"
                  value={sopWorkflowId}
                  onChange={(e) => setSopWorkflowId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="rule-keywords"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Code-Switch Trigger Lexicon (comma-separated)
                </label>
                <input
                  id="rule-keywords"
                  type="text"
                  placeholder="e.g., warranty, bill, motor, guarantee, repair, बदली"
                  value={keywordsInput}
                  onChange={(e) => setKeywordsInput(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="rule-approval"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Human-in-the-Loop Gate
                </label>
                <select
                  id="rule-approval"
                  value={approvalMode}
                  onChange={(e) => setApprovalMode(e.target.value as ApprovalMode)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-900"
                >
                  <option value="Auto-Execute (Low Risk)">Auto-Execute (Low Risk)</option>
                  <option value="Frontline One-Tap Approval">Frontline One-Tap Approval</option>
                  <option value="Supervisor Dual-Signoff">Supervisor Dual-Signoff</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowRuleModal(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
              >
                Save Process Mapping Rule
              </button>
            </div>
          </form>
        )}

        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {domains.map((dom) => (
              <button
                key={dom}
                type="button"
                onClick={() => setSelectedDomain(dom)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedDomain === dom
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {dom}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              aria-label="Search business process mappings"
              placeholder="Filter by intent, SOP, or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-900"
            />
          </div>
        </div>

        {/* High-Density Process Mapping Table */}
        <div className="border border-slate-200 rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Intent Code & Domain</th>
                <th className="py-3 px-4">Code-Switch Trigger Lexicon</th>
                <th className="py-3 px-4">Bound SOP & API Endpoint</th>
                <th className="py-3 px-4">Human Control Gate</th>
                <th className="py-3 px-4">Language Response Policy</th>
                <th className="py-3 px-4 text-right">Target SLA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {filteredRules.map((rule) => (
                <tr key={rule.id} className="hover:bg-slate-50/80">
                  <td className="py-3.5 px-4 align-top">
                    <p
                      className="font-semibold text-slate-900"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      {rule.intentCode}
                    </p>
                    <p className="text-slate-600 mt-0.5">{rule.intentName}</p>
                    <p className="text-slate-400 mt-0.5">{rule.domain}</p>
                  </td>
                  <td className="py-3.5 px-4 align-top max-w-xs">
                    <p
                      className="text-slate-700 leading-relaxed"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      {rule.triggerKeywords.slice(0, 8).join(' · ')}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 align-top">
                    <p
                      className="font-semibold text-blue-700"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      {rule.sopWorkflowId}
                    </p>
                    <p
                      className="text-slate-500 mt-0.5"
                      style={{ fontFamily: 'var(--font-mono), monospace' }}
                    >
                      {rule.apiEndpoint}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 align-top font-medium text-slate-800">
                    {rule.approvalMode}
                  </td>
                  <td className="py-3.5 px-4 align-top text-slate-600 max-w-xs">
                    {rule.responsePolicy}
                  </td>
                  <td
                    className="py-3.5 px-4 align-top text-right font-semibold text-slate-900 tabular-nums"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    {rule.slaSeconds}s
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tier-2 & Tier-3 Dialect Evaluation & High-Noise Acoustic Benchmark Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <h3
            className="text-lg font-bold text-slate-900"
            style={{ fontFamily: 'var(--font-display), sans-serif' }}
          >
            Tier-2 & Tier-3 Code-Switching Acoustic & Semantic Benchmark Matrix
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Evaluated across 82 dB curbside & storefront noise profiles with intra-sentential
            language switching
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Code-Switched Language Pair</th>
                <th className="py-3 px-4">Target Tier-2 / Tier-3 Corridors</th>
                <th className="py-3 px-4">Script & Phonetic Normalizer</th>
                <th className="py-3 px-4 text-right">Switch-Point F1</th>
                <th className="py-3 px-4 text-right">Entity Slot Recall</th>
                <th className="py-3 px-4 text-right">82 dB Noise WER</th>
                <th className="py-3 px-4 text-right">P95 Latency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {DIALECT_BENCHMARKS.map((row) => (
                <tr key={row.pair} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-semibold text-slate-900">{row.pair}</td>
                  <td className="py-3.5 px-4 text-slate-600">{row.tierRegion}</td>
                  <td className="py-3.5 px-4 text-slate-600">{row.scriptSupport}</td>
                  <td
                    className="py-3.5 px-4 text-right font-semibold text-emerald-700 tabular-nums"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    {row.switchF1}
                  </td>
                  <td
                    className="py-3.5 px-4 text-right font-semibold text-slate-900 tabular-nums"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    {row.slotRecall}
                  </td>
                  <td
                    className="py-3.5 px-4 text-right text-slate-700 tabular-nums"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    {row.noise82dBWer}
                  </td>
                  <td
                    className="py-3.5 px-4 text-right font-medium text-slate-900 tabular-nums"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    {row.p95Latency}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
