import { NextResponse } from 'next/server'

/**
 * EXAMPLE: Convert Text to Speech with ElevenLabs
 * 
 * This API route shows how to use ElevenLabs to generate voice audio.
 * You can modify this to build narrators, podcasts, language tutors, etc.
 * 
 * How to use:
 * Send a POST request with { "text": "Hello, welcome to my app!" }
 * 
 * Note: This returns an audio file (MP3)
 */

export async function POST(request: Request) {
  try {
    // Get the text from the request
    const { text, voiceId } = await request.json()

    // If no text was provided, return an error
    if (!text) {
      return NextResponse.json(
        { error: 'Please provide text to convert to speech' },
        { status: 400 }
      )
    }

    // Use a default voice if none specified
    // "Rachel" is a popular female voice, "Adam" is a popular male voice
    const selectedVoice = voiceId || '21m00Tcm4TlvDq8ikWAM' // Rachel voice

    // Call ElevenLabs API to generate speech
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${selectedVoice}`,
      {
        method: 'POST',
        headers: {
          'Accept': 'audio/mpeg',
          'Content-Type': 'application/json',
          'xi-api-key': process.env.ELEVENLABS_API_KEY!,
        },
        body: JSON.stringify({
          text: text,
          model_id: 'eleven_monolingual_v1',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.5,
          },
        }),
      }
    )

    // Check if the request was successful
    if (!response.ok) {
      throw new Error('ElevenLabs API error')
    }

    // Get the audio data
    const audioBuffer = await response.arrayBuffer()

    // Return the audio file
    return new NextResponse(audioBuffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
      },
    })

  } catch (error) {
    // If something goes wrong, log it and return an error
    console.error('ElevenLabs Error:', error)
    return NextResponse.json(
      { error: 'Something went wrong generating the speech' },
      { status: 500 }
    )
  }
}
