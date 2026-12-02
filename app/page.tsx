'use client';

import React, { useState, useMemo } from 'react';
import {
  INITIAL_ROADMAP_PHASES,
  INITIAL_BUSINESS_PROCESS_RULES,
  RoadmapPhase,
  RoadmapDeliverable,
  BusinessProcessRule,
  calculateRoadmapMetrics,
  cycleDeliverableStatus,
  addDeliverableToPhase,
} from '@/lib/multilingual-roadmap-engine';
import RoadmapArchitectureSection from '@/components/RoadmapArchitectureSection';
import CodeSwitchSandboxSection, {
  ExecutedResolutionLog,
} from '@/components/CodeSwitchSandboxSection';
import ProcessMappingMatrixSection from '@/components/ProcessMappingMatrixSection';

type ActiveWorkspaceTab = 'roadmap' | 'sandbox' | 'matrix';

const INITIAL_EXECUTION_LOGS: ExecutedResolutionLog[] = [
  {
    id: 'EXEC-1039',
    timestamp: '09:41:18 AM',
    intentCode: 'LOGISTICS_DELIVERY_RESCHEDULE',
    sopWorkflowId: 'SOP-LOG-204 · OMS_DELIVERY_REROUTE_V3',
    matrixLanguage: 'Hindi (HI)',
    codeSwitchIndex: 48,
    approvalActor: 'Frontline Operator (One-Tap)',
    responseDelivered:
      'Ji bilkul! Aapka order #IND-4829 kal subah 10:00 AM ko office reception pe drop kar denge.',
    noiseDb: 85,
  },
  {
    id: 'EXEC-1040',
    timestamp: '09:44:02 AM',
    intentCode: 'RETAIL_DEFECT_INSTANT_EXCHANGE',
    sopWorkflowId: 'SOP-RET-118 · POS_INSTANT_REPLACEMENT_V2',
    matrixLanguage: 'Spanish (ES)',
    codeSwitchIndex: 44,
    approvalActor: 'Frontline Operator (One-Tap)',
    responseDelivered:
      'He registrado el cracked glass jar de su orden #ORD-9921 y autoricé un instant exchange.',
    noiseDb: 76,
  },
];

export function WorkspaceShell({
  initialTab = 'roadmap',
}: {
  initialTab?: ActiveWorkspaceTab;
}) {
  const [activeTab, setActiveTab] = useState<ActiveWorkspaceTab>(initialTab);
  const [phases, setPhases] = useState<RoadmapPhase[]>(INITIAL_ROADMAP_PHASES);
  const [rules, setRules] = useState<BusinessProcessRule[]>(INITIAL_BUSINESS_PROCESS_RULES);
  const [executionLogs, setExecutionLogs] =
    useState<ExecutedResolutionLog[]>(INITIAL_EXECUTION_LOGS);

  const metrics = useMemo(() => calculateRoadmapMetrics(phases), [phases]);

  const handleToggleDeliverable = (deliverableId: string) => {
    setPhases((prev) => cycleDeliverableStatus(prev, deliverableId));
  };

  const handleAddDeliverable = (
    phaseId: string,
    deliverable: Omit<RoadmapDeliverable, 'id'>
  ) => {
    setPhases((prev) => addDeliverableToPhase(prev, phaseId, deliverable));
  };

  const handleAddBusinessProcessRule = (newRule: BusinessProcessRule) => {
    setRules((prev) => [newRule, ...prev]);
  };

  const handleRecordExecution = (newLog: ExecutedResolutionLog) => {
    setExecutionLogs((prev) => [newLog, ...prev]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="flex items-center justify-between gap-8 px-6 py-4 bg-white border-b border-slate-200 sticky top-0 z-30">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('roadmap');
          }}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          style={{ fontFamily: 'var(--font-display), sans-serif' }}
        >
          VoxBridge Frontline
        </a>

        {/* Zone 2: 4 concise single-line text navigation links */}
        <nav
          aria-label="Primary Workspace Navigation"
          className="flex items-center gap-6 text-sm font-medium text-slate-600 overflow-x-auto"
        >
          <a
            href="#roadmap"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('roadmap');
            }}
            className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 ${
              activeTab === 'roadmap'
                ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-blue-600'
                : ''
            }`}
          >
            Architecture Roadmap
          </a>
          <a
            href="#sandbox"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('sandbox');
            }}
            className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 ${
              activeTab === 'sandbox'
                ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-blue-600'
                : ''
            }`}
          >
            Code-Switch Sandbox
          </a>
          <a
            href="#matrix"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('matrix');
            }}
            className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 ${
              activeTab === 'matrix'
                ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-blue-600'
                : ''
            }`}
          >
            Process Mapping Matrix
          </a>
          <a
            href="#all-views"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('roadmap');
              const el = document.getElementById('live-sandbox-anchor');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1"
          >
            Full Blueprint
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab(activeTab === 'sandbox' ? 'roadmap' : 'sandbox')}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            {activeTab === 'sandbox' ? 'View 4-Phase Roadmap' : 'Launch Intent Studio'}
          </button>
        </div>
      </header>

      {/* Main Content Container (1440px Desktop Presence) */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {activeTab === 'roadmap' && (
          <>
            <RoadmapArchitectureSection
              phases={phases}
              metrics={metrics}
              onToggleDeliverable={handleToggleDeliverable}
              onAddDeliverable={handleAddDeliverable}
              onJumpToSandbox={() => setActiveTab('sandbox')}
            />
            <div id="live-sandbox-anchor" className="pt-4 border-t border-slate-200">
              <CodeSwitchSandboxSection
                rules={rules}
                executionLogs={executionLogs}
                onRecordExecution={handleRecordExecution}
              />
            </div>
            <div className="pt-4 border-t border-slate-200">
              <ProcessMappingMatrixSection
                rules={rules}
                onAddBusinessProcessRule={handleAddBusinessProcessRule}
              />
            </div>
          </>
        )}

        {activeTab === 'sandbox' && (
          <CodeSwitchSandboxSection
            rules={rules}
            executionLogs={executionLogs}
            onRecordExecution={handleRecordExecution}
          />
        )}

        {activeTab === 'matrix' && (
          <ProcessMappingMatrixSection
            rules={rules}
            onAddBusinessProcessRule={handleAddBusinessProcessRule}
          />
        )}
      </main>

      {/* Quiet Editorial Footer (No telemetry tickers) */}
      <footer className="bg-white border-t border-slate-200 py-6 px-6">
        <div className="max-w-[1380px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            VoxBridge Frontline · Multilingual Code-Switching Intent Recognition & Business Process
            Orchestration
          </p>
          <p>
            Designed for Tier-2 & Tier-3 Frontline Operations · Human-in-the-Loop Guardrails Active
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function HomePage() {
  return <WorkspaceShell initialTab="roadmap" />;
}

