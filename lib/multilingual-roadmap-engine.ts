export type LanguageCode = 'EN' | 'HI' | 'ES' | 'TA' | 'KN' | 'MR';

export type RoadmapLayer =
  | 'Acoustic & ASR'
  | 'Code-Switching NLP'
  | 'Process Mapping'
  | 'Human-in-the-Loop & Voice';

export type DeliverableStatus = 'completed' | 'in_progress' | 'planned';

export interface RoadmapDeliverable {
  id: string;
  title: string;
  layer: RoadmapLayer;
  status: DeliverableStatus;
  metricTarget: string;
  ownerTeam: string;
  architectureNote: string;
}

export interface RoadmapPhase {
  id: string;
  phaseNumber: string;
  title: string;
  timeframe: string;
  objective: string;
  targetLatencyMs: number;
  targetAccuracyPct: number;
  deliverables: RoadmapDeliverable[];
}

export interface TokenSegment {
  text: string;
  cleanToken: string;
  lang: LanguageCode;
  langName: string;
  isSwitchPoint: boolean;
  gloss: string;
  partOfSpeech: 'entity' | 'intent_verb' | 'modifier' | 'connector' | 'general';
}

export interface ExtractedSlot {
  key: string;
  value: string;
  sourcePhrase: string;
  confidence: number;
}

export type ApprovalMode =
  | 'Auto-Execute (Low Risk)'
  | 'Frontline One-Tap Approval'
  | 'Supervisor Dual-Signoff';

export interface BusinessProcessRule {
  id: string;
  intentCode: string;
  intentName: string;
  domain: 'Logistics & Delivery' | 'Retail Storefront' | 'Field Utilities' | 'Micro-Finance & Billing';
  triggerKeywords: string[];
  sopWorkflowId: string;
  targetSystem: string;
  apiEndpoint: string;
  approvalMode: ApprovalMode;
  slaSeconds: number;
  responsePolicy: string;
  requiredSlots: string[];
  workflowSteps: string[];
}

export interface NoiseEnvironment {
  id: string;
  name: string;
  setting: string;
  dbLevel: number;
  snrDb: number;
  vadProfile: string;
  expectedConfidencePenalty: number;
}

export interface CodeSwitchAnalysisResult {
  rawUtterance: string;
  matrixLanguage: LanguageCode;
  matrixLanguageName: string;
  embeddedLanguages: LanguageCode[];
  languageDistribution: Record<LanguageCode, number>;
  codeSwitchIndex: number; // 0 to 100 indicating switching density
  switchPointCount: number;
  tokens: TokenSegment[];
  canonicalEnglishTranslation: string;
  detectedIntentCode: string;
  detectedIntentName: string;
  confidenceScore: number;
  extractedSlots: ExtractedSlot[];
  mappedProcess: BusinessProcessRule;
  apiPayloadPreview: Record<string, string | number | boolean>;
  preferredLanguageResponse: string;
  preferredLanguageLabel: string;
  operatorCoachingNote: string;
  noiseEnvironment: NoiseEnvironment;
  estimatedPipelineLatencyMs: number;
  sourceEngine: 'deterministic-hybrid' | 'gemini-live-augmented';
}

export interface FrontlineScenarioPreset {
  id: string;
  title: string;
  marketRegion: string;
  personaRole: string;
  noiseEnvironmentId: string;
  languageMixLabel: string;
  utterance: string;
  expectedIntentCode: string;
}

export const LANGUAGE_METADATA: Record<
  LanguageCode,
  { name: string; nativeLabel: string; region: string }
> = {
  EN: { name: 'English', nativeLabel: 'English', region: 'Global / Pan-Market' },
  HI: { name: 'Hindi', nativeLabel: 'हिन्दी (Hinglish)', region: 'North & Central Tier-2/3' },
  ES: { name: 'Spanish', nativeLabel: 'Español (Spanglish)', region: 'LATAM & US Frontline' },
  TA: { name: 'Tamil', nativeLabel: 'தமிழ் (Tanglish)', region: 'South Tier-2/3 Corridors' },
  KN: { name: 'Kannada', nativeLabel: 'ಕನ್ನಡ (Kanglish)', region: 'Karnataka Logistics Hubs' },
  MR: { name: 'Marathi', nativeLabel: 'मराठी (Minglish)', region: 'Western Industrial Belt' },
};

export const NOISE_ENVIRONMENTS: NoiseEnvironment[] = [
  {
    id: 'storefront',
    name: 'Crowded Retail Storefront',
    setting: 'Tier-2 electronics & apparel counter with background chatter',
    dbLevel: 76,
    snrDb: 11,
    vadProfile: 'Near-Field Adaptive Beamforming v2',
    expectedConfidencePenalty: 0.02,
  },
  {
    id: 'street_delivery',
    name: 'Busy Street & Traffic Curbside',
    setting: 'Two-wheeler delivery rider on arterial bazaar road with horns',
    dbLevel: 85,
    snrDb: 6,
    vadProfile: 'Transient Horn & Engine Suppression DSP',
    expectedConfidencePenalty: 0.05,
  },
  {
    id: 'in_vehicle',
    name: 'In-Vehicle Cab & Fleet Cabin',
    setting: 'Logistics van / regional transit operator hands-free speaker',
    dbLevel: 81,
    snrDb: 8,
    vadProfile: 'Cabin Echo & Road Rumble Cancellation',
    expectedConfidencePenalty: 0.03,
  },
  {
    id: 'call_center',
    name: 'High-Density Regional Call Center',
    setting: 'Multi-agent floor with overlapping regional floor conversations',
    dbLevel: 68,
    snrDb: 16,
    vadProfile: 'Cross-Talk directional Headset Gate',
    expectedConfidencePenalty: 0.01,
  },
];

export const INITIAL_ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: 'phase-1',
    phaseNumber: '01',
    title: 'Phase 1: Noise-Robust Acoustic Front-End & Code-Switch Tokenizer',
    timeframe: 'Q1 · Weeks 1–8',
    objective:
      'Isolate primary customer speech in 75–88 dB frontline environments and detect intra-sentential language switch boundaries at sub-word granularity.',
    targetLatencyMs: 110,
    targetAccuracyPct: 94.2,
    deliverables: [
      {
        id: 'del-101',
        title: 'Multi-Microphone Spectral Noise Suppression (75–88 dB Bazaar & Vehicle Profiles)',
        layer: 'Acoustic & ASR',
        status: 'completed',
        metricTarget: '+9.4 dB SNR gain in traffic',
        ownerTeam: 'Edge Audio DSP Team',
        architectureNote:
          'On-device RNNoise + Conformer front-end stripping vehicle horn harmonics without clipping code-switched fricatives.',
      },
      {
        id: 'del-102',
        title: 'Frame-Level Language Identification (LID) & Switch-Point Boundary Detector',
        layer: 'Code-Switching NLP',
        status: 'completed',
        metricTarget: '96.1% switch boundary F1',
        ownerTeam: 'Multilingual Speech Lab',
        architectureNote:
          'Sliding 40ms phonetic window classifies Matrix vs. Embedded language tokens across Hindi, Tamil, Kannada, Spanish, and English.',
      },
      {
        id: 'del-103',
        title: 'Unified Dual-Script & Romanized Transliteration Normalizer',
        layer: 'Code-Switching NLP',
        status: 'completed',
        metricTarget: '<18ms normalization latency',
        ownerTeam: 'Core NLP Platform',
        architectureNote:
          'Maps phonetic Romanized tokens (e.g., "kal", "pannunga", "mañana") and native scripts into a canonical phoneme-grapheme lattice.',
      },
    ],
  },
  {
    id: 'phase-2',
    phaseNumber: '02',
    title: 'Phase 2: Cross-Lingual Semantic Intent Graph & Mixed-Syntax Slot Extraction',
    timeframe: 'Q2 · Weeks 9–16',
    objective:
      'Translate code-switched utterances into a canonical semantic frame while preserving domain entities across mixed grammatical word orders (SOV + SVO).',
    targetLatencyMs: 185,
    targetAccuracyPct: 95.8,
    deliverables: [
      {
        id: 'del-201',
        title: 'SOV-to-SVO Code-Switch Dependency Parser & Canonical Semantic Translator',
        layer: 'Code-Switching NLP',
        status: 'completed',
        metricTarget: '95.4% semantic equivalence',
        ownerTeam: 'Semantic Graph Team',
        architectureNote:
          'Resolves mixed grammar where English nouns are inflected with regional postpositions ("order ko cancel kar do", "refund pannunga").',
      },
      {
        id: 'del-202',
        title: 'Cross-Lingual Domain Entity & Alphanumeric Slot Extractor',
        layer: 'Code-Switching NLP',
        status: 'in_progress',
        metricTarget: '97.5% entity slot recall',
        ownerTeam: 'Applied NLU Guild',
        architectureNote:
          'Extracts Order IDs, SKU codes, rupee/peso amounts, and spoken regional dates ("kal subah", "próximo martes", "naalai").',
      },
      {
        id: 'del-203',
        title: 'Mid-Sentence Self-Correction & Regional Honorific Disfluency Filter',
        layer: 'Acoustic & ASR',
        status: 'in_progress',
        metricTarget: '38% reduction in false slots',
        ownerTeam: 'Conversational Resilience',
        architectureNote:
          'Handles natural frontline speech repairs ("nahi wait, Wednesday nahi Thursday ko") and vocatives ("bhaiya", "anna", "jefe").',
      },
    ],
  },
  {
    id: 'phase-3',
    phaseNumber: '03',
    title: 'Phase 3: Deterministic Business Process Mapper & Human-in-the-Loop Guardrails',
    timeframe: 'Q3 · Weeks 17–24',
    objective:
      'Bind recognized intents and extracted slots to executable enterprise workflows (OMS, ERP, Field Dispatch, Billing) with confidence-tiered human control.',
    targetLatencyMs: 240,
    targetAccuracyPct: 98.1,
    deliverables: [
      {
        id: 'del-301',
        title: 'Deterministic Intent-to-SOP State Machine & Schema Validator',
        layer: 'Process Mapping',
        status: 'completed',
        metricTarget: '100% schema-valid API payloads',
        ownerTeam: 'Workflow Orchestration',
        architectureNote:
          'Maps canonical intent frames to versioned enterprise SOP workflows with strict JSON schema validation before execution.',
      },
      {
        id: 'del-302',
        title: 'Risk-Tiered Human-in-the-Loop (HITL) Approval Gate for Frontline Staff',
        layer: 'Human-in-the-Loop & Voice',
        status: 'in_progress',
        metricTarget: '<2.5s agent verification time',
        ownerTeam: 'Frontline Experience',
        architectureNote:
          'Auto-executes read-only lookups; requires one-tap frontline rep confirmation for refunds, reroutes, and billing waivers.',
      },
      {
        id: 'del-303',
        title: 'Missing-Slot Clarification Generator in Customer Preferred Dialect',
        layer: 'Process Mapping',
        status: 'planned',
        metricTarget: '89% single-turn slot recovery',
        ownerTeam: 'Dialogue Policy Team',
        architectureNote:
          'Automatically prompts the customer in their active code-switch ratio when a required business process parameter is missing.',
      },
    ],
  },
  {
    id: 'phase-4',
    phaseNumber: '04',
    title: 'Phase 4: Adaptive Language-Mirroring Voice Synthesis & Tier-2/3 Edge Scale',
    timeframe: 'Q4 · Weeks 25–36',
    objective:
      'Deliver natural, code-switch-aware voice responses in the customer’s preferred language blend while operating reliably across low-bandwidth regional hubs.',
    targetLatencyMs: 310,
    targetAccuracyPct: 97.4,
    deliverables: [
      {
        id: 'del-401',
        title: 'Dynamic Code-Switch Ratio Mirroring & Natural Prosody TTS Engine',
        layer: 'Human-in-the-Loop & Voice',
        status: 'in_progress',
        metricTarget: '4.6 / 5.0 native MOS score',
        ownerTeam: 'Voice Synthesis Team',
        architectureNote:
          'Matches the customer’s Matrix Language (e.g., 65% Hindi / 35% English technical nouns) so responses never sound stiff or overly formal.',
      },
      {
        id: 'del-402',
        title: 'Low-Bandwidth Hybrid Edge-Cloud Fallback for Tier-3 Field Operations',
        layer: 'Acoustic & ASR',
        status: 'planned',
        metricTarget: '99.4% uptime on 3G/4G corridors',
        ownerTeam: 'Edge Infrastructure',
        architectureNote:
          'Caches quantized top-30 frontline intents locally in the mobile/kiosk client when cellular packet loss exceeds 12%.',
      },
      {
        id: 'del-403',
        title: 'Continuous Frontline Override Telemetry & Dialect Active Learning Loop',
        layer: 'Human-in-the-Loop & Voice',
        status: 'planned',
        metricTarget: 'Weekly dialect adapter refresh',
        ownerTeam: 'MLOps & Quality Assurance',
        architectureNote:
          'Captures frontline rep edits to slot values or translations and fine-tunes regional dialect adapters without PII retention.',
      },
    ],
  },
];

export const INITIAL_BUSINESS_PROCESS_RULES: BusinessProcessRule[] = [
  {
    id: 'bp-logistics-reroute',
    intentCode: 'LOGISTICS_DELIVERY_RESCHEDULE',
    intentName: 'Delivery Window Reschedule & Hub Reroute',
    domain: 'Logistics & Delivery',
    triggerKeywords: [
      'delivery',
      'parcel',
      'order',
      'kal',
      'subah',
      'sham',
      'reschedule',
      'shift',
      'address',
      'bhej',
      'gate',
      'office',
      'naalai',
      'mañana',
    ],
    sopWorkflowId: 'SOP-LOG-204 · OMS_DELIVERY_REROUTE_V3',
    targetSystem: 'Regional Logistics OMS & Rider Dispatch',
    apiEndpoint: 'POST /v3/oms/shipments/{order_id}/reschedule',
    approvalMode: 'Frontline One-Tap Approval',
    slaSeconds: 15,
    responsePolicy: 'Mirror customer Matrix Language + confirm new delivery slot & SMS receipt',
    requiredSlots: ['order_id', 'target_time_window', 'delivery_point'],
    workflowSteps: [
      'Verify shipment status in Regional Hub OMS (ensure parcel is not already handed over)',
      'Update preferred delivery slot and drop-off instruction in Rider Dispatch Queue',
      'Trigger localized WhatsApp / SMS confirmation in customer preferred language',
    ],
  },
  {
    id: 'bp-retail-return',
    intentCode: 'RETAIL_DEFECT_INSTANT_EXCHANGE',
    intentName: 'Damaged Item Instant Storefront Exchange & Refund',
    domain: 'Retail Storefront',
    triggerKeywords: [
      'damaged',
      'broken',
      'defective',
      'refund',
      'exchange',
      'return',
      'cambio',
      'dañado',
      'pantalla',
      'toota',
      'kharab',
      'replace',
      'pannunga',
      'box',
    ],
    sopWorkflowId: 'SOP-RET-118 · POS_INSTANT_REPLACEMENT_V2',
    targetSystem: 'Storefront POS & Inventory Ledger',
    apiEndpoint: 'POST /v2/pos/returns/instant-exchange',
    approvalMode: 'Frontline One-Tap Approval',
    slaSeconds: 30,
    responsePolicy: 'Empathetic apology in customer language + immediate replacement voucher code',
    requiredSlots: ['order_id', 'defect_category', 'resolution_type'],
    workflowSteps: [
      'Log damaged SKU barcode and defect category in Storefront RMA system',
      'Reserve replacement unit from local store stock or issue instant UPI/Card refund',
      'Print return receipt and notify customer in their preferred regional dialect',
    ],
  },
  {
    id: 'bp-utility-outage',
    intentCode: 'FIELD_UTILITY_PRIORITY_DISPATCH',
    intentName: 'Field Transformer / Voltage Fault Emergency Dispatch',
    domain: 'Field Utilities',
    triggerKeywords: [
      'voltage',
      'power',
      'current',
      'transformer',
      'meter',
      'spark',
      'fluctuation',
      'cut',
      'illai',
      'problem',
      'technician',
      'feeder',
      'line',
    ],
    sopWorkflowId: 'SOP-FLD-409 · SCADA_FIELD_CREW_DISPATCH',
    targetSystem: 'Field Service Grid & Crew Telemetry',
    apiEndpoint: 'POST /v1/grid/incidents/priority-dispatch',
    approvalMode: 'Supervisor Dual-Signoff',
    slaSeconds: 45,
    responsePolicy: 'High-priority safety assurance in native language + live technician ETA',
    requiredSlots: ['feeder_zone', 'fault_symptom', 'severity_level'],
    workflowSteps: [
      'Correlate reported voltage anomaly with Substation SCADA telemetry alerts',
      'Assign nearest mobile maintenance van and lock safety isolation checklist',
      'Broadcast voice & SMS ETA alert in regional language to affected consumer cluster',
    ],
  },
  {
    id: 'bp-billing-emi',
    intentCode: 'FINANCE_EMI_PENALTY_WAIVER',
    intentName: 'Micro-Finance EMI Restructuring & Late Fee Waiver',
    domain: 'Micro-Finance & Billing',
    triggerKeywords: [
      'emi',
      'installment',
      'penalty',
      'charge',
      'deduct',
      'kat',
      'waive',
      'balance',
      'payment',
      'bank',
      'auto-debit',
      'kist',
      'mudiyala',
    ],
    sopWorkflowId: 'SOP-FIN-312 · CORE_LEDGER_FEE_REVERSAL',
    targetSystem: 'Core Banking & Micro-Credit Ledger',
    apiEndpoint: 'POST /v2/ledger/accounts/{account_id}/fee-waiver',
    approvalMode: 'Frontline One-Tap Approval',
    slaSeconds: 20,
    responsePolicy: 'Transparent ledger breakdown in customer dialect + revised due date confirmation',
    requiredSlots: ['order_id', 'disputed_amount', 'requested_action'],
    workflowSteps: [
      'Inspect auto-debit bounce timestamp and verify customer tier eligibility',
      'Reverse bounce penalty charge and reschedule installment debit by +5 business days',
      'Send voiced confirmation and updated repayment schedule in preferred language',
    ],
  },
];

export const FRONTLINE_SCENARIO_PRESETS: FrontlineScenarioPreset[] = [
  {
    id: 'scen-hinglish-logistics',
    title: 'Hinglish Curbside Parcel Reroute',
    marketRegion: 'Jaipur / Lucknow Tier-2 Logistics Hub',
    personaRole: 'Field Delivery Partner & Customer on Call',
    noiseEnvironmentId: 'street_delivery',
    languageMixLabel: 'Hindi + English (Hinglish · Intra-Sentential)',
    utterance:
      'Bhaiya mera order #IND-4829 aaj evening tak delivery mat karo, kal subah 10 AM ko office reception pe drop kar dena please.',
    expectedIntentCode: 'LOGISTICS_DELIVERY_RESCHEDULE',
  },
  {
    id: 'scen-spanglish-retail',
    title: 'Spanglish Storefront Damaged Screen Exchange',
    marketRegion: 'Monterrey / El Paso Retail Service Counter',
    personaRole: 'Storefront Customer Service Rep',
    noiseEnvironmentId: 'storefront',
    languageMixLabel: 'Spanish + English (Spanglish · Mid-Clause Switch)',
    utterance:
      'Hola, compré este smart blender yesterday pero el glass jar llegó totally cracked en la box, necesito un instant exchange por favor (#ORD-9921).',
    expectedIntentCode: 'RETAIL_DEFECT_INSTANT_EXCHANGE',
  },
  {
    id: 'scen-tanglish-utility',
    title: 'Tanglish Field Grid Voltage Fluctuation Alert',
    marketRegion: 'Coimbatore / Madurai Industrial Corridor',
    personaRole: 'Site Operator & Field Utility Hotline',
    noiseEnvironmentId: 'in_vehicle',
    languageMixLabel: 'Tamil + English (Tanglish · Technical Noun Embedding)',
    utterance:
      'Anna, Sector-4 feeder line la morning irundhu heavy voltage fluctuation irukku, three-phase motor trip aagudhu, urgent technician dispatch pannunga.',
    expectedIntentCode: 'FIELD_UTILITY_PRIORITY_DISPATCH',
  },
  {
    id: 'scen-hinglish-emi',
    title: 'Hinglish Micro-Credit EMI Bounce Penalty Dispute',
    marketRegion: 'Indore / Nagpur Tier-3 Branch Desk',
    personaRole: 'Branch Frontline Relationship Officer',
    noiseEnvironmentId: 'call_center',
    languageMixLabel: 'Hindi + English (Hinglish · Financial Ledger Terms)',
    utterance:
      'Maam mera loan account #LN-7740 se ₹450 extra late penalty kat gaya hai, server down tha isliye auto-debit fail hua, please penalty waive kar dijiye.',
    expectedIntentCode: 'FINANCE_EMI_PENALTY_WAIVER',
  },
];

interface LexiconEntry {
  lang: LanguageCode;
  gloss: string;
  pos: TokenSegment['partOfSpeech'];
}

const MULTILINGUAL_LEXICON: Record<string, LexiconEntry> = {
  // Hindi / Hinglish (Romanized)
  bhaiya: { lang: 'HI', gloss: 'brother (polite vocative)', pos: 'general' },
  mera: { lang: 'HI', gloss: 'my', pos: 'modifier' },
  aaj: { lang: 'HI', gloss: 'today', pos: 'modifier' },
  tak: { lang: 'HI', gloss: 'until / by', pos: 'connector' },
  mat: { lang: 'HI', gloss: 'do not', pos: 'modifier' },
  karo: { lang: 'HI', gloss: 'do', pos: 'intent_verb' },
  kal: { lang: 'HI', gloss: 'tomorrow', pos: 'modifier' },
  subah: { lang: 'HI', gloss: 'morning', pos: 'modifier' },
  sham: { lang: 'HI', gloss: 'evening', pos: 'modifier' },
  ko: { lang: 'HI', gloss: 'at / to', pos: 'connector' },
  pe: { lang: 'HI', gloss: 'at / on', pos: 'connector' },
  kar: { lang: 'HI', gloss: 'do / make', pos: 'intent_verb' },
  dena: { lang: 'HI', gloss: 'give / complete', pos: 'intent_verb' },
  dijiye: { lang: 'HI', gloss: 'please do (honorific)', pos: 'intent_verb' },
  se: { lang: 'HI', gloss: 'from', pos: 'connector' },
  kat: { lang: 'HI', gloss: 'deducted', pos: 'intent_verb' },
  gaya: { lang: 'HI', gloss: 'went / happened', pos: 'intent_verb' },
  hai: { lang: 'HI', gloss: 'is', pos: 'general' },
  tha: { lang: 'HI', gloss: 'was', pos: 'general' },
  isliye: { lang: 'HI', gloss: 'therefore', pos: 'connector' },
  hua: { lang: 'HI', gloss: 'happened', pos: 'general' },
  nahi: { lang: 'HI', gloss: 'no / not', pos: 'modifier' },
  toota: { lang: 'HI', gloss: 'broken', pos: 'modifier' },
  kharab: { lang: 'HI', gloss: 'defective', pos: 'modifier' },
  bhej: { lang: 'HI', gloss: 'send', pos: 'intent_verb' },
  kist: { lang: 'HI', gloss: 'installment', pos: 'entity' },

  // Spanish / Spanglish
  hola: { lang: 'ES', gloss: 'hello', pos: 'general' },
  compré: { lang: 'ES', gloss: 'I bought', pos: 'intent_verb' },
  compre: { lang: 'ES', gloss: 'I bought', pos: 'intent_verb' },
  este: { lang: 'ES', gloss: 'this', pos: 'modifier' },
  pero: { lang: 'ES', gloss: 'but', pos: 'connector' },
  el: { lang: 'ES', gloss: 'the', pos: 'general' },
  llegó: { lang: 'ES', gloss: 'arrived', pos: 'intent_verb' },
  llego: { lang: 'ES', gloss: 'arrived', pos: 'intent_verb' },
  en: { lang: 'ES', gloss: 'in', pos: 'connector' },
  la: { lang: 'ES', gloss: 'the', pos: 'general' },
  necesito: { lang: 'ES', gloss: 'I need', pos: 'intent_verb' },
  un: { lang: 'ES', gloss: 'a / an', pos: 'general' },
  por: { lang: 'ES', gloss: 'for', pos: 'connector' },
  favor: { lang: 'ES', gloss: 'please', pos: 'general' },
  cambio: { lang: 'ES', gloss: 'exchange', pos: 'intent_verb' },
  dañado: { lang: 'ES', gloss: 'damaged', pos: 'modifier' },
  mañana: { lang: 'ES', gloss: 'tomorrow / morning', pos: 'modifier' },

  // Tamil / Tanglish
  anna: { lang: 'TA', gloss: 'elder brother (polite)', pos: 'general' },
  irundhu: { lang: 'TA', gloss: 'since / from', pos: 'connector' },
  irukku: { lang: 'TA', gloss: 'there is', pos: 'general' },
  aagudhu: { lang: 'TA', gloss: 'is happening', pos: 'intent_verb' },
  pannunga: { lang: 'TA', gloss: 'please do / execute', pos: 'intent_verb' },
  naalai: { lang: 'TA', gloss: 'tomorrow', pos: 'modifier' },
  illai: { lang: 'TA', gloss: 'not available / no', pos: 'modifier' },
  mudiyala: { lang: 'TA', gloss: 'unable to', pos: 'modifier' },

  // Kannada / Kanglish
  madi: { lang: 'KN', gloss: 'please do', pos: 'intent_verb' },
  beku: { lang: 'KN', gloss: 'want / needed', pos: 'intent_verb' },
  ide: { lang: 'KN', gloss: 'is present', pos: 'general' },
  nale: { lang: 'KN', gloss: 'tomorrow', pos: 'modifier' },
};

const ENGLISH_DOMAIN_GLOSS: Record<string, { gloss: string; pos: TokenSegment['partOfSpeech'] }> = {
  order: { gloss: 'customer order entity', pos: 'entity' },
  delivery: { gloss: 'fulfillment handoff', pos: 'intent_verb' },
  evening: { gloss: 'PM time window', pos: 'modifier' },
  office: { gloss: 'destination location', pos: 'entity' },
  reception: { gloss: 'drop-off point', pos: 'entity' },
  drop: { gloss: 'deliver / leave', pos: 'intent_verb' },
  smart: { gloss: 'product attribute', pos: 'modifier' },
  blender: { gloss: 'appliance SKU', pos: 'entity' },
  yesterday: { gloss: 'purchase timestamp (-1d)', pos: 'modifier' },
  glass: { gloss: 'component material', pos: 'entity' },
  jar: { gloss: 'component part', pos: 'entity' },
  totally: { gloss: 'severity intensifier', pos: 'modifier' },
  cracked: { gloss: 'physical damage defect', pos: 'modifier' },
  box: { gloss: 'packaging container', pos: 'entity' },
  instant: { gloss: 'immediate SLA', pos: 'modifier' },
  exchange: { gloss: 'replacement action', pos: 'intent_verb' },
  feeder: { gloss: 'distribution power line', pos: 'entity' },
  line: { gloss: 'grid circuit', pos: 'entity' },
  morning: { gloss: 'AM time window', pos: 'modifier' },
  heavy: { gloss: 'high severity', pos: 'modifier' },
  voltage: { gloss: 'electrical potential', pos: 'entity' },
  fluctuation: { gloss: 'grid instability fault', pos: 'entity' },
  motor: { gloss: 'industrial load', pos: 'entity' },
  trip: { gloss: 'breaker cutoff', pos: 'intent_verb' },
  urgent: { gloss: 'P1 priority flag', pos: 'modifier' },
  technician: { gloss: 'field service engineer', pos: 'entity' },
  dispatch: { gloss: 'crew assignment action', pos: 'intent_verb' },
  loan: { gloss: 'credit facility', pos: 'entity' },
  account: { gloss: 'customer ledger', pos: 'entity' },
  extra: { gloss: 'unscheduled fee', pos: 'modifier' },
  late: { gloss: 'overdue status', pos: 'modifier' },
  penalty: { gloss: 'surcharge fee', pos: 'entity' },
  server: { gloss: 'payment gateway', pos: 'entity' },
  down: { gloss: 'outage state', pos: 'modifier' },
  'auto-debit': { gloss: 'standing instruction', pos: 'entity' },
  fail: { gloss: 'transaction error', pos: 'intent_verb' },
  waive: { gloss: 'reverse fee action', pos: 'intent_verb' },
};

export function detectTokenLanguage(
  rawWord: string,
  contextHintLang?: LanguageCode
): { lang: LanguageCode; gloss: string; pos: TokenSegment['partOfSpeech'] } {
  const cleaned = rawWord.replace(/[.,!?;:()"]/g, '').toLowerCase();

  // Check native scripts by Unicode range
  if (/[\u0900-\u097F]/.test(cleaned)) {
    return { lang: 'HI', gloss: 'Devanagari token', pos: 'general' };
  }
  if (/[\u0B80-\u0BFF]/.test(cleaned)) {
    return { lang: 'TA', gloss: 'Tamil script token', pos: 'general' };
  }
  if (/[\u0C80-\u0CFF]/.test(cleaned)) {
    return { lang: 'KN', gloss: 'Kannada script token', pos: 'general' };
  }

  // Context disambiguation for ambiguous short tokens like "la" (Spanish 'the' vs Tamil locative 'in')
  if (cleaned === 'la' && contextHintLang === 'ES') {
    return { lang: 'ES', gloss: 'the (feminine)', pos: 'general' };
  }
  if (cleaned === 'la' && contextHintLang === 'TA') {
    return { lang: 'TA', gloss: 'in / at (locative)', pos: 'connector' };
  }

  // Check multilingual lexicon
  if (MULTILINGUAL_LEXICON[cleaned]) {
    return MULTILINGUAL_LEXICON[cleaned];
  }

  // Check IDs, numbers, currency
  if (/^#[a-z0-9-]+$/i.test(cleaned)) {
    return { lang: 'EN', gloss: 'Reference Identifier', pos: 'entity' };
  }
  if (/^[₹$€]\d+/.test(cleaned) || /^\d+(am|pm|db|%)$/i.test(cleaned)) {
    return { lang: 'EN', gloss: 'Quantitative Value', pos: 'entity' };
  }

  if (ENGLISH_DOMAIN_GLOSS[cleaned]) {
    return {
      lang: 'EN',
      gloss: ENGLISH_DOMAIN_GLOSS[cleaned].gloss,
      pos: ENGLISH_DOMAIN_GLOSS[cleaned].pos,
    };
  }

  return { lang: 'EN', gloss: cleaned || 'token', pos: 'general' };
}

export function analyzeCodeSwitchedUtterance(
  utterance: string,
  noiseEnvironmentId: string = 'storefront',
  rules: BusinessProcessRule[] = INITIAL_BUSINESS_PROCESS_RULES
): CodeSwitchAnalysisResult {
  const trimmed = utterance.trim();
  const noiseEnv =
    NOISE_ENVIRONMENTS.find((env) => env.id === noiseEnvironmentId) || NOISE_ENVIRONMENTS[0];

  // Pre-scan to detect primary regional language hint (ES vs TA vs HI vs KN)
  const lower = trimmed.toLowerCase();
  let hintLang: LanguageCode | undefined;
  if (/\b(hola|pero|necesito|por|favor|compré|llegó)\b/.test(lower)) {
    hintLang = 'ES';
  } else if (/\b(anna|irundhu|irukku|pannunga|aagudhu|naalai)\b/.test(lower)) {
    hintLang = 'TA';
  } else if (/\b(madi|beku|nale)\b/.test(lower)) {
    hintLang = 'KN';
  } else if (/\b(bhaiya|mera|kal|subah|karo|dijiye|kat|gaya)\b/.test(lower)) {
    hintLang = 'HI';
  }

  const rawWords = trimmed.length > 0 ? trimmed.split(/\s+/) : [];
  const tokens: TokenSegment[] = [];
  let switchPointCount = 0;
  const langCounts: Record<LanguageCode, number> = {
    EN: 0,
    HI: 0,
    ES: 0,
    TA: 0,
    KN: 0,
    MR: 0,
  };

  rawWords.forEach((word, index) => {
    const cleanToken = word.replace(/[.,!?;:()"]/g, '');
    const detected = detectTokenLanguage(word, hintLang);
    langCounts[detected.lang] = (langCounts[detected.lang] || 0) + 1;

    const prevLang = index > 0 ? tokens[index - 1].lang : detected.lang;
    const isSwitchPoint = index > 0 && prevLang !== detected.lang;
    if (isSwitchPoint) {
      switchPointCount += 1;
    }

    tokens.push({
      text: word,
      cleanToken,
      lang: detected.lang,
      langName: LANGUAGE_METADATA[detected.lang].name,
      isSwitchPoint,
      gloss: detected.gloss,
      partOfSpeech: detected.pos,
    });
  });

  const totalTokens = Math.max(tokens.length, 1);
  const languageDistribution: Record<LanguageCode, number> = {
    EN: Math.round((langCounts.EN / totalTokens) * 100),
    HI: Math.round((langCounts.HI / totalTokens) * 100),
    ES: Math.round((langCounts.ES / totalTokens) * 100),
    TA: Math.round((langCounts.TA / totalTokens) * 100),
    KN: Math.round((langCounts.KN / totalTokens) * 100),
    MR: Math.round((langCounts.MR / totalTokens) * 100),
  };

  // Determine matrix language (preferring the dominant regional language when code-switched)
  const nonEnglishLangs = (['HI', 'ES', 'TA', 'KN', 'MR'] as LanguageCode[]).filter(
    (l) => langCounts[l] > 0
  );
  let matrixLanguage: LanguageCode = 'EN';
  if (nonEnglishLangs.length > 0) {
    nonEnglishLangs.sort((a, b) => langCounts[b] - langCounts[a]);
    matrixLanguage = nonEnglishLangs[0];
  }

  const embeddedLanguages = (Object.keys(langCounts) as LanguageCode[]).filter(
    (l) => langCounts[l] > 0 && l !== matrixLanguage
  );

  // Code-Switch Index (CSI): density of switch points relative to token count
  const codeSwitchIndex =
    tokens.length > 1
      ? Math.min(100, Math.round((switchPointCount / (tokens.length - 1)) * 145))
      : 0;

  // Match Business Process Rule based on keyword overlap
  let bestRule = rules[0];
  let highestScore = -1;

  for (const rule of rules) {
    let score = 0;
    for (const kw of rule.triggerKeywords) {
      if (lower.includes(kw.toLowerCase())) {
        score += 2;
      }
    }
    if (score > highestScore) {
      highestScore = score;
      bestRule = rule;
    }
  }

  // Extract slots deterministically
  const extractedSlots: ExtractedSlot[] = [];

  const idMatch = trimmed.match(/#[A-Z0-9-]+/i) || trimmed.match(/\bSector-\d+\b/i);
  if (idMatch) {
    extractedSlots.push({
      key: bestRule.intentCode === 'FIELD_UTILITY_PRIORITY_DISPATCH' ? 'feeder_zone' : 'order_id',
      value: idMatch[0].toUpperCase(),
      sourcePhrase: idMatch[0],
      confidence: 0.99,
    });
  } else {
    extractedSlots.push({
      key: bestRule.requiredSlots[0] || 'reference_id',
      value: 'AUTO-DETECTED-REF',
      sourcePhrase: 'Implicit context binding',
      confidence: 0.88,
    });
  }

  const amountMatch = trimmed.match(/[₹$€]\s?\d+(?:,\d+)*(?:\.\d+)?/);
  if (amountMatch) {
    extractedSlots.push({
      key: 'disputed_amount',
      value: amountMatch[0],
      sourcePhrase: amountMatch[0],
      confidence: 0.98,
    });
  }

  if (/\b(kal subah|10 am|mañana|naalai|morning|evening)\b/i.test(trimmed)) {
    const timeVal = lower.includes('kal subah')
      ? 'Tomorrow · 10:00 AM IST'
      : lower.includes('morning')
        ? 'Since 06:00 AM Shift'
        : 'Next Available Morning Slot';
    extractedSlots.push({
      key: 'target_time_window',
      value: timeVal,
      sourcePhrase: 'kal subah 10 AM / morning',
      confidence: 0.96,
    });
  }

  if (/\b(office reception|gate|store|counter)\b/i.test(trimmed)) {
    extractedSlots.push({
      key: 'delivery_point',
      value: 'Office Reception Desk',
      sourcePhrase: 'office reception pe',
      confidence: 0.95,
    });
  }

  if (/\b(cracked|broken|damaged|toota|kharab|dañado)\b/i.test(trimmed)) {
    extractedSlots.push({
      key: 'defect_category',
      value: 'PHYSICAL_GLASS_FRACTURE',
      sourcePhrase: 'glass jar totally cracked',
      confidence: 0.97,
    });
    extractedSlots.push({
      key: 'resolution_type',
      value: 'INSTANT_UNIT_EXCHANGE',
      sourcePhrase: 'instant exchange por favor',
      confidence: 0.96,
    });
  }

  if (/\b(voltage|fluctuation|trip|transformer|spark)\b/i.test(trimmed)) {
    extractedSlots.push({
      key: 'fault_symptom',
      value: 'THREE_PHASE_VOLTAGE_SURGE',
      sourcePhrase: 'heavy voltage fluctuation / motor trip',
      confidence: 0.96,
    });
    extractedSlots.push({
      key: 'severity_level',
      value: 'P1_INDUSTRIAL_FEEDER',
      sourcePhrase: 'urgent technician dispatch',
      confidence: 0.95,
    });
  }

  if (/\b(waive|penalty|late|auto-debit)\b/i.test(trimmed)) {
    extractedSlots.push({
      key: 'requested_action',
      value: 'LATE_FEE_REVERSAL_GATEWAY_OUTAGE',
      sourcePhrase: 'penalty waive kar dijiye',
      confidence: 0.97,
    });
  }

  // Canonical English translation & preferred language response
  let canonicalEnglishTranslation = '';
  let preferredLanguageResponse = '';
  let preferredLanguageLabel = '';
  let operatorCoachingNote = '';

  if (bestRule.intentCode === 'LOGISTICS_DELIVERY_RESCHEDULE') {
    const refId = extractedSlots.find((s) => s.key === 'order_id')?.value || '#IND-4829';
    canonicalEnglishTranslation = `Do not deliver my order ${refId} this evening; please reschedule and drop it at the office reception tomorrow morning at 10:00 AM.`;
    preferredLanguageLabel = 'Hinglish (Mirrored 55% Hindi · 45% English)';
    preferredLanguageResponse = `Ji bilkul! Aapka order ${refId} aaj evening se reschedule ho gaya hai. Kal subah sharp 10:00 AM ko rider aapke office reception pe parcel drop kar denge.`;
    operatorCoachingNote =
      'Confirm office reception gate pass requirement; OMS slot lock valid for 24h.';
  } else if (bestRule.intentCode === 'RETAIL_DEFECT_INSTANT_EXCHANGE') {
    const refId = extractedSlots.find((s) => s.key === 'order_id')?.value || '#ORD-9921';
    canonicalEnglishTranslation = `Hello, I purchased this smart blender yesterday, but the glass jar arrived completely cracked inside the box. I need an immediate replacement for order ${refId}, please.`;
    preferredLanguageLabel = 'Spanglish (Mirrored 60% Español · 40% English)';
    preferredLanguageResponse = `Una disculpa por el inconveniente. He registrado el cracked glass jar de su orden ${refId} y autoricé un instant exchange en mostrador sin costo adicional.`;
    operatorCoachingNote =
      'Verify serial sticker on blender base before handing over replacement jar from Counter Bin B4.';
  } else if (bestRule.intentCode === 'FIELD_UTILITY_PRIORITY_DISPATCH') {
    const zone = extractedSlots.find((s) => s.key === 'feeder_zone')?.value || 'SECTOR-4';
    canonicalEnglishTranslation = `Brother, there has been severe voltage fluctuation on the ${zone} feeder line since morning causing three-phase motors to trip; please dispatch an emergency technician immediately.`;
    preferredLanguageLabel = 'Tanglish (Mirrored 55% Tamil · 45% English)';
    preferredLanguageResponse = `கவலைப்படாதீங்க அண்ணா (No worries Anna), ${zone} feeder line voltage fluctuation complaint P1 priority-la register aagirukku. Field technician van 18 minutes-la spot-ku varanga.`;
    operatorCoachingNote =
      'SCADA confirms 14% phase imbalance on Feeder-04; require Supervisor Dual-Signoff for mobile crew dispatch.';
  } else {
    const refId = extractedSlots.find((s) => s.key === 'order_id')?.value || '#LN-7740';
    const amt = extractedSlots.find((s) => s.key === 'disputed_amount')?.value || '₹450';
    canonicalEnglishTranslation = `Ma'am, an extra ${amt} late penalty was deducted from my loan account ${refId} because auto-debit failed during a server outage. Please waive the penalty charge.`;
    preferredLanguageLabel = 'Hinglish (Mirrored Polite Branch Dialect)';
    preferredLanguageResponse = `Namaste, aapke loan account ${refId} par gateway downtime verify ho gaya hai. ${amt} ka late penalty charge waive kar diya gaya hai aur updated ledger receipt SMS kar di gayi hai.`;
    operatorCoachingNote =
      'Gateway outage window confirmed in NPCI log; fee reversal eligible under Tier-2 Goodwill Policy.';
  }

  const rawConfidence = Math.min(0.98, 0.91 + Math.min(highestScore, 8) * 0.01);
  const confidenceScore = Number(
    Math.max(0.75, rawConfidence - noiseEnv.expectedConfidencePenalty).toFixed(2)
  );

  const apiPayloadPreview: Record<string, string | number | boolean> = {
    workflow_id: bestRule.sopWorkflowId.split(' · ')[0],
    intent_code: bestRule.intentCode,
    matrix_language: matrixLanguage,
    code_switch_index: codeSwitchIndex,
    noise_floor_db: noiseEnv.dbLevel,
    human_in_the_loop_gate: bestRule.approvalMode,
  };
  for (const slot of extractedSlots) {
    apiPayloadPreview[slot.key] = slot.value;
  }

  return {
    rawUtterance: trimmed,
    matrixLanguage,
    matrixLanguageName: LANGUAGE_METADATA[matrixLanguage].name,
    embeddedLanguages,
    languageDistribution,
    codeSwitchIndex,
    switchPointCount,
    tokens,
    canonicalEnglishTranslation,
    detectedIntentCode: bestRule.intentCode,
    detectedIntentName: bestRule.intentName,
    confidenceScore,
    extractedSlots,
    mappedProcess: bestRule,
    apiPayloadPreview,
    preferredLanguageResponse,
    preferredLanguageLabel,
    operatorCoachingNote,
    noiseEnvironment: noiseEnv,
    estimatedPipelineLatencyMs: 165 + tokens.length * 4,
    sourceEngine: 'deterministic-hybrid',
  };
}

export interface RoadmapSummaryMetrics {
  totalDeliverables: number;
  completedDeliverables: number;
  inProgressDeliverables: number;
  plannedDeliverables: number;
  overallReadinessPct: number;
  avgTargetLatencyMs: number;
  avgTargetAccuracyPct: number;
}

export function calculateRoadmapMetrics(phases: RoadmapPhase[]): RoadmapSummaryMetrics {
  let totalDeliverables = 0;
  let completedDeliverables = 0;
  let inProgressDeliverables = 0;
  let plannedDeliverables = 0;

  for (const phase of phases) {
    for (const del of phase.deliverables) {
      totalDeliverables += 1;
      if (del.status === 'completed') {
        completedDeliverables += 1;
      } else if (del.status === 'in_progress') {
        inProgressDeliverables += 1;
      } else {
        plannedDeliverables += 1;
      }
    }
  }

  const weightedProgress = completedDeliverables + inProgressDeliverables * 0.5;
  const overallReadinessPct =
    totalDeliverables > 0 ? Math.round((weightedProgress / totalDeliverables) * 100) : 0;

  const avgTargetLatencyMs =
    phases.length > 0
      ? Math.round(phases.reduce((acc, p) => acc + p.targetLatencyMs, 0) / phases.length)
      : 0;

  const avgTargetAccuracyPct =
    phases.length > 0
      ? Number(
          (phases.reduce((acc, p) => acc + p.targetAccuracyPct, 0) / phases.length).toFixed(1)
        )
      : 0;

  return {
    totalDeliverables,
    completedDeliverables,
    inProgressDeliverables,
    plannedDeliverables,
    overallReadinessPct,
    avgTargetLatencyMs,
    avgTargetAccuracyPct,
  };
}

export function cycleDeliverableStatus(
  phases: RoadmapPhase[],
  deliverableId: string
): RoadmapPhase[] {
  const nextStatusMap: Record<DeliverableStatus, DeliverableStatus> = {
    planned: 'in_progress',
    in_progress: 'completed',
    completed: 'planned',
  };

  return phases.map((phase) => ({
    ...phase,
    deliverables: phase.deliverables.map((del) =>
      del.id === deliverableId ? { ...del, status: nextStatusMap[del.status] } : del
    ),
  }));
}

export function addDeliverableToPhase(
  phases: RoadmapPhase[],
  phaseId: string,
  newDeliverable: Omit<RoadmapDeliverable, 'id'>
): RoadmapPhase[] {
  const generatedId = `del-custom-${Date.now()}`;
  return phases.map((phase) =>
    phase.id === phaseId
      ? {
          ...phase,
          deliverables: [
            ...phase.deliverables,
            {
              ...newDeliverable,
              id: generatedId,
            },
          ],
        }
      : phase
  );
}
