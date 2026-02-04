import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY || '');

export async function POST(request: NextRequest) {
  try {
    const { images } = await request.json();

    console.log('[scan-ingredients] Received request with', images?.length || 0, 'images');

    if (!images || !Array.isArray(images) || images.length === 0) {
      return NextResponse.json(
        { error: 'No images provided' },
        { status: 400 }
      );
    }

    if (!process.env.GOOGLE_GEMINI_API_KEY) {
      console.error('[scan-ingredients] GOOGLE_GEMINI_API_KEY not configured');
      return NextResponse.json(
        { error: 'GOOGLE_GEMINI_API_KEY not configured' },
        { status: 500 }
      );
    }

    console.log('[scan-ingredients] API Key present, length:', process.env.GOOGLE_GEMINI_API_KEY.length);

    // Use Gemini 2.5 Flash - the latest multimodal model
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    console.log('[scan-ingredients] Using model: gemini-2.5-flash');

    // Process all images and combine results
    const allIngredients: any[] = [];
    
    for (const imageData of images) {
      // Extract base64 data from data URL
      const base64Data = imageData.replace(/^data:image\/\w+;base64,/, '');
      
      const prompt = `Analyze this image of a refrigerator, pantry, or food storage area. 
List ALL visible food ingredients you can identify.

For each ingredient, provide:
- name: the common name of the ingredient (e.g., "chicken breast", "bell pepper", "cheddar cheese")
- category: one of these exact values: "protein", "vegetable", "fruit", "dairy", "grain", "condiment", "other"
- confidence: a number from 0-100 indicating how confident you are in the identification

Return ONLY a valid JSON array, no other text. Example format:
[
  {"name": "chicken breast", "category": "protein", "confidence": 95},
  {"name": "broccoli", "category": "vegetable", "confidence": 90}
]

If you cannot identify any food items, return an empty array: []`;

      const result = await model.generateContent([
        prompt,
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Data,
          },
        },
      ]);

      const response = await result.response;
      const text = response.text();
      
      // Parse JSON from response
      try {
        // Extract JSON from the response (handle markdown code blocks)
        let jsonStr = text;
        const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (jsonMatch) {
          jsonStr = jsonMatch[1];
        }
        
        const ingredients = JSON.parse(jsonStr.trim());
        if (Array.isArray(ingredients)) {
          allIngredients.push(...ingredients);
        }
      } catch (parseError) {
        console.error('Failed to parse ingredients JSON:', text);
      }
    }

    // Deduplicate ingredients by name
    const uniqueIngredients = allIngredients.reduce((acc, ingredient) => {
      const existing = acc.find(
        (i: any) => i.name.toLowerCase() === ingredient.name.toLowerCase()
      );
      if (!existing) {
        acc.push({
          id: `ing-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name: ingredient.name,
          category: ingredient.category,
          confidence: ingredient.confidence,
        });
      } else if (ingredient.confidence > existing.confidence) {
        existing.confidence = ingredient.confidence;
      }
      return acc;
    }, []);

    console.log('[scan-ingredients] Success! Found', uniqueIngredients.length, 'unique ingredients');
    return NextResponse.json({ ingredients: uniqueIngredients });
  } catch (error: any) {
    console.error('[scan-ingredients] Error:', error);
    
    // Provide detailed error info
    const errorMessage = error?.message || 'Unknown error';
    const errorStatus = error?.status || 500;
    const errorDetails = error?.errorDetails || null;
    
    console.error('[scan-ingredients] Error details:', {
      message: errorMessage,
      status: errorStatus,
      details: errorDetails,
      name: error?.name,
    });

    // Return more helpful error message
    let userMessage = 'Failed to scan ingredients';
    if (errorMessage.includes('404') || errorMessage.includes('not found')) {
      userMessage = 'AI model not available. Please check your API key has access to Gemini models.';
    } else if (errorMessage.includes('401') || errorMessage.includes('403')) {
      userMessage = 'API key is invalid or unauthorized. Please check your GOOGLE_GEMINI_API_KEY.';
    } else if (errorMessage.includes('429')) {
      userMessage = 'Rate limit exceeded. Please wait a moment and try again.';
    }

    return NextResponse.json(
      { 
        error: userMessage,
        debug: {
          originalError: errorMessage,
          status: errorStatus,
        }
      },
      { status: 500 }
    );
  }
}
