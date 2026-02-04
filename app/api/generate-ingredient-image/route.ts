import { NextRequest, NextResponse } from 'next/server';
import { fal } from '@fal-ai/client';

// Configure Fal with our API key
fal.config({
  credentials: process.env.FAL_KEY,
});

// Simple in-memory cache to avoid regenerating same images
const imageCache = new Map<string, string>();

export async function POST(request: NextRequest) {
  try {
    const { ingredient } = await request.json();

    if (!ingredient) {
      return NextResponse.json(
        { error: 'No ingredient provided' },
        { status: 400 }
      );
    }

    // Check cache first
    const cacheKey = ingredient.toLowerCase().trim();
    if (imageCache.has(cacheKey)) {
      console.log('[generate-ingredient-image] Cache hit for:', ingredient);
      return NextResponse.json({ imageUrl: imageCache.get(cacheKey) });
    }

    console.log('[generate-ingredient-image] Generating image for:', ingredient);

    // Generate a nice food photography style image
    const prompt = `Professional food photography of fresh ${ingredient}, single ingredient centered on white background, soft natural lighting, high quality, appetizing, clean minimal style, 4k`;

    const result = await fal.subscribe('fal-ai/flux/schnell', {
      input: {
        prompt: prompt,
        image_size: 'square',
        num_images: 1,
      },
    });

    const imageUrl = result.data.images[0].url;
    
    // Cache the result
    imageCache.set(cacheKey, imageUrl);
    
    console.log('[generate-ingredient-image] Generated image for:', ingredient);
    return NextResponse.json({ imageUrl });

  } catch (error: any) {
    console.error('[generate-ingredient-image] Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate image', details: error?.message },
      { status: 500 }
    );
  }
}
