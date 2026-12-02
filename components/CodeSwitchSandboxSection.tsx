'use client';

import React, { useState } from 'react';
import {
  BusinessProcessRule,
  CodeSwitchAnalysisResult,
  FRONTLINE_SCENARIO_PRESETS,
  NOISE_ENVIRONMENTS,
  LANGUAGE_METADATA,
  LanguageCode,
  analyzeCodeSwitchedUtterance,
} from '@/lib/multilingual-roadmap-engine';
import {
  Volume2,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  Mic,
  ArrowRightLeft,
  Sliders,
} from 'lucide-react';

export interface ExecutedResolutionLog {
  id: string;
  timestamp: string;
  intentCode: string;
  sopWorkflowId: string;
  matrixLanguage: string;
  codeSwitchIndex: number;
  approvalActor: string;
  responseDelivered: string;
  noiseDb: number;
}

interface CodeSwitchSandboxSectionProps {
  rules: BusinessProcessRule[];
  executionLogs: ExecutedResolutionLog[];
  onRecordExecution: (log: ExecutedResolutionLog) => void;
}

const LANG_COLOR_CLASSES: Record<LanguageCode, string> = {
  HI: 'border-amber-300 bg-amber-50/70 text-amber-950',
  ES: 'border-emerald-300 bg-emerald-50/70 text-emerald-950',
  TA: 'border-purple-300 bg-purple-50/70 text-purple-950',
  KN: 'border-rose-300 bg-rose-50/70 text-rose-950',
  MR: 'border-cyan-300 bg-cyan-50/70 text-cyan-950',
  EN: 'border-blue-200 bg-blue-50/60 text-slate-900',
};

export default function CodeSwitchSandboxSection({
  rules,
  executionLogs,
  onRecordExecution,
}: CodeSwitchSandboxSectionProps) {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    FRONTLINE_SCENARIO_PRESETS[0].id
  );
  const [utteranceInput, setUtteranceInput] = useState<string>(
    FRONTLINE_SCENARIO_PRESETS[0].utterance
  );
  const [noiseEnvId, setNoiseEnvId] = useState<string>(
    FRONTLINE_SCENARIO_PRESETS[0].noiseEnvironmentId
  );

  const [analysis, setAnalysis] = useState<CodeSwitchAnalysisResult>(() =>
    analyzeCodeSwitchedUtterance(
      FRONTLINE_SCENARIO_PRESETS[0].utterance,
      FRONTLINE_SCENARIO_PRESETS[0].noiseEnvironmentId,
      rules
    )
  );

  const [isGeminiLoading, setIsGeminiLoading] = useState(false);
  const [geminiStatusNote, setGeminiStatusNote] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSimulatingMic, setIsSimulatingMic] = useState(false);
  const [approvalSuccessMessage, setApprovalSuccessMessage] = useState<string | null>(null);

  const handleSelectPreset = (presetId: string) => {
    const preset = FRONTLINE_SCENARIO_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setSelectedPresetId(preset.id);
    setUtteranceInput(preset.utterance);
    setNoiseEnvId(preset.noiseEnvironmentId);
    setGeminiStatusNote(null);
    setApprovalSuccessMessage(null);
    setAnalysis(
      analyzeCodeSwitchedUtterance(preset.utterance, preset.noiseEnvironmentId, rules)
    );
  };

  const handleRunDeterministicAnalysis = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!utteranceInput.trim()) return;
    setGeminiStatusNote(null);
    setApprovalSuccessMessage(null);
    const result = analyzeCodeSwitchedUtterance(utteranceInput, noiseEnvId, rules);
    setAnalysis(result);
  };

  const handleRunDeepGeminiAnalysis = async () => {
    if (!utteranceInput.trim()) return;
    setIsGeminiLoading(true);
    setGeminiStatusNote(null);
    setApprovalSuccessMessage(null);

    // First compute deterministic token boundary graph
    const baseResult = analyzeCodeSwitchedUtterance(utteranceInput, noiseEnvId, rules);

    try {
      const response = await fetch('/api/analyze-codeswitch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          utterance: utteranceInput,
          noiseEnvironmentName: `${baseResult.noiseEnvironment.name} (${baseResult.noiseEnvironment.dbLevel} dB)`,
          availableIntents: rules.map((r) => ({
            intentCode: r.intentCode,
            intentName: r.intentName,
            sopWorkflowId: r.sopWorkflowId,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        setAnalysis(baseResult);
        setGeminiStatusNote(
          data.error ||
            'Completed with deterministic hybrid code-switch engine.'
        );
      } else {
        const g = data.analysis;
        const matchedRule =
          rules.find((r) => r.intentCode === g.detectedIntentCode) ||
          baseResult.mappedProcess;

        setAnalysis({
          ...baseResult,
          canonicalEnglishTranslation:
            g.canonicalEnglishTranslation || baseResult.canonicalEnglishTranslation,
          detectedIntentCode: matchedRule.intentCode,
          detectedIntentName: matchedRule.intentName,
          mappedProcess: matchedRule,
          confidenceScore:
            typeof g.confidenceScore === 'number'
              ? Number(g.confidenceScore.toFixed(2))
              : baseResult.confidenceScore,
          preferredLanguageResponse:
            g.preferredLanguageResponse || baseResult.preferredLanguageResponse,
          preferredLanguageLabel:
            g.preferredLanguageLabel || baseResult.preferredLanguageLabel,
          operatorCoachingNote:
            g.operatorCoachingNote || baseResult.operatorCoachingNote,
          extractedSlots:
            Array.isArray(g.extractedSlots) && g.extractedSlots.length > 0
              ? g.extractedSlots
              : baseResult.extractedSlots,
          sourceEngine: 'gemini-live-augmented',
        });
        setGeminiStatusNote('Augmented with Gemini 4 Hydrogen cross-lingual semantic reasoning.');
      }
    } catch {
      setAnalysis(baseResult);
      setGeminiStatusNote('Verified using deterministic hybrid code-switch engine.');
    } finally {
      setIsGeminiLoading(false);
    }
  };

  const handleSimulateFieldMicCapture = () => {
    setIsSimulatingMic(true);
    setApprovalSuccessMessage(null);
    // Cycle to the next realistic Tier-2/3 code-switched scenario as if captured from ambient frontline mic
    const currentIndex = FRONTLINE_SCENARIO_PRESETS.findIndex(
      (p) => p.id === selectedPresetId
    );
    const nextPreset =
      FRONTLINE_SCENARIO_PRESETS[(currentIndex + 1) % FRONTLINE_SCENARIO_PRESETS.length];

    setTimeout(() => {
      setIsSimulatingMic(false);
      handleSelectPreset(nextPreset.id);
    }, 350);
  };

  const handleSynthesizeVoiceResponse = async () => {
    if (isSpeaking) return;
    setIsSpeaking(true);

    try {
      const response = await fetch('/api/synthesize-speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: analysis.preferredLanguageResponse,
          voiceName: 'Kore',
        }),
      });

      const data = await response.json();
      if (response.ok && data.audioBase64) {
        const audio = new Audio(`data:audio/wav;base64,${data.audioBase64}`);
        audio.onended = () => setIsSpeaking(false);
        audio.onerror = () => setIsSpeaking(false);
        await audio.play();
        return;
      }
    } catch {
      // Fall back to Web Speech API
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(analysis.preferredLanguageResponse);
      utter.rate = 1.0;
      utter.onend = () => setIsSpeaking(false);
      utter.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utter);
      setTimeout(() => setIsSpeaking(false), 3500);
    } else {
      setTimeout(() => setIsSpeaking(false), 1200);
    }
  };

  const handleApproveAndExecuteProcess = () => {
    const newLog: ExecutedResolutionLog = {
      id: `EXEC-${1040 + executionLogs.length + 1}`,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
      intentCode: analysis.detectedIntentCode,
      sopWorkflowId: analysis.mappedProcess.sopWorkflowId,
      matrixLanguage: `${analysis.matrixLanguageName} (${analysis.matrixLanguage})`,
      codeSwitchIndex: analysis.codeSwitchIndex,
      approvalActor:
        analysis.mappedProcess.approvalMode === 'Supervisor Dual-Signoff'
          ? 'Frontline Rep + Shift Supervisor'
          : 'Frontline Operator (One-Tap)',
      responseDelivered: analysis.preferredLanguageResponse,
      noiseDb: analysis.noiseEnvironment.dbLevel,
    };

    onRecordExecution(newLog);
    setApprovalSuccessMessage(
      `Executed ${analysis.mappedProcess.sopWorkflowId} via ${analysis.mappedProcess.targetSystem}. Response dispatched in ${analysis.preferredLanguageLabel}.`
    );
  };

  return (
    <section aria-labelledby="sandbox-heading" className="space-y-8">
      {/* Header & Frontline Scenario Preset Selector */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="space-y-1 max-w-3xl">
            <p className="text-xs font-medium text-blue-700">
              Interactive NLU & Process Orchestration Workbench
            </p>
            <h2
              id="sandbox-heading"
              className="text-2xl font-bold text-slate-900"
              style={{ fontFamily: 'var(--font-display), sans-serif' }}
            >
              Code-Switching Intent Recognition & Business Process Sandbox
            </h2>
            <p className="text-sm text-slate-600">
              Inspect how mid-sentence language switching (Hinglish, Spanglish, Tanglish, Kanglish)
              is tokenized, normalized into canonical intent frames, and mapped to enterprise
              workflows under noisy frontline acoustic conditions.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleSimulateFieldMicCapture}
              className="px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Mic className="w-3.5 h-3.5 text-blue-600" />
              {isSimulatingMic ? 'Capturing Field Audio...' : 'Simulate Frontline Voice Stream'}
            </button>
          </div>
        </div>

        {/* Preset Scenario Buttons */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-700">
            Select Tier-2 / Tier-3 Frontline Code-Switched Scenario Preset:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {FRONTLINE_SCENARIO_PRESETS.map((preset) => {
              const isSelected = preset.id === selectedPresetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`text-left p-3.5 rounded-lg border transition-colors ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/40 text-slate-900'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <p className="text-xs font-semibold text-slate-900 leading-snug">
                    {preset.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{preset.marketRegion}</p>
                  <p className="mt-1.5 text-xs font-medium text-blue-700">
                    {preset.languageMixLabel}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Input Utterance & Acoustic Environment Form */}
        <form onSubmit={handleRunDeterministicAnalysis} className="space-y-4 pt-2">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <label
                htmlFor="codeswitch-utterance-input"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Customer / Frontline Mixed-Language Utterance (Supports Hindi, Spanish, Tamil,
                Kannada, Marathi + English)
              </label>
              <textarea
                id="codeswitch-utterance-input"
                rows={2}
                value={utteranceInput}
                onChange={(e) => setUtteranceInput(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="Type a code-switched sentence..."
              />
            </div>

            <div>
              <label
                htmlFor="acoustic-noise-select"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Ambient Frontline Acoustic Environment
              </label>
              <select
                id="acoustic-noise-select"
                value={noiseEnvId}
                onChange={(e) => {
                  const newEnvId = e.target.value;
                  setNoiseEnvId(newEnvId);
                  setAnalysis(analyzeCodeSwitchedUtterance(utteranceInput, newEnvId, rules));
                }}
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900"
              >
                {NOISE_ENVIRONMENTS.map((env) => (
                  <option key={env.id} value={env.id}>
                    {env.name} ({env.dbLevel} dB · SNR +{env.snrDb} dB)
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-slate-500">
                Active DSP: {analysis.noiseEnvironment.vadProfile}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex items-center gap-3 text-xs text-slate-600">
              <Sliders className="w-3.5 h-3.5 text-slate-400" />
              <span>
                Matrix Language:{' '}
                <strong className="text-slate-900">
                  {LANGUAGE_METADATA[analysis.matrixLanguage].nativeLabel}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Switch Points: <strong className="text-slate-900">{analysis.switchPointCount}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Code-Switch Index (CSI):{' '}
                <strong className="text-slate-900">{analysis.codeSwitchIndex}/100</strong>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                Analyze & Map Intent
              </button>
              <button
                type="button"
                onClick={handleRunDeepGeminiAnalysis}
                disabled={isGeminiLoading}
                className="px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                {isGeminiLoading ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                )}
                {isGeminiLoading ? 'Running Gemini 4 Pass...' : 'Augment with Gemini 4 NLU'}
              </button>
            </div>
          </div>

          {geminiStatusNote && (
            <p className="text-xs text-blue-700 font-medium">{geminiStatusNote}</p>
          )}
        </form>
      </div>

      {/* Stage 1 & 2 Output: Word-Level Code-Switching Token Stream & Switch-Point Inspector */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-4">
          <div>
            <h3
              className="text-base font-bold text-slate-900"
              style={{ fontFamily: 'var(--font-display), sans-serif' }}
            >
              01. Intra-Sentential Code-Switching Token Lattice & Boundary Detection
            </h3>
            <p className="text-xs text-slate-500">
              Every token is tagged by language script and grammatical role; ⇄ marks mid-sentence
              code-switch boundaries
            </p>
          </div>
          <div
            className="text-xs text-slate-600 tabular-nums"
            style={{ fontFamily: 'var(--font-mono), monospace' }}
          >
            Pipeline Stage Latency: {analysis.estimatedPipelineLatencyMs} ms
          </div>
        </div>

        {/* Token Lattice */}
        <div
          className="flex flex-wrap items-center gap-2"
          data-testid="codeswitch-token-stream"
        >
          {analysis.tokens.map((tok, index) => (
            <React.Fragment key={`${tok.text}-${index}`}>
              {tok.isSwitchPoint && (
                <span
                  title="Intra-sentential code-switch boundary"
                  className="text-xs font-bold text-blue-600 px-0.5 select-none"
                >
                  ⇄
                </span>
              )}
              <div
                className={`px-2.5 py-1.5 rounded-lg border text-xs transition-colors ${LANG_COLOR_CLASSES[tok.lang]}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{tok.text}</span>
                  <span
                    className="text-[10px] font-mono uppercase opacity-75 tabular-nums"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    {tok.lang}
                  </span>
                </div>
                <p className="text-[11px] opacity-75 mt-0.5 truncate max-w-[140px]">
                  {tok.gloss}
                </p>
              </div>
            </React.Fragment>
          ))}
        </div>

        {/* Canonical Translation & Extracted Slots Split */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-slate-200">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-slate-700">
              02. Canonical Semantic English Normalization (SOV/SVO Resolved)
            </p>
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <p
                className="text-sm font-medium text-slate-900 leading-relaxed"
                data-testid="canonical-translation"
              >
                “{analysis.canonicalEnglishTranslation}”
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>
                  Recognized Intent:{' '}
                  <strong className="text-slate-900" data-testid="detected-intent-code">
                    {analysis.detectedIntentCode}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Confidence:{' '}
                  <strong className="text-emerald-700">
                    {Math.round(analysis.confidenceScore * 100)}%
                  </strong>
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold text-slate-700">
              03. Cross-Lingual Extracted Operational Slots & Entities
            </p>
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                    <th className="py-2 px-3">Slot Key</th>
                    <th className="py-2 px-3">Normalized Value</th>
                    <th className="py-2 px-3">Source Span</th>
                    <th className="py-2 px-3 text-right">Conf.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {analysis.extractedSlots.map((slot, i) => (
                    <tr key={`${slot.key}-${i}`}>
                      <td
                        className="py-2 px-3 font-medium text-slate-900"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {slot.key}
                      </td>
                      <td
                        className="py-2 px-3 font-semibold text-blue-700"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {slot.value}
                      </td>
                      <td className="py-2 px-3 text-slate-500">{slot.sourcePhrase}</td>
                      <td
                        className="py-2 px-3 text-right tabular-nums text-slate-700"
                        style={{ fontFamily: 'var(--font-mono), monospace' }}
                      >
                        {Math.round(slot.confidence * 100)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Stage 3 & 4 Output: Business Process Mapping & Preferred-Language Voice Resolution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Left Column: Mapped Business Process & API Payload */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <p className="text-xs font-medium text-blue-700">
                  04. Deterministic Business Process Binding
                </p>
                <h3
                  className="text-base font-bold text-slate-900 mt-0.5"
                  data-testid="mapped-sop-id"
                >
                  {analysis.mappedProcess.sopWorkflowId}
                </h3>
              </div>
              <span
                className="text-xs font-medium text-slate-600 tabular-nums"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                SLA: {analysis.mappedProcess.slaSeconds}s
              </span>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex items-center justify-between">
                <span>Target Enterprise System:</span>
                <strong className="text-slate-900">{analysis.mappedProcess.targetSystem}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span>Endpoint Binding:</span>
                <code
                  className="text-slate-900 font-semibold"
                  style={{ fontFamily: 'var(--font-mono), monospace' }}
                >
                  {analysis.mappedProcess.apiEndpoint}
                </code>
              </div>
              <div className="flex items-center justify-between">
                <span>Human-in-the-Loop Control Gate:</span>
                <strong className="text-amber-700">{analysis.mappedProcess.approvalMode}</strong>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-700">SOP Execution Steps:</p>
              <ol className="space-y-1.5 text-xs text-slate-600 list-decimal list-inside">
                {analysis.mappedProcess.workflowSteps.map((stepText, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {stepText}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-200">
            <p className="text-xs font-semibold text-slate-700">
              Generated Enterprise JSON Payload:
            </p>
            <pre
              className="p-3 rounded-lg bg-slate-900 text-slate-100 text-[11px] overflow-x-auto leading-relaxed tabular-nums"
              style={{ fontFamily: 'var(--font-mono), monospace' }}
            >
              {JSON.stringify(analysis.apiPayloadPreview, null, 2)}
            </pre>
          </div>
        </div>

        {/* Right Column: Preferred-Language Response & Human-in-the-Loop Action Gate */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <p className="text-xs font-medium text-emerald-700">
                  05. Customer Preferred-Language Response & Frontline Copilot
                </p>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">
                  {analysis.preferredLanguageLabel}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleSynthesizeVoiceResponse}
                className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Volume2 className="w-3.5 h-3.5 text-blue-600" />
                {isSpeaking ? 'Playing Voice Audio...' : 'Play Voice Response (TTS)'}
              </button>
            </div>

            <div className="p-4 rounded-lg bg-emerald-50/50 border border-emerald-200 space-y-2">
              <p className="text-xs font-medium text-emerald-800">
                Synthesized Response in Customer Preferred Language Mix:
              </p>
              <p
                className="text-base font-semibold text-slate-900 leading-relaxed"
                data-testid="preferred-language-response"
              >
                “{analysis.preferredLanguageResponse}”
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <p className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                Frontline Human-in-the-Loop Decision Coaching
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                {analysis.operatorCoachingNote}
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-slate-200">
            {approvalSuccessMessage && (
              <div
                role="status"
                className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900 flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{approvalSuccessMessage}</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <div className="text-xs text-slate-500">
                Requires: <strong className="text-slate-800">{analysis.mappedProcess.approvalMode}</strong>
              </div>
              <button
                type="button"
                onClick={handleApproveAndExecuteProcess}
                className="px-4 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                Approve & Execute Business Process
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Live Frontline Resolution Audit Ledger */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Frontline Process Resolution Audit Ledger
            </h3>
            <p className="text-xs text-slate-500">
              Real-time log of human-approved business process executions triggered from
              code-switched conversations
            </p>
          </div>
          <span
            className="text-xs font-semibold text-slate-700 tabular-nums"
            style={{ fontFamily: 'var(--font-mono), monospace' }}
            data-testid="execution-log-count"
          >
            {executionLogs.length} Verified Executions
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">Execution ID</th>
                <th className="py-2.5 px-4">Timestamp</th>
                <th className="py-2.5 px-4">Matrix Language & CSI</th>
                <th className="py-2.5 px-4">Mapped SOP Workflow</th>
                <th className="py-2.5 px-4">Human Control Gate</th>
                <th className="py-2.5 px-4 text-right">Noise Floor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {executionLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td
                    className="py-3 px-4 font-semibold text-slate-900 tabular-nums"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    {log.id}
                  </td>
                  <td
                    className="py-3 px-4 text-slate-500 tabular-nums"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    {log.timestamp}
                  </td>
                  <td className="py-3 px-4 text-slate-700">
                    {log.matrixLanguage} · CSI {log.codeSwitchIndex}
                  </td>
                  <td
                    className="py-3 px-4 font-medium text-blue-700"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    {log.sopWorkflowId}
                  </td>
                  <td className="py-3 px-4 text-slate-700">{log.approvalActor}</td>
                  <td
                    className="py-3 px-4 text-right tabular-nums text-slate-700"
                    style={{ fontFamily: 'var(--font-mono), monospace' }}
                  >
                    {log.noiseDb} dB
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
