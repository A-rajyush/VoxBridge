import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text, voiceName = 'Kore', stylePrompt } = body as {
      text?: string;
      voiceName?: string;
      stylePrompt?: string;
    };

    if (!text || !text.trim()) {
      return NextResponse.json(
        { error: 'Text is required for speech synthesis.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      return NextResponse.json(
        {
          error:
            'GEMINI_API_KEY is not configured in Settings > Secrets. Falling back to browser Web Speech synthesis.',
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

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: text.trim(),
              speechMetadata: {
                style:
                  stylePrompt ||
                  'Warm, calm, reassuring frontline customer service agent speaking naturally across code-switched phrases',
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: voiceName || 'Kore',
            },
          },
        },
      },
    });

    const base64Audio =
      response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      return NextResponse.json(
        { error: 'No audio payload returned from Gemini 3.8 TTS.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      audioBase64: base64Audio,
      mimeType: 'audio/wav',
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to synthesize voice response.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
