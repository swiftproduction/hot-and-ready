import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY || '');

export async function POST(request: NextRequest) {
  try {
    const { ingredients, guestCount } = await request.json();

    console.log('[generate-meals] Generating 10 meal combos for', guestCount, 'guests with', ingredients?.length, 'ingredients');

    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      return NextResponse.json({ error: 'No ingredients provided' }, { status: 400 });
    }

    if (!process.env.GOOGLE_GEMINI_API_KEY) {
      return NextResponse.json({ error: 'API key not configured' }, { status: 500 });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const ingredientList = ingredients.join(', ');
    const numGuests = guestCount || 2;

    const prompt = `You are a creative chef planning complete dinner experiences.

Available ingredients: ${ingredientList}
Number of guests: ${numGuests}

Create exactly 10 UNIQUE complete meal combinations. Each meal should have a cohesive theme and include:
- An appetizer
- A main course
- A side dish
- A dessert

All dishes in a meal should complement each other in flavor and style.

Requirements:
1. Each meal needs a creative theme name (e.g., "Italian Night", "Comfort Food Classic", "Asian Fusion Feast")
2. Scale all quantities for ${numGuests} servings
3. Primarily use the provided ingredients
4. You may assume common pantry staples (salt, pepper, oil, butter, garlic, onion, sugar, flour, eggs)
5. Make meals diverse - include vegetarian options, different cuisines, varying complexity
6. Mark ingredients as "owned: true" if from the list, "owned: false" if pantry staple

Return ONLY valid JSON with this exact structure:
{
  "meals": [
    {
      "name": "Theme Name",
      "description": "Brief enticing description of the meal experience",
      "appetizer": {
        "name": "Dish Name",
        "description": "Brief description",
        "isVegetarian": boolean,
        "prepMinutes": number,
        "cookMinutes": number,
        "ingredients": [{"name": "ingredient", "amount": "quantity", "owned": boolean}],
        "instructions": ["Step 1...", "Step 2..."]
      },
      "main": { same structure },
      "side": { same structure },
      "dessert": { same structure }
    }
  ]
}

Be creative! Include comfort food, international cuisines, healthy options, and indulgent treats.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Parse JSON
    let meals = [];
    try {
      let jsonStr = text;
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch) {
        jsonStr = jsonMatch[1];
      }
      
      const parsed = JSON.parse(jsonStr.trim());
      
      if (parsed.meals && Array.isArray(parsed.meals)) {
        meals = parsed.meals.map((meal: any, index: number) => ({
          id: `meal-${Date.now()}-${index}`,
          name: meal.name || `Meal Option ${index + 1}`,
          description: meal.description || '',
          appetizer: formatRecipe(meal.appetizer, 'appetizer', index),
          main: formatRecipe(meal.main, 'main', index),
          side: formatRecipe(meal.side, 'side', index),
          dessert: formatRecipe(meal.dessert, 'dessert', index),
          totalPrepMinutes: (meal.appetizer?.prepMinutes || 10) + (meal.main?.prepMinutes || 15) + (meal.side?.prepMinutes || 10) + (meal.dessert?.prepMinutes || 10),
          totalCookMinutes: (meal.appetizer?.cookMinutes || 10) + (meal.main?.cookMinutes || 20) + (meal.side?.cookMinutes || 15) + (meal.dessert?.cookMinutes || 20),
        }));
      }
    } catch (parseError) {
      console.error('[generate-meals] Parse error:', parseError);
      console.error('[generate-meals] Raw text:', text.substring(0, 500));
      return NextResponse.json({ error: 'Failed to parse meal response' }, { status: 500 });
    }

    console.log('[generate-meals] Generated', meals.length, 'meal combos');
    return NextResponse.json({ meals });

  } catch (error: any) {
    console.error('[generate-meals] Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate meals', details: error?.message },
      { status: 500 }
    );
  }
}

function formatRecipe(recipe: any, courseType: string, mealIndex: number) {
  return {
    id: `recipe-${courseType}-${mealIndex}-${Date.now()}`,
    name: recipe?.name || 'Untitled',
    description: recipe?.description || '',
    courseType,
    isVegetarian: recipe?.isVegetarian || false,
    prepMinutes: recipe?.prepMinutes || 15,
    cookMinutes: recipe?.cookMinutes || 20,
    ingredients: recipe?.ingredients || [],
    instructions: recipe?.instructions || [],
    tips: recipe?.tips,
  };
}
