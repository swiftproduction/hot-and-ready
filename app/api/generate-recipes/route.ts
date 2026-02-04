import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY || '');

export async function POST(request: NextRequest) {
  try {
    const { ingredients, guestCount } = await request.json();

    console.log('[generate-recipes] Received request with', ingredients?.length || 0, 'ingredients for', guestCount, 'guests');

    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      return NextResponse.json(
        { error: 'No ingredients provided' },
        { status: 400 }
      );
    }

    if (!process.env.GOOGLE_GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'GOOGLE_GEMINI_API_KEY not configured' },
        { status: 500 }
      );
    }

    // Use Gemini 2.5 Flash - the latest multimodal model
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const ingredientList = ingredients.join(', ');
    const numGuests = guestCount || 2;

    const prompt = `You are a creative chef helping plan a multi-course dinner.

Available ingredients: ${ingredientList}
Number of guests: ${numGuests}

Create 4-5 recipes that form a complete multi-course meal using these ingredients.

Requirements:
1. Include a variety of courses: at least one appetizer, one main course, one or two sides, and optionally a dessert
2. Include both protein-focused dishes AND vegetarian options
3. Scale all ingredient quantities for ${numGuests} servings
4. Primarily use the provided ingredients - you may assume common pantry staples are available (salt, pepper, oil, butter, garlic, onion, basic spices)
5. For each ingredient used, mark "owned: true" if it's from the provided list, "owned: false" if it's a pantry staple

Return ONLY a valid JSON array with this exact structure:
[
  {
    "name": "Recipe Name",
    "description": "A brief, appetizing description (1-2 sentences)",
    "courseType": "appetizer" | "main" | "side" | "dessert",
    "isVegetarian": true | false,
    "prepMinutes": number,
    "cookMinutes": number,
    "ingredients": [
      {"name": "ingredient name", "amount": "quantity with unit", "owned": true | false}
    ],
    "instructions": ["Step 1...", "Step 2..."],
    "tips": "Optional chef's tip"
  }
]

Make the recipes practical, delicious, and achievable for a home cook. Be creative with combining the available ingredients!`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Parse JSON from response
    let recipes = [];
    try {
      let jsonStr = text;
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch) {
        jsonStr = jsonMatch[1];
      }
      
      const parsed = JSON.parse(jsonStr.trim());
      if (Array.isArray(parsed)) {
        recipes = parsed.map((recipe: any, index: number) => ({
          id: `recipe-${Date.now()}-${index}`,
          name: recipe.name || 'Untitled Recipe',
          description: recipe.description || '',
          courseType: recipe.courseType || 'main',
          isVegetarian: recipe.isVegetarian || false,
          prepMinutes: recipe.prepMinutes || 15,
          cookMinutes: recipe.cookMinutes || 30,
          ingredients: recipe.ingredients || [],
          instructions: recipe.instructions || [],
          tips: recipe.tips,
        }));
      }
    } catch (parseError) {
      console.error('Failed to parse recipes JSON:', text);
      return NextResponse.json(
        { error: 'Failed to parse recipe response' },
        { status: 500 }
      );
    }

    console.log('[generate-recipes] Success! Generated', recipes.length, 'recipes');
    return NextResponse.json({ recipes });
  } catch (error: any) {
    console.error('[generate-recipes] Error:', error);
    
    let userMessage = 'Failed to generate recipes';
    if (error?.message?.includes('404') || error?.message?.includes('not found')) {
      userMessage = 'AI model not available. Please check your API key.';
    }

    return NextResponse.json(
      { 
        error: userMessage,
        debug: { originalError: error?.message }
      },
      { status: 500 }
    );
  }
}
