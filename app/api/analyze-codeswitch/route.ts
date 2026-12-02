import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { utterance, noiseEnvironmentName, availableIntents } = body as {
      utterance?: string;
      noiseEnvironmentName?: string;
      availableIntents?: Array<{ intentCode: string; intentName: string; sopWorkflowId: string }>;
    };

    if (!utterance || !utterance.trim()) {
      return NextResponse.json(
        { error: 'Utterance text is required for code-switch intent recognition.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      return NextResponse.json(
        {
          error:
            'GEMINI_API_KEY is not configured in Settings > Secrets. Running deterministic local code-switch engine.',
          code: 'MISSING_API_KEY',
        },
        { status: 503 }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const intentCatalogText = (availableIntents || [])
      .map((i) => `- ${i.intentCode}: ${i.intentName} (${i.sopWorkflowId})`)
      .join('\n');

    const prompt = `You are a real-time Multilingual Code-Switching Intent Recognition & Business Process Mapping engine designed for frontline teams in noisy Tier-2/Tier-3 markets.

Analyze the following customer or frontline utterance spoken in environment "${noiseEnvironmentName || 'Storefront 76 dB'}":
Utterance: "${utterance}"

Available Business Process Intents:
${intentCatalogText}

Tasks:
1. Identify the Matrix (dominant structural) language code (HI, ES, TA, KN, MR, or EN) and all Embedded language codes.
2. Translate the code-switched sentence into a crisp canonical English business requirement.
3. Map the utterance to the best matching intentCode from the list above.
4. Extract key operational slots/entities (e.g., order_id, disputed_amount, target_time_window, feeder_zone, defect_category).
5. Generate an accurate, empathetic response in the user's preferred code-switched or regional language (mirroring their natural mix of regional language and English domain nouns), along with a brief coaching note for the frontline employee.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matrixLanguage: {
              type: Type.STRING,
              description: 'Two-letter language code: HI, ES, TA, KN, MR, or EN',
            },
            canonicalEnglishTranslation: {
              type: Type.STRING,
              description: 'Normalized English semantic translation of the code-switched input',
            },
            detectedIntentCode: {
              type: Type.STRING,
              description: 'Matching intentCode from the available business process catalog',
            },
            confidenceScore: {
              type: Type.NUMBER,
              description: 'Confidence score between 0.70 and 0.99',
            },
            preferredLanguageResponse: {
              type: Type.STRING,
              description:
                'Response drafted in the user preferred code-switched or regional language',
            },
            preferredLanguageLabel: {
              type: Type.STRING,
              description: 'Human-readable description of the language mix used in the response',
            },
            operatorCoachingNote: {
              type: Type.STRING,
              description: 'Actionable guardrail note for the human frontline employee',
            },
            extractedSlots: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  key: { type: Type.STRING },
                  value: { type: Type.STRING },
                  sourcePhrase: { type: Type.STRING },
                  confidence: { type: Type.NUMBER },
                },
              },
            },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return NextResponse.json({
      success: true,
      analysis: parsed,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to run Gemini code-switch analysis.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
