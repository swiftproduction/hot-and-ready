import { NextResponse } from 'next/server'
import OpenAI from 'openai'

/**
 * EXAMPLE: Chat with OpenAI
 * 
 * This API route shows how to use OpenAI to chat with AI.
 * You can modify this to build chatbots, story generators, etc.
 * 
 * How to use:
 * Send a POST request with { "message": "your question here" }
 */

// Create an OpenAI client using our API key from .env.local
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(request: Request) {
  try {
    // Get the message from the request
    const { message } = await request.json()

    // If no message was provided, return an error
    if (!message) {
      return NextResponse.json(
        { error: 'Please provide a message' },
        { status: 400 }
      )
    }

    // Call OpenAI's chat API
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini', // This is a fast and affordable model
      messages: [
        {
          role: 'system',
          content: 'You are a helpful and friendly assistant.',
        },
        {
          role: 'user',
          content: message,
        },
      ],
    })

    // Get the AI's response
    const reply = completion.choices[0].message.content

    // Send the response back
    return NextResponse.json({ reply })

  } catch (error) {
    // If something goes wrong, log it and return an error
    console.error('OpenAI Error:', error)
    return NextResponse.json(
      { error: 'Something went wrong with the AI' },
      { status: 500 }
    )
  }
}
