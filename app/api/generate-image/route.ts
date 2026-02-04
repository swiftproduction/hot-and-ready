import { NextResponse } from 'next/server'
import { fal } from '@fal-ai/client'

/**
 * EXAMPLE: Generate Images with Fal.ai
 * 
 * This API route shows how to use Fal.ai to create images from text.
 * You can modify this to build art generators, avatar creators, etc.
 * 
 * How to use:
 * Send a POST request with { "prompt": "a cute cat wearing sunglasses" }
 */

// Configure Fal with our API key from .env.local
fal.config({
  credentials: process.env.FAL_KEY,
})

export async function POST(request: Request) {
  try {
    // Get the prompt from the request
    const { prompt } = await request.json()

    // If no prompt was provided, return an error
    if (!prompt) {
      return NextResponse.json(
        { error: 'Please provide a prompt describing what image you want' },
        { status: 400 }
      )
    }

    // Generate the image using Fal.ai's fast model
    const result = await fal.subscribe('fal-ai/flux/schnell', {
      input: {
        prompt: prompt,
        image_size: 'square', // Options: square, landscape_4_3, portrait_4_3
        num_images: 1,
      },
    })

    // Get the image URL from the result
    const imageUrl = result.data.images[0].url

    // Send the image URL back
    return NextResponse.json({ imageUrl })

  } catch (error) {
    // If something goes wrong, log it and return an error
    console.error('Fal.ai Error:', error)
    return NextResponse.json(
      { error: 'Something went wrong generating the image' },
      { status: 500 }
    )
  }
}
