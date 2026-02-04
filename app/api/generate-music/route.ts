import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();

    if (!process.env.ELEVENLABS_API_KEY) {
      return NextResponse.json(
        { error: 'ELEVENLABS_API_KEY not configured', useFallback: true },
        { status: 500 }
      );
    }

    const musicPrompt = prompt || 'Soft ambient lo-fi instrumental, relaxing cooking show background music, calm and soothing, 30 seconds';

    console.log('[generate-music] Generating music with prompt:', musicPrompt);

    const response = await fetch('https://api.elevenlabs.io/v1/music', {
      method: 'POST',
      headers: {
        'xi-api-key': process.env.ELEVENLABS_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: musicPrompt,
        duration_seconds: 30,
        output_format: 'mp3_44100_128',
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[generate-music] ElevenLabs error:', response.status, errorText);
      
      // Return useFallback flag so client knows to use fallback
      return NextResponse.json(
        { 
          error: 'Music generation unavailable', 
          useFallback: true,
          details: `Status ${response.status}`
        },
        { status: 200 } // Return 200 so client can handle gracefully
      );
    }

    // Get the audio as arrayBuffer and return as base64
    const audioBuffer = await response.arrayBuffer();
    const base64Audio = Buffer.from(audioBuffer).toString('base64');

    console.log('[generate-music] Successfully generated music');

    return NextResponse.json({
      audio: `data:audio/mp3;base64,${base64Audio}`,
      useFallback: false,
    });

  } catch (error: any) {
    console.error('[generate-music] Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate music', useFallback: true },
      { status: 200 }
    );
  }
}
